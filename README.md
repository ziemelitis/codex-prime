# codex-prime

Site statique HTML/CSS/JavaScript prévu pour être publié sur Cloudflare Pages, à partir de la branche `main`.

## Pages

- `index.html` : accueil
- `outils.html` : sélection d’outils et recherche/filtrage côté navigateur
- `aide.html` : aide à la navigation
- `info-site.html` : présentation et statut d’accessibilité
- `donnees-personnelles.html` : cookies et données personnelles (adresse existante)
- `cookies.html` : politique de cookies et traceurs demandée par l’exercice
- `mentions-legales.html` : mentions légales à compléter avant d’affirmer leur conformité juridique

## Présentation et navigation

- `style.css` : styles de l’accueil et des pages d’information
- `site-footer.css` : style partagé du pied de page
- Le même pied de page HTML statique est recopié dans les sept pages. Toute modification des liens doit être reportée sur les sept pages.
- La page `outils.html` conserve ses styles spécifiques intégrés.

## Traceurs

Aucun traceur facultatif, script distant, police distante ou cookie de suivi n’est ajouté dans les sources. Les liens vers des domaines externes sont des liens de navigation et non des chargements automatiques. L’hébergement Cloudflare peut traiter des données techniques indépendamment des sources du site. Les informations légales incomplètes sont explicitement signalées.

### Exercice de consentement — version 2026-12-07

- Stockage nécessaire au mécanisme : localStorage, clé `codex-prime-consentement`, choix, version, date et expiration (six mois calendaires).
- Statistiques : usage prévu, aucun service installé.
- YouTube : usage prévu, aucune vidéo intégrée.
- `consentement.js` et `consentement.css` sont locaux et partagés par toutes les pages. L’acceptation ne déclenche aucune requête facultative actuellement.
- Pour un futur outil de statistiques, enregistrer les fonctions de démarrage et d’arrêt effectif via `consentement.enregistrerService('statistiques', demarrer, arreter)`. Ne pas inclure de script distant directement dans le HTML.
- Pour une future vidéo, prévoir un conteneur `data-youtube-src` contenant une URL d’intégration youtube-nocookie.com et éventuellement `data-youtube-title`. Ne pas mettre d’iframe, d’image distante ni de préconnexion dans le HTML. Le lecteur n’est créé qu’après consentement et clic sur « Afficher la vidéo » ; il est supprimé en cas de retrait.
- Synchroniser le contenu des deux pages de confidentialité si la liste évolue.

## Développement

Ouvrir `index.html` localement dans un navigateur. Aucun processus de compilation ni installation de dépendances n’est nécessaire.

## Propriété intellectuelle

- `credits.html` : crédits et droits de propriété intellectuelle.
- `LICENSE` : réserve de droits sur les contributions originales, hors ressources tierces.
- `THIRD-PARTY-NOTICES.txt` : inventaire des ressources tierces.
- `robots.txt` : opposition à la collecte pour l'entraînement IA, sans bloquer le référencement classique. Vérifier le fichier servi après déploiement ; les directives ne sont pas une protection technique.
