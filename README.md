# Gouvernance Academy

Plateforme pédagogique en français sur la gouvernance numérique : 14 parcours illustrés, exemples réels sourcés, simulations, jeux de décision, quiz privés et salles de quiz synchronisées. Les données (comptes, scores, salles) sont stockées dans **MySQL 8**, en local comme sur Vercel.

## Démarrer en local

Prérequis : Node.js 24, npm et un serveur **MySQL 8** (par exemple celui de Laragon : démarre-le, puis crée la base). Aucune clé secrète n’est versionnée.

```powershell
# Une seule fois : créer la base (Laragon : utilisateur root sans mot de passe)
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gouvernance_academy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
Copy-Item .env.example .env.local   # adapte DATABASE_URL si besoin
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3210
```

`.env.local` est ignoré par Git. Next.js le lit pour `dev`, `build` et `start`, et les scripts `npm run db:setup`, `teacher:create`, `db:import-sqlite` et `benchmark*` le lisent aussi. En local, le schéma (11 tables, `CREATE TABLE IF NOT EXISTS`) est vérifié au premier accès. Ouvre <http://127.0.0.1:3210>. Pour un parcours de production local :

```powershell
npm run build
$env:PORT = "3210"
npm run start
```

### Récupérer les anciennes données SQLite

Les versions précédentes stockaient tout dans `data\academy.sqlite`. Pour copier les comptes (dont l’enseignant, avec le même mot de passe), la progression, les résultats et les salles vers MySQL, sans modifier le fichier d’origine :

```powershell
npm run db:import-sqlite -- data\academy.sqlite
```

La commande est rejouable : les lignes déjà présentes sont ignorées. Les sessions ouvertes ne sont pas copiées ; chacun se reconnecte avec son mot de passe. Ferme le serveur qui utilisait encore le fichier SQLite avant l’import afin de copier un état complet.

## Déployer sur Vercel

Vercel n’a pas de disque persistant : la base doit être un **MySQL 8 accessible depuis Internet en TLS**, ouvert aux connexions des fonctions Vercel (les adresses IP de Vercel changent : une liste d’IP autorisées fixe ne convient pas). Cette version est validée sur MySQL 8.4 ; un service seulement « compatible MySQL » (TiDB, Vitess…) n’a pas été testé. Vérifie les prix et quotas du fournisseur choisi (par exemple, l’offre MySQL gratuite d’Aiven est retirée ; son offre Developer coûte 5 $/mois au moment de la rédaction).

