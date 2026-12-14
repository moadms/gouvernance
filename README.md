# Gouvernance Academy

Plateforme pédagogique locale en français sur la gouvernance numérique : 14 parcours illustrés, exemples réels sourcés, simulations, jeux de décision, quiz privés et salles de quiz synchronisées.

## Démarrer en local

Prérequis : Node.js 24 et npm (versions vérifiées : Node 24.15.0, npm 11.12.1). Aucune base externe, aucun compte Docker et aucune clé secrète ne sont nécessaires.

```powershell
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3210
```

Ouvre <http://127.0.0.1:3210>. Sans variables Turso, les données restent dans le fichier SQLite existant `data\academy.sqlite`, ignoré par Git. Pour un parcours de production local :

```powershell
npm run build
$env:PORT = "3210"
npm run start
```

## Déployer sur Vercel

1. Dans [Turso](https://app.turso.tech/), crée une base **libSQL** pour la production, de préférence près de la région des fonctions Vercel. Copie son URL `libsql://…` et génère un **jeton de base** autorisant la lecture et l’écriture (y compris la création du schéma). Ne partage pas ce jeton et ne l’ajoute pas au dépôt.
2. Dans **Vercel → projet `gouvernance` → Settings → Environment Variables**, ajoute `TURSO_DATABASE_URL` et `TURSO_AUTH_TOKEN` pour **Production**. Si tu utilises **Preview**, configure une autre base et son propre jeton pour cet environnement. Ne mets pas de variables `NEXT_PUBLIC_` et n’utilise pas `ACADEMY_DATA_DIR` sur Vercel.
3. Relie le dépôt `moadms/gouvernance`, branche de production `main`, à la racine du dépôt. Choisis le preset **Next.js**, Node **24.x**, et laisse les commandes de build et le dossier de sortie du projet sans surcharge dans le tableau de bord. Publie la révision contenant `vercel.json` et `src/lib/database.ts`. À chaque build Vercel, `npm run db:setup -- --remote` initialise le schéma (sans effacer les lignes existantes) **avant** `npm run build`. Le build échoue si les variables sont absentes ou si la connexion ou la migration échoue.
4. Ouvre l’URL de production. Vérifie l’inscription d’un compte de test, la validation d’un quiz, puis la déconnexion/reconnexion : le résultat doit toujours être visible dans **Mon profil**. Pour une erreur `500` après un build **Ready**, ouvre **Logs** du projet, filtre **Production**, recharge la page et lis l’exception de la requête ; les *Build Logs* seuls ne montrent pas cette erreur. Après modification des variables, redéploie **la révision corrigée**.

**Le premier déploiement démarre avec une base vide.** Il ne copie ni les étudiants, ni leurs scores, ni le compte enseignant de ton ordinateur. Après le premier build réussi, pour créer l’enseignant sur la base de production, crée dans ce dossier un fichier privé `.env.turso` contenant les deux variables ci-dessus avec leurs vraies valeurs. Depuis PowerShell :

```powershell
node --env-file=.env.turso --import tsx scripts/create-teacher.ts --remote
```

Le script demande les identifiants du nouvel enseignant dans le terminal ; `--remote` interdit de créer le compte par erreur dans la base locale. Supprime ensuite le fichier `.env.turso` ou conserve-le dans un emplacement protégé. Ne téléverse jamais `data\academy.sqlite` ni un fichier `.env` sur GitHub.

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

Utilise **une base et un serveur séparés** pour ne pas interrompre une classe. Dans un premier terminal PowerShell à la racine du projet :

```powershell
$env:ACADEMY_DATA_DIR = Join-Path (Get-Location) "artifacts\office-validation-data"
$env:ACADEMY_DIST_DIR = ".next-validation"
npm run db:setup
npm run build
if ($LASTEXITCODE -eq 0) {
  npm run start -- --hostname 127.0.0.1 --port 3211
}
```

Dans un deuxième terminal, définis **le même dossier de données** :

```powershell
$env:BASE_URL = "http://127.0.0.1:3211"
$env:ACADEMY_DATA_DIR = Join-Path (Get-Location) "artifacts\office-validation-data"
npm run test:e2e
npm run benchmark:live
```

Si Chromium Playwright manque, installe-le avec `npx playwright install chromium`. Les parcours navigateur couvrent inscription/cours/quiz, enseignant et deux étudiants en direct, noms, import Excel, permissions, chronomètres et préservation des anciennes tentatives/salles. Les captures du back-office sont enregistrées dans `artifacts\back-office-desktop.png` et `artifacts\back-office-mobile.png`.

Pour cibler les nouveaux cours, utilise `npm run test:e2e -- e2e\illustrated-courses.spec.ts` avec le serveur et la base isolés ci-dessus. Ce parcours couvre les 14 cours, les SVG, la séparation réel/simulation, les schémas au clavier et sans JavaScript, les largeurs 375/768/1024/1440, le paysage et le texte agrandi dans les nouveaux blocs. Captures : `artifacts\cours-gouvernance-si-desktop.png`, `artifacts\cours-cloud-desktop.png`, `artifacts\cours-continuite-mobile.png`, `artifacts\cours-cas-reel.png` et `artifacts\cours-illustrations-galerie.png`.

Le benchmark live refuse le port principal 3210, les hôtes distants et les bases hors d’un sous-dossier de `artifacts`. Il crée un enseignant et **100 sessions étudiantes distinctes**, les fait rejoindre une salle, interroger son état toutes les 1,8 secondes, répondre à deux questions (unique/multiple), puis vérifie les 200 réponses, les bonus, le classement et l’état final des 100 clients. Il ne mesure pas 100 inscriptions simultanées ni 100 navigateurs graphiques. Les fixtures sont supprimées à la fin. Durée maximale : 90 secondes ; concurrence maximale : 100 requêtes. Rapport : `artifacts\live-benchmark.json`.

Deux passages locaux obtenus sur Node 24.15.0, serveur de production isolé : **2 113 requêtes en environ 34,2 secondes par passage, zéro erreur HTTP**, médianes **37,97 à 176,78 ms**, p95 **383,66 à 681,48 ms**, p99 **515,02 à 925,54 ms** ; **200 réponses et 100 classements clients vérifiés à chaque passage**. Le JSON conserve le dernier passage. Ces chiffres décrivent cette machine et varient avec sa charge ; ce n’est pas une garantie de capacité en production. Ne lance pas cet essai en même temps qu’un build ou d’autres tests de charge.

L’ancien `npm run benchmark` teste seulement le tableau de bord pendant 15 secondes avec 100 connexions sur un seul compte. Il cible 3210 par défaut et ne valide pas le fonctionnement d’une classe ; ne le lance pas pendant une partie réelle.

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

En mode fichier, utilise un hôte Node avec un disque persistant. Sur Vercel, les fonctions utilisent la même base libSQL distante en HTTPS pour les comptes, les sessions, les résultats et les salles. Aucune base n’est créée dans `/tmp`. Le transport des parties utilise un rafraîchissement HTTP, soit environ 56 actualisations par seconde pour 100 étudiants. La latence réseau et les quotas de requêtes/écritures de la base et des fonctions comptent : les chiffres locaux ne garantissent pas la capacité d’une classe en ligne.

`ACADEMY_DATA_DIR` permet de choisir le dossier SQLite et `ACADEMY_DIST_DIR` un build distinct (utiliser la même valeur pour `build` et `start`). N’écrase pas le build d’un serveur qui anime une partie. Pour une mise à jour pendant une salle active, garde ce serveur en fonctionnement et utilise un build séparé sur un autre port ; les migrations présentes sont additives et les salles historiques restent compatibles. Pour les nouvelles salles, enseignants et étudiants doivent tous utiliser l’URL de la nouvelle version.

Le build de livraison des **cours illustrés avec mode sombre** est `.next-appearance`. Il peut être relancé, sans le reconstruire, avec :

```powershell
$env:ACADEMY_DATA_DIR = Join-Path (Get-Location) "data"
$env:ACADEMY_DIST_DIR = ".next-appearance"
npm run start -- --hostname 127.0.0.1 --port 3214
```

Ouvre <http://127.0.0.1:3214> avec ton compte habituel. Le back-office reste disponible sur <http://127.0.0.1:3214/back-office>. Ce serveur utilise la même base `data\academy.sqlite`, sans recréer les comptes.

Les anciens builds `.next` (3210), `.next-office` (3212) et `.next-lessons` (3213) ne sont pas remplacés pendant une salle active. Utilise 3214 pour le mode sombre. `.next-validation` reste réservé aux essais.

Avant d’accueillir une classe en production, vérifie les sauvegardes/restaurations, la supervision, les quotas, la politique de conservation et la charge sur l’infrastructure choisie.
"# gouvernance" 
