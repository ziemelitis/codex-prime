(() => {
  'use strict';

  const VERSION = '2026-12-07';
  const KEY = 'codex-prime-consentement';
  const categories = ['statistiques', 'youtube'];
  const refused = () => ({ statistiques: false, youtube: false });

  // Six mois calendaires, sans déborder si le mois cible est plus court.
  function expiration(date) {
    const end = new Date(date);
    const day = end.getUTCDate();
    end.setUTCDate(1);
    end.setUTCMonth(end.getUTCMonth() + 6);
    const last = new Date(end);
    last.setUTCMonth(last.getUTCMonth() + 1, 0);
    end.setUTCDate(Math.min(day, last.getUTCDate()));
    return end;
  }

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY));
      if (!value || value.version !== VERSION ||
          !categories.every(key => typeof value.choix?.[key] === 'boolean')) return null;
      const date = new Date(value.date);
      const end = new Date(value.expiration);
      if (!Number.isFinite(+date) || +date > Date.now() ||
          +end !== +expiration(date) || +end <= Date.now()) return null;
      return value;
    } catch {
      return null;
    }
  }

  let current = read();
  const services = [];
  const allowed = key => categories.includes(key) && !!current &&
    Date.parse(current.expiration) > Date.now() && current.choix[key] === true;
  function sync() {
    for (const service of services) {
      const active = allowed(service.key);
      if (active === service.active) continue;
      service.active = active;
      if (active) service.start();
      else service.stop();
    }
    for (const video of document.querySelectorAll('[data-youtube-src]')) {
      if (!allowed('youtube')) {
        video.querySelector('iframe')?.remove();
        const button = video.querySelector('button');
        if (button) button.hidden = false;
      }
    }
  }

  // Aucun service enregistré actuellement. Un futur service doit fournir
  // une fonction d'arrêt effective ainsi qu'une fonction de démarrage.
  window.consentement = Object.freeze({
    autorise: allowed,
    enregistrerService(key, start, stop) {
      if (!categories.includes(key) || typeof start !== 'function' || typeof stop !== 'function') {
        throw new TypeError('Usage et fonctions de démarrage/arrêt requis.');
      }
      services.push({ key, start, stop, active: false });
      sync();
    }
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'consentement';
  dialog.setAttribute('aria-labelledby', 'consentement-titre');
  dialog.innerHTML = `
    <h2 id="consentement-titre" tabindex="-1">Paramétrer vos choix</h2>
    <div id="consentement-accueil">
      <p>Ce site ne contient actuellement aucun traceur facultatif. Pour cet exercice, choisissez vos préférences pour les statistiques et les vidéos YouTube.</p>
      <p><a href="cookies.html#information">En savoir plus sur les cookies et traceurs</a></p>
      <div class="consentement-actions">
        <button type="button" data-action="refuser">Tout refuser</button>
        <button type="button" data-action="personnaliser">Personnaliser</button>
        <button type="button" data-action="accepter">Tout accepter</button>
      </div>
    </div>
    <div id="consentement-detail" hidden>
      <p>Ces usages sont prévus pour l’exercice uniquement. Aucun service externe n’est installé.</p>
      <fieldset>
        <legend>Usages facultatifs</legend>
        <label class="consentement-usage">
          <span>Statistiques</span>
          <span class="consentement-switch"><input type="checkbox" role="switch" name="statistiques"><span aria-hidden="true">Non</span></span>
        </label>
        <label class="consentement-usage">
          <span>Vidéos YouTube</span>
          <span class="consentement-switch"><input type="checkbox" role="switch" name="youtube"><span aria-hidden="true">Non</span></span>
        </label>
      </fieldset>
      <div class="consentement-actions">
        <button type="button" data-action="retour">Retour</button>
        <button type="button" data-action="enregistrer">Enregistrer mes choix</button>
      </div>
    </div>`;
  document.body.append(dialog);
  const title = dialog.querySelector('h2');
  const first = dialog.querySelector('#consentement-accueil');
  const detail = dialog.querySelector('#consentement-detail');
  const switches = [...dialog.querySelectorAll('input')];
  let opener = null;

  function screen(custom) {
    first.hidden = custom;
    detail.hidden = !custom;
    title.focus();
  }
  function open(trigger = null, custom = false) {
    opener = trigger;
    for (const input of switches) {
      input.checked = allowed(input.name);
      input.nextElementSibling.textContent = input.checked ? 'Oui' : 'Non';
    }
    if (!dialog.open) dialog.showModal();
    screen(custom);
  }
  function save(choices) {
    const date = new Date();
    current = { version: VERSION, date: date.toISOString(),
      expiration: expiration(date).toISOString(), choix: choices };
    try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* Choix valable pour cette page. */ }
    dialog.close();
    sync();
    (opener?.isConnected ? opener : document.querySelector('[data-consentement]'))?.focus();
  }
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    save(refused());
  });
  dialog.addEventListener('change', event => {
    if (switches.includes(event.target)) event.target.nextElementSibling.textContent = event.target.checked ? 'Oui' : 'Non';
  });
  dialog.addEventListener('click', event => {
    switch (event.target.closest('[data-action]')?.dataset.action) {
      case 'refuser': save(refused()); break;
      case 'accepter': save({ statistiques: true, youtube: true }); break;
      case 'personnaliser': screen(true); break;
      case 'retour': screen(false); break;
      case 'enregistrer': save(Object.fromEntries(switches.map(input => [input.name, input.checked]))); break;
    }
    // Permet de lire la politique même avant de choisir.
    if (event.target.closest('a') && location.pathname.endsWith('/cookies.html')) dialog.close();
  });
  for (const link of document.querySelectorAll('[data-consentement]')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      open(link);
    });
  }

  // Un futur bloc vidéo utilise uniquement data-youtube-src, jamais src
  // ni iframe préchargée. Aucun bloc vidéo réel n'est fourni dans le site.
  for (const video of document.querySelectorAll('[data-youtube-src]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Afficher la vidéo';
    video.append(button);
    button.addEventListener('click', () => {
      if (!allowed('youtube')) { open(button, true); return; }
      let url;
      try { url = new URL(video.dataset.youtubeSrc); } catch { return; }
      if (url.origin !== 'https://www.youtube-nocookie.com' || !/^\/embed\/[\w-]{11}$/.test(url.pathname)) return;
      const frame = document.createElement('iframe');
      frame.title = video.dataset.youtubeTitle || 'Vidéo YouTube';
      frame.allowFullscreen = true;
      frame.src = url.href;
      video.append(frame);
      button.hidden = true;
      frame.focus();
    });
  }

  window.addEventListener('storage', event => {
    if (event.key === KEY || event.key === null) {
      current = read();
      sync();
      if (!current && !dialog.open) open();
    }
  });
  // Une page laissée ouverte ne garde pas indéfiniment une autorisation expirée.
  setInterval(() => {
    if (current && Date.parse(current.expiration) <= Date.now()) {
      current = null;
      sync();
      if (!dialog.open) open();
    }
  }, 1000);
  sync();
  if (!current && !(location.pathname.endsWith('/cookies.html') && location.hash === '#information')) open();
})();
