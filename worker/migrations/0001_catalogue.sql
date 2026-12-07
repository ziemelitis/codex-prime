CREATE TABLE outils (
 id INTEGER PRIMARY KEY,
 nom TEXT NOT NULL,
 description TEXT NOT NULL,
 categorie TEXT NOT NULL,
 url TEXT NOT NULL
);
CREATE TABLE historique (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 outil_id INTEGER NOT NULL REFERENCES outils(id),
 nom TEXT NOT NULL,
 description TEXT NOT NULL,
 categorie TEXT NOT NULL,
 url TEXT NOT NULL,
 modifie_par TEXT NOT NULL,
 modifie_le TEXT NOT NULL
);
INSERT INTO outils (id, nom, description, categorie, url) VALUES (1, 'Scrollide', 'Explorez des sites et des exemples d’interfaces pour nourrir votre direction visuelle.', 'inspiration', 'https://scrollide.com/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (2, 'Minimal Gallery', 'Une sélection de sites au design minimaliste.', 'inspiration', 'https://minimal.gallery/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (3, 'Godly', 'Des références web pour découvrir des compositions et interactions.', 'inspiration', 'https://godly.website/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (4, 'Refero', 'Étudiez des écrans et des parcours de produits existants.', 'inspiration', 'https://refero.design/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (5, 'Component Gallery', 'Comparez les composants et conventions de différents design systems.', 'inspiration', 'https://component.gallery/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (6, 'Mobbin', 'Explorez des interfaces mobiles et web pour préparer vos écrans.', 'inspiration', 'https://mobbin.com/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (7, '21st.dev', 'Trouvez des composants React pour composer une interface.', 'components', 'https://21st.dev/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (8, 'shadcn/ui', 'Des composants accessibles à intégrer et personnaliser dans votre projet.', 'components', 'https://ui.shadcn.com/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (9, 'Aceternity UI', 'Des composants et effets visuels pour enrichir une interface React.', 'components', 'https://ui.aceternity.com/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (10, 'Magic UI', 'Des composants animés pour les interfaces et pages de présentation.', 'components', 'https://magicui.design/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (11, 'Uiverse', 'Des boutons, cartes et autres éléments UI à explorer et adapter.', 'components', 'https://uiverse.io/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (12, 'Motion', 'Animez les interfaces web avec une bibliothèque JavaScript.', 'animation', 'https://motion.dev/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (13, 'GSAP', 'Créez et orchestrez des animations web et des interactions au défilement.', 'animation', 'https://gsap.com/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (14, 'Anime.js', 'Animez les éléments et propriétés de votre interface en JavaScript.', 'animation', 'https://animejs.com/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (15, 'Cursor', 'Un éditeur pour coder, déboguer et relire avec un agent.', 'code', 'https://www.cursor.com/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (16, 'OpenAI Codex CLI', 'Un agent de programmation dans votre terminal.', 'code', 'https://openai.com/codex/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (17, 'Claude Code', 'Un assistant pour travailler sur un projet depuis le terminal.', 'code', 'https://code.claude.com/docs/en/overview');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (18, 'Aider', 'Programmez en binôme avec des modèles cloud ou locaux et Git.', 'code', 'https://github.com/Aider-AI/aider');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (19, 'GitHub Copilot', 'Une assistance au code dans GitHub et les éditeurs compatibles.', 'code', 'https://github.com/features/copilot');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (20, 'Bolt.new', 'Transformez une description en première application.', 'apps', 'https://bolt.new/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (21, 'Lovable', 'Créez une application full-stack avec Supabase.', 'apps', 'https://lovable.dev/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (22, 'v0', 'Générez des interfaces et des composants React.', 'apps', 'https://v0.app/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (23, 'Replit', 'Construisez et faites évoluer une application avec Replit Agent.', 'apps', 'https://replit.com/');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (24, 'Context7', 'Donnez à votre agent la documentation des bibliothèques.', 'context', 'https://github.com/upstash/context7');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (25, 'GitHub MCP', 'Connectez dépôts, issues et pull requests à votre agent.', 'context', 'https://github.com/github/github-mcp-server');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (26, 'OpenSpec', 'Structurez les exigences avant de générer le code.', 'context', 'https://github.com/Fission-AI/OpenSpec');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (27, 'Playwright MCP (Microsoft)', 'Automatisez le navigateur pour vérifier les parcours utilisateurs.', 'quality', 'https://github.com/microsoft/playwright-mcp');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (28, 'Qodo', 'Relisez les changements avec un moteur de revue de code IA.', 'quality', 'https://www.qodo.ai');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (29, 'Cloudflare', 'Pilotez le déploiement et les ressources cloud via MCP.', 'delivery', 'https://github.com/cloudflare/mcp-server-cloudflare');
INSERT INTO outils (id, nom, description, categorie, url) VALUES (30, 'Publish.my', 'Publiez un site statique ; activation par e-mail nécessaire.', 'delivery', 'https://publish.my/');
