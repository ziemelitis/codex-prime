# Atelier 2 — Édition sécurisée du catalogue

Branche `feat/acces-edition` uniquement. Le Worker indépendant ne modifie pas le site Cloudflare Pages publié en production.

- `worker.mjs` : formulaire HTML privé (nom, description, catégorie, URL), validation serveur et stockage.
- `access.mjs` : vérification RS256 du JWT Cloudflare Access via WebCrypto, sans dépendance externe.
- `migrations/0001_catalogue.sql` : 30 fiches issues du catalogue HTML et table d'historique. Le Worker modifie cette copie D1, pas le fichier HTML public.
- `tests/worker.test.mjs` : tests Node.js 24 (SQLite local, clés RSA de test générées à la volée et réponse JWK simulée).

## Mise en service (pas encore réalisée)

Depuis la racine du dépôt, sur la branche d'atelier :

1. Utiliser Wrangler et se connecter à son compte Cloudflare : `npx wrangler login`.
2. Créer une base dédiée : `npx wrangler d1 create codex-prime-edition`. Ajouter la liaison DB à `wrangler.jsonc` (exemple en commentaire, remplacer l'identifiant réel et conserver `migrations_dir`).
3. Initialiser : `npx wrangler d1 migrations apply DB --remote`.
4. Déployer : `npx wrangler deploy`. L'édition renvoie 503 tant que les paramètres Access sont absents. Aucun contournement local.
5. Dans Cloudflare Zero Trust / Access, créer une application pour l'adresse réelle du Worker et son chemin /edition (protéger aussi /edition/ et ses descendants), règle Allow avec uniquement les adresses autorisées et authentification par e-mail.
6. Relever le domaine d'équipe (sans https://) et l'AUD. Renseigner ACCESS_TEAM_DOMAIN et ACCESS_AUD dans wrangler.jsonc et redéployer. Vérifier que toute autre URL de déploiement ou de prévisualisation ne permet pas de contourner la validation.
7. Tester en navigation privée : accès direct sans authentification, connexion autorisée, refus d'une adresse non autorisée, modification puis rechargement.

Aucun secret, jeton ou compte réel dans le code. Les valeurs Access ne sont pas secrètes. L'identité signée est enregistrée uniquement dans l'historique D1, non affiché par le formulaire. Prévoir une politique de conservation avant une utilisation réelle.

## Tests locaux

`node --test worker/tests/worker.test.mjs`

Les tests couvrent les réponses 401/503, la signature, l'audience, l'émetteur, l'expiration et le début de validité, le formulaire, la protection contre les requêtes cross-origin, la validation, la persistance et l'historique transactionnel. Ils ne remplacent pas les tests sur un Worker et une base D1 réellement déployés.
