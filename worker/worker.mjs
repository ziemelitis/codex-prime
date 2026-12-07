import { accessConfig, verifyAccess } from './access.mjs';

const categories = {
  inspiration: 'Inspiration', components: 'Composants UI', animation: 'Animation',
  code: 'Coder', apps: 'Prototyper', context: 'Donner du contexte',
  quality: 'Tester et relire', delivery: 'Déployer'
};
const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const headers = {
  'Cache-Control': 'no-store',
  'Content-Type': 'text/html; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
};
function page(title, content, status = 200) {
  return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} — Codex Prime</title><style>
    *{box-sizing:border-box}body{margin:0;background:#f6f7f2;color:#192622;font:1rem/1.6 system-ui,sans-serif}main{max-width:48rem;margin:auto;padding:1.5rem}form{display:grid;gap:.75rem;margin-block:1.5rem;padding:1rem;background:#fff;border:1px solid #63736a;border-radius:.75rem}label{font-weight:650}input,textarea,select,button{font:inherit;color:inherit;border:1px solid #526052;border-radius:.4rem;padding:.65rem;max-width:100%;width:100%}button{background:#263e2b;color:white;cursor:pointer}a{color:#154b30}:focus-visible{outline:3px solid #005ea8;outline-offset:3px}h1{line-height:1.2}p{max-width:65ch}
    </style></head><body><main><p>Codex Prime · Atelier 2</p><h1>${escape(title)}</h1>${content}</main></body></html>`, { status, headers });
}
const error = (status, message) => page('Édition indisponible', '<p>'+escape(message)+'</p>', status);

function render(rows, selected, saved) {
  const options = rows.map(r => `<option value="${r.id}"${r.id === selected.id ? ' selected' : ''}>${escape(r.nom)}</option>`).join('');
  return page('Administration du catalogue', `
    <p>Espace privé de modification des fiches. Les changements sont enregistrés dans la base de l’atelier ; le catalogue HTML public reste inchangé.</p>
    ${saved ? '<p role="status">La fiche a été enregistrée.</p>' : ''}
    <form method="get" action="/edition/">
      <label for="outil">Choisir une fiche</label><select id="outil" name="id">${options}</select>
      <button type="submit">Afficher la fiche</button>
    </form>
    <h2>Modifier : ${escape(selected.nom)}</h2>
    <form method="post" action="/edition/outils">
      <input type="hidden" name="id" value="${selected.id}">
      <label for="nom">Nom</label><input id="nom" name="nom" value="${escape(selected.nom)}" required maxlength="120">
      <label for="description">Description</label><textarea id="description" name="description" rows="5" required maxlength="2000">${escape(selected.description)}</textarea>
      <label for="categorie">Catégorie</label><select id="categorie" name="categorie">${Object.entries(categories).map(([key,label])=>`<option value="${key}"${key===selected.categorie?' selected':''}>${label}</option>`).join('')}</select>
      <label for="url">Adresse du site (HTTPS)</label><input id="url" name="url" type="url" value="${escape(selected.url)}" required maxlength="300">
      <button type="submit">Enregistrer la modification</button>
    </form>`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/') return page('Worker Codex Prime', '<p>Service d’édition pédagogique.</p><p><a href="/edition/">Ouvrir l’espace privé</a></p>');
    if (url.pathname !== '/edition' && !url.pathname.startsWith('/edition/')) return error(404, 'Page introuvable.');
    const config = accessConfig(env);
    if (!config) return error(503, 'Cloudflare Access doit être configuré avant toute édition.');
    const user = await verifyAccess(request, config);
    if (!user) return error(401, 'Authentification valide requise.');
    if (!env.DB) return error(503, 'La base D1 de l’atelier doit être configurée.');
    try {
      if (request.method === 'GET' && (url.pathname === '/edition' || url.pathname === '/edition/')) {
        const { results: rows } = await env.DB.prepare('SELECT id, nom, description, categorie, url FROM outils ORDER BY nom').all();
        if (!rows.length) return error(503, 'Le catalogue doit être initialisé.');
        const id = url.searchParams.get('id');
        const selected = id === null ? rows[0] : rows.find(r => String(r.id) === id);
        if (!selected) return error(404, 'Fiche introuvable.');
        return render(rows, selected, url.searchParams.get('saved') === '1');
      }
      if (request.method !== 'POST' || url.pathname !== '/edition/outils') return error(405, 'Méthode non autorisée.');
      // Formulaire de même origine uniquement (protection CSRF).
      if (request.headers.get('Origin') !== url.origin) return error(403, 'Origine de la demande non autorisée.');
      if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return error(415, 'Format non accepté.');
      const raw = await request.text();
      if (raw.length > 16000) return error(413, 'Formulaire trop volumineux.');
      const data = new URLSearchParams(raw);
      const id = Number(data.get('id')), nom = data.get('nom')?.trim(), description = data.get('description')?.trim(), categorie = data.get('categorie'), site = data.get('url')?.trim();
      let validUrl = false;
      try { const u = new URL(site); validUrl = u.protocol === 'https:' && !u.username && !u.password; } catch {}
      if (!Number.isSafeInteger(id) || id <= 0 || !nom || nom.length > 120 || !description || description.length > 2000 ||
          !Object.hasOwn(categories, categorie) || !validUrl || site.length > 300) return error(400, 'Veuillez vérifier les champs du formulaire.');
      if (!await env.DB.prepare('SELECT id FROM outils WHERE id = ?').bind(id).first()) return error(404, 'Fiche introuvable.');
      // Le lot D1 est transactionnel : modification et journal réussissent ensemble.
      await env.DB.batch([
        env.DB.prepare('UPDATE outils SET nom=?, description=?, categorie=?, url=? WHERE id=?').bind(nom, description, categorie, site, id),
        env.DB.prepare('INSERT INTO historique (outil_id, nom, description, categorie, url, modifie_par, modifie_le) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, nom, description, categorie, site, user.email, new Date().toISOString())
      ]);
      return new Response(null, { status: 303, headers: { Location: '/edition/?id=' + id + '&saved=1', 'Cache-Control': 'no-store' } });
    } catch { return error(503, 'Le stockage est temporairement indisponible.'); }
  }
};