1. Crée une base MySQL 8 et un utilisateur dédié disposant des droits sur cette seule base (`CREATE`, `ALTER`, `INDEX`, `REFERENCES`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`). Les droits de création servent au build (`db:setup`). Choisis une région proche de celle des fonctions Vercel.
2. Dans **Vercel → projet `gouvernance` → Settings → Environment Variables**, ajoute pour **Production** (et **Preview** avec une autre base) :
   - `DATABASE_URL` = `mysql://utilisateur:motdepasse@hôte:3306/base` ; encode en `%XX` les caractères spéciaux du mot de passe (`@` → `%40`, `/` → `%2F`, `:` → `%3A`). Marque la variable **Sensitive**.
   - Facultatif : `DATABASE_POOL_SIZE` (défaut 10, entre 1 et 50) ; `DATABASE_SSL_CA` si le fournisseur utilise sa propre autorité (certificat PEM, les retours à la ligne peuvent être écrits `\n`) ; `ssl-mode=DISABLED` ou `DATABASE_SSL=false` désactive TLS (déconseillé hors réseau privé).
   Ne mets jamais ces valeurs dans le dépôt ni dans une variable `NEXT_PUBLIC_`.
3. Relie le dépôt `moadms/gouvernance`, branche de production `main`, à la racine du dépôt. Choisis le preset **Next.js**, Node **24.x**, et laisse les commandes de build et le dossier de sortie du projet sans surcharge dans le tableau de bord. À chaque build, `vercel.json` exécute `npm run db:setup` (création idempotente des tables, sans effacer les lignes) **avant** `npm run build`. Le build échoue avec un message clair si `DATABASE_URL` manque ou si la connexion échoue.
4. Ouvre l’URL de production. Vérifie l’inscription d’un compte de test, la validation d’un quiz, puis la déconnexion/reconnexion : le résultat doit toujours être visible dans **Mon profil**. Pour une erreur `500` après un build **Ready**, ouvre **Logs** du projet, filtre **Production**, recharge la page et lis l’exception de la requête ; les *Build Logs* seuls ne montrent pas cette erreur. Après modification des variables, redéploie **la révision corrigée**.

**Le premier déploiement démarre avec une base vide.** Il ne copie ni les étudiants, ni leurs scores, ni le compte enseignant de ton ordinateur. Pour les y copier, ou pour créer l’enseignant, exécute les commandes suivantes depuis ton ordinateur avec `DATABASE_URL` pointant vers la base de production (saisis-la seulement dans ton terminal, par exemple `$env:DATABASE_URL = Read-Host "DATABASE_URL"`, puis ferme le terminal) :

```powershell
npm run db:import-sqlite -- data\academy.sqlite   # copier les données locales existantes
npm run teacher:create                              # ou créer un nouvel enseignant
```

Ne téléverse jamais `data\academy.sqlite` ni un fichier `.env` sur GitHub.

### Créer un compte enseignant

Les étudiants peuvent s’inscrire eux-mêmes. Les comptes enseignants ne sont pas ouverts à l’inscription publique. Depuis un terminal interactif :

```powershell
npm run teacher:create
```

La commande demande le nom et l’e-mail, puis masque le mot de passe lors de la saisie. Elle enregistre un hachage scrypt, jamais le mot de passe en clair. Ne partage pas un compte enseignant entre plusieurs personnes.

### Back-office : chronomètres et import Excel

Connecte-toi avec un compte enseignant, puis ouvre **Back-office** dans le menu latéral, ou `/back-office`. Les étudiants n’ont pas accès à cette page ni à ses API.

1. Clique sur **Télécharger le modèle Excel** et complète l’onglet **QCM**. L’onglet **Guide** fournit les identifiants des 14 thèmes et les consignes.
2. Dans le bloc d’import, choisis un titre et ton fichier `.xlsx`, puis importe-le. Le questionnaire reste privé à ton compte enseignant.
3. Sélectionne le questionnaire : défi intégré ou QCM importé. Règle la durée par défaut et, si nécessaire, la durée de chaque question, entre **5 et 300 secondes**. Le bouton d’application à toutes les questions permet un réglage global.
4. Enregistre les durées, puis crée la salle depuis ce questionnaire et partage son code avec les étudiants.

Le fichier doit contenir ces colonnes (ordre libre, conserver les en-têtes du modèle) :

| Colonne | Contenu |
|---|---|
| Thème | Identifiant du thème indiqué dans le Guide, par exemple `gouvernance-si`. |
| Question | Énoncé de 10 à 600 caractères. |
| Catégorie | `comprehension` ou `vocabulaire` ; vide signifie compréhension. |
| Type | `unique` ou `multiple`. |
| Choix A, Choix B, Choix C, Choix D | Quatre propositions distinctes, de longueur comparable, 250 caractères maximum chacune. |
| Réponses | Une lettre pour une réponse unique, au moins deux pour une réponse multiple, par exemple `A;C`. |
| Explication | Correction pédagogique obligatoire, de 10 à 1 500 caractères. |
| Durée (s) | Entier de 5 à 300 ; vide utilise la durée par défaut enregistrée de l’enseignant. |

Limites : **2 Mo, 1 à 100 questions**, format `.xlsx` uniquement ; ni `.xls`, ni macros, ni formules, ni liens externes. L’import est atomique : une ligne incorrecte rejette le fichier entier et les erreurs indiquent les lignes à corriger. Les fichiers ne sont pas conservés ; seules les questions validées sont enregistrées.

**Les réglages concernent les nouvelles salles.** Chaque salle conserve une copie de ses questions, corrections et chronomètres dès sa création, même avant son démarrage. Modifier un questionnaire n’altère donc aucune salle déjà créée. L’import ne remplace pas les cours ni les quiz individuels intégrés.

## Parcours

- **Cours :** 14 thèmes. Chacun comprend une illustration originale, un schéma à étapes dépliables, des exemples pour ses trois termes clés, un cas réel sourcé, des explications en langage simple, une distinction gouvernance/gestion, un avant/après, une simulation explicitement fictive, un mini-jeu à conséquences expliquées et un quiz.
- **Évaluation :** 28 questions de thème et un défi final de 14 questions couvrant chaque thème, avec compréhension, vocabulaire (dont COBIT, ITIL et leur distinction avec une norme ISO), réponses uniques et multiples. Les positions des bonnes réponses sont variées. Un point par question, sans pénalité ; une réponse multiple exige l’ensemble exact des bons choix. Les bonnes réponses ne sont pas envoyées au navigateur avant la validation ; le score est recalculé par le serveur. L’identifiant d’une tentative rend une double soumission idempotente. Une tentative commencée conserve sa version pendant 24 heures ; les résultats et salles historiques gardent leurs corrections d’origine.
- **Compte étudiant :** inscription, connexion et déconnexion ; mots de passe hachés avec scrypt, sessions aléatoires stockées sous forme de hachage et cookie `HttpOnly`, `SameSite=Lax`. Progression et résultats exacts sont réservés au compte concerné.
- **Classement :** meilleurs résultats au défi final, présentés sous pseudonyme stable. Aucun nom ni e-mail n’est publié.
- **Salle en direct :** un compte enseignant provisionné crée une salle et partage son code. Jusqu’à 100 étudiants peuvent la rejoindre. Les noms saisis à l’inscription sont affichés dans la liste des participants et le podium, uniquement pour l’enseignant de la salle et les étudiants qui l’ont rejointe ; les e-mails ne sont pas partagés. Le classement général conserve ses pseudonymes. État de la salle, démarrage, réponses, durée, points et podium sont vérifiés ou calculés côté serveur. Les clients interrogent l’état partagé toutes les 1,8 secondes ; après la partie, le podium et les explications des réponses deviennent visibles.
- **Limitation d’abus :** limites par adresse pour l’inscription, la connexion et les quiz ; limites par utilisateur authentifié pour le direct et le back-office, afin qu’une classe partageant la même connexion ne soit pas bloquée comme un seul utilisateur.

### Lire les cours en images

Le sélecteur **Apparence du site**, en haut à droite (icône sur téléphone), propose **Automatique**, **Clair** et **Sombre**. Automatique suit les changements de thème de l’appareil. Le choix est conservé dans ce navigateur, même après déconnexion, indépendamment du compte. Sur téléphone ou tablette, le bouton **Ouvrir le menu** donne accès aux cours et aux outils de ton rôle.

Dans un cours, les liens **En images**, **Schéma pas à pas**, **Exemple réel sourcé** et **Mise en pratique** permettent de rejoindre directement chaque partie. Ouvre une étape du schéma pour lire qui agit et pourquoi ; les contrôles fonctionnent au clavier, même sans JavaScript. **Agrandir** ouvre l’illustration dans un autre onglet.

Les 14 SVG de `public\illustrations` sont des dessins originaux locaux, sans service d’images externe, script ou police distante. Le texte alternatif et les légendes expliquent les dessins. Les dimensions sont réservées et les images chargées à la demande. Les **42 exemples de termes** et les étapes sont dans `src\content\visual-lessons.ts` ; le rendu est un composant serveur.

Les nombres et situations des illustrations sont des exemples fictifs. Chaque bloc **Exemple réel documenté** distingue les faits décrits par sa source de la lecture pédagogique. Les cas portent notamment sur GOV.UK, GitHub, le NHS, une sanction CNIL, Cloudflare, GitLab, Google SRE, Public Health England, la NASA, AWS, le NIST, Chikaya et X-Road. Chacun donne son lien officiel ; ils ne prouvent pas une certification ou l’adoption d’un référentiel par l’organisation.

## Vérifications et mesure

```powershell
npm run typecheck
npm test
npm run lint
npm run build
```

### Tests navigateur et classe de 100 étudiants

Utilise **une base et un serveur séparés** pour ne pas interrompre une classe : les tests créent puis suppriment des comptes. Les tests Vitest d’intégration, les parcours Playwright et le benchmark live n’utilisent **jamais** ta base habituelle. Crée une base jetable dont le nom contient `test` (le benchmark refuse les autres, ainsi que les serveurs MySQL non locaux) :

```powershell
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gouvernance_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
$env:TEST_DATABASE_URL = "mysql://root@127.0.0.1:3306/gouvernance_test"
npm test          # les tests d'intégration MySQL ne s'exécutent que si TEST_DATABASE_URL existe
```

Dans un premier terminal PowerShell à la racine du projet :

```powershell
$env:DATABASE_URL = "mysql://root@127.0.0.1:3306/gouvernance_test"
$env:DATABASE_POOL_SIZE = "20"
$env:ACADEMY_DIST_DIR = ".next-validation"
npm run db:setup
npm run build
if ($LASTEXITCODE -eq 0) {
  npm run start -- --hostname 127.0.0.1 --port 3211
}
```

Dans un deuxième terminal, définis **la même base** :

```powershell
$env:BASE_URL = "http://127.0.0.1:3211"
$env:DATABASE_URL = "mysql://root@127.0.0.1:3306/gouvernance_test"
npm run test:e2e
npm run benchmark:live
```

Si Chromium Playwright manque, installe-le avec `npx playwright install chromium`. Les parcours navigateur couvrent inscription/cours/quiz, enseignant et deux étudiants en direct, noms, import Excel, permissions, chronomètres, préservation des anciennes tentatives/salles et une salle de 102 arrivées simultanées qui n’en accepte que 100. Les captures du back-office sont enregistrées dans `artifacts\back-office-desktop.png` et `artifacts\back-office-mobile.png`.

Pour cibler les nouveaux cours, utilise `npm run test:e2e -- e2e\illustrated-courses.spec.ts` avec le serveur et la base isolés ci-dessus. Ce parcours couvre les 14 cours, les SVG, la séparation réel/simulation, les schémas au clavier et sans JavaScript, les largeurs 375/768/1024/1440, le paysage et le texte agrandi dans les nouveaux blocs. Captures : `artifacts\cours-gouvernance-si-desktop.png`, `artifacts\cours-cloud-desktop.png`, `artifacts\cours-continuite-mobile.png`, `artifacts\cours-cas-reel.png` et `artifacts\cours-illustrations-galerie.png`.

Le benchmark live refuse le port principal 3210, les hôtes distants et toute base MySQL qui n’est pas locale ou dont le nom ne contient ni `test` ni `bench`. Il crée un enseignant et **100 sessions étudiantes distinctes**, les fait rejoindre une salle, interroger son état toutes les 1,8 secondes, répondre à deux questions (unique/multiple), puis vérifie les 200 réponses, les bonus, le classement et l’état final des 100 clients. Il ne mesure pas 100 inscriptions simultanées ni 100 navigateurs graphiques. Les fixtures sont supprimées à la fin. Durée maximale : 90 secondes ; concurrence maximale : 100 requêtes. Rapport : `artifacts\live-benchmark.json`.

Passages locaux sur Node 24.15.0 et MySQL 8.4.3 sur la même machine, serveur de production isolé : **environ 2 130 requêtes en 36 secondes, zéro erreur HTTP, 200 réponses et 100 classements clients vérifiés**. Avec un pool de 10 connexions (défaut) : médiane 93,6 ms, p95 1 140 ms, p99 1 478 ms. Avec `DATABASE_POOL_SIZE=20` : médiane 29,1 ms, p95 391 ms, p99 521 ms. Un pool trop petit fait donc attendre les requêtes d’une classe entière ; augmente-le si le fournisseur autorise assez de connexions simultanées (compte environ le pool × le nombre d’instances de fonctions). Ces chiffres décrivent cette machine, sans latence réseau vers une base distante, et ne garantissent pas la capacité en production. Ne lance pas cet essai en même temps qu’un build ou d’autres tests de charge.

`npm run benchmark` teste seulement le tableau de bord pendant 15 secondes avec 100 connexions sur un seul compte et crée un utilisateur dans la base de `DATABASE_URL`. Il cible 3210 par défaut et ne valide pas le fonctionnement d’une classe ; ne le lance pas pendant une partie réelle ni sur la base de production.

## Références et précision

Les textes, dessins et simulations sont originaux ; les organisations des simulations sont fictives. Les exemples réels sont séparés et sourcés dans chaque cours. COBIT est présenté comme un cadre ISACA, ITIL comme des pratiques de gestion des services, DAMA-DMBOK comme un guide de connaissances, TOGAF comme un cadre/méthode et ArchiMate comme un langage distinct. Aucune édition de COBIT ou d’ITIL n’est annoncée comme « la dernière ». Aucune citation du texte propriétaire ISO n’est reproduite. Les références officielles consultées pour l’orientation générale comprennent :

- ISACA, COBIT : <https://www.isaca.org/resources/cobit>
- PeopleCert, ITIL : <https://www.peoplecert.org/browse-certifications/it-governance-and-service-management/ITIL-1>
- DAMA International, DAMA-DMBOK : <https://dama.org/learning-resources/dama-data-management-body-of-knowledge-dmbok/>
- The Open Group, TOGAF : <https://www.opengroup.org/togaf>
- CNDP Maroc : <https://www.cndp.ma/>
- Ministère de la Transition numérique (Maroc) : <https://www.mmsp.gov.ma/fr>

Les liens vers des sources externes sont des points de départ, pas des citations de leur texte intégral. Vérifie les exigences légales et les publications à jour avant toute utilisation réelle.

## Limites de déploiement

Les comptes, sessions, résultats et salles sont lus et écrits dans la base MySQL partagée par toutes les instances ; aucune donnée n’est écrite sur le disque des fonctions Vercel. Chaque instance ouvre au plus `DATABASE_POOL_SIZE` connexions (défaut 10), donc le nombre de connexions d’une classe est environ ce pool multiplié par le nombre d’instances actives : reste sous la limite du fournisseur. L’arrivée dans une salle verrouille la ligne de cette salle pour garantir la limite de 100 participants ; les réponses restent concurrentes. Le transport des parties utilise un rafraîchissement HTTP, soit environ 56 actualisations par seconde pour 100 étudiants. La latence réseau et les quotas de requêtes/connexions de la base et des fonctions comptent : les chiffres locaux ne garantissent pas la capacité d’une classe en ligne.

`ACADEMY_DIST_DIR` permet de choisir un build distinct (utiliser la même valeur pour `build` et `start`). N’écrase pas le build d’un serveur qui anime une partie.

Les anciens builds `.next` (3210), `.next-office` (3212), `.next-lessons` (3213) et `.next-appearance` (3214) ont été construits avant la migration : ils lisent encore `data\academy.sqlite` tant qu’ils ne sont pas reconstruits, et ne partagent donc pas les données de MySQL. Pour passer à MySQL, termine les parties en cours, ferme ces serveurs, importe `data\academy.sqlite` (voir plus haut), puis reconstruis avec `npm run build` (ou `ACADEMY_DIST_DIR=.next-appearance`) et relance `npm run start`. Une version reconstruite n’utilise plus le fichier SQLite. `.next-validation` reste réservé aux essais.

Avant d’accueillir une classe en production, vérifie les sauvegardes/restaurations de la base MySQL, la supervision, les quotas, la politique de conservation et la charge sur l’infrastructure choisie.
"# gouvernance" 
