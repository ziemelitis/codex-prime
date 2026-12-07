import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../worker.mjs';

test('Atelier : catalogue, contrôle JWT, formulaire et historique', async () => {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('../migrations/0001_catalogue.sql', import.meta.url), 'utf8'));
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM outils').get().n, 30);
  // Adaptateur D1 pour tester les vraies requêtes SQL sur SQLite local.
  const DB = {
    prepare(query) {
      const stmt = sql.prepare(query);
      const wrap = args => ({
        bind: (...values) => wrap(values),
        all: async () => ({ results: stmt.all(...args) }),
        first: async () => stmt.get(...args),
        run: () => stmt.run(...args)
      });
      return wrap([]);
    },
    async batch(stmts) {
      sql.exec('BEGIN');
      try { stmts.forEach(s => s.run()); sql.exec('COMMIT'); }
      catch (error) { sql.exec('ROLLBACK'); throw error; }
    }
  };
  const keys = await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5', modulusLength:2048, publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
  const jwk = {...await crypto.subtle.exportKey('jwk',keys.publicKey),kid:'test-key',alg:'RS256'};
  const issuer='https://atelier.cloudflareaccess.com', base='https://worker.example';
  const env={ACCESS_TEAM_DOMAIN:'atelier.cloudflareaccess.com',ACCESS_AUD:'test-audience',DB};
  const oldFetch=globalThis.fetch;
  globalThis.fetch=async url=>{
    assert.equal(url,issuer+'/cdn-cgi/access/certs');
    return Response.json({keys:[jwk]});
  };
  try {
    const enc = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
    const now=Math.floor(Date.now()/1000);
    async function token(overrides={}, header={}) {
      const body=enc({alg:'RS256',kid:'test-key',...header})+'.'+enc({iss:issuer,aud:['test-audience'],exp:now+600,email:'test@example.invalid',...overrides});
      const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(body));
      return body+'.'+Buffer.from(sig).toString('base64url');
    }
    const get=(t, path='/edition/?id=1', config=env)=>worker.fetch(new Request(base+path,{headers:t?{'Cf-Access-Jwt-Assertion':t}:{}}),config);
    assert.equal((await get(null,'/edition/',{})).status,503);
    assert.equal((await get(null)).status,401);
    assert.equal((await get('faux.jeton')).status,401);
    assert.equal((await get(await token({aud:['wrong']}))).status,401);
    assert.equal((await get(await token({iss:'https://wrong.cloudflareaccess.com'}))).status,401);
    assert.equal((await get(await token({exp:now-10}))).status,401);
    assert.equal((await get(await token({nbf:now+100}))).status,401);
    assert.equal((await get(await token({}, {alg:'none'}))).status,401);
    const good=await token(); const [h,p,s]=good.split('.');
    assert.equal((await get(h+'.'+p+'.'+(s[0]==='A'?'B':'A')+s.slice(1))).status,401);
    const res=await get(good);
    assert.equal(res.status,200);
    assert.match(await res.text(),/Scrollide/);
    assert.equal((await get(good,'/edition/',{...env,DB:undefined})).status,503);
    const post=(overrides={}, origin=base, auth=good)=>worker.fetch(new Request(base+'/edition/outils',{
      method:'POST',headers:{'Cf-Access-Jwt-Assertion':auth,'Origin':origin,'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({id:'1',nom:'Nom test <script>',description:'Description revue',categorie:'code',url:'https://example.org',...overrides})
    }),env);
    assert.equal((await post({},base,'faux')).status,401);
    assert.equal((await post({},'https://other.example')).status,403);
    assert.equal((await post({url:'javascript:alert(1)'})).status,400);
    assert.equal((await post({categorie:'inconnue'})).status,400);
    assert.equal((await post({id:'999'})).status,404);
    assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM historique').get().n,0);
    const updated=await post();
    assert.equal(updated.status,303);
    assert.equal(updated.headers.get('Location'),'/edition/?id=1&saved=1');
    assert.equal(sql.prepare('SELECT nom FROM outils WHERE id=1').get().nom,'Nom test <script>');
    assert.equal(sql.prepare('SELECT modifie_par FROM historique').get().modifie_par,'test@example.invalid');
    const html=await (await get(good,'/edition/?id=1&saved=1')).text();
    assert.match(html,/Nom test &lt;script&gt;/);
    assert.match(html,/La fiche a été enregistrée/);
    assert.doesNotMatch(html,/test@example\.invalid/);
    // Échec de journalisation : la transaction doit annuler la modification.
    sql.exec("CREATE TRIGGER refuse_history BEFORE INSERT ON historique BEGIN SELECT RAISE(ABORT, 'test'); END;");
    assert.equal((await post({nom:'Ne doit pas persister'})).status,503);
    assert.equal(sql.prepare('SELECT nom FROM outils WHERE id=1').get().nom,'Nom test <script>');
  } finally {globalThis.fetch=oldFetch;sql.close();}
});
