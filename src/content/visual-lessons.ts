import type { ThemeSlug } from "./types";

export interface VisualLesson {
  title: string;
  imageAlt: string;
  caption: string;
  examples: { term: string; example: string }[];
  diagram: {
    title: string;
    steps: { title: string; actor: string; explanation: string }[];
    takeaway: string;
  };
  realCase: {
    title: string;
    context: string;
    facts: string;
    lesson: string;
    source: { label: string; url: string };
    caveat?: string;
  };
}

const cloudflareSource = {
  label: "Cloudflare · analyse de la panne du 2 juillet 2019",
  url: "https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/",
};

export const visualLessons: Record<ThemeSlug, VisualLesson> = {
  "gouvernance-si": {
    title: "Donner le cap. Agir. Vérifier.",
    imageAlt: "Un comité fixe le cap, une équipe réalise le service et un tableau de suivi renvoie les résultats au comité.",
    caption: "La gouvernance n’est pas un ordre donné une fois : les résultats permettent de revoir les décisions.",
    examples: [
      { term: "SI", example: "Une inscription universitaire relie des étudiants, des agents, des règles, des données et une application. Le SI est cet ensemble, pas seulement le logiciel." },
      { term: "Partie prenante", example: "L’étudiante veut une confirmation, la scolarité un dossier complet et la direction un budget maîtrisé. Leurs attentes doivent être discutées ensemble." },
      { term: "COBIT", example: "Un comité s’appuie sur ce cadre pour relier objectifs, responsabilités et suivi. COBIT structure la gouvernance ; ce n’est pas une norme ISO." },
    ],
    diagram: {
      title: "Qui décide, qui agit, qui vérifie ?",
      steps: [
        { title: "Écouter", actor: "Étudiants et métiers", explanation: "Repérer le vrai besoin : obtenir une confirmation d’inscription, pas simplement acheter un nouveau portail." },
        { title: "Arbitrer", actor: "Direction et comité", explanation: "Choisir les priorités, le budget et les risques acceptables. Nommer la personne responsable du résultat attendu." },
        { title: "Réaliser", actor: "Équipes opérationnelles", explanation: "Configurer, développer, accompagner les usagers et résoudre les incidents. C’est la gestion quotidienne." },
        { title: "Réévaluer", actor: "Comité et responsables", explanation: "Regarder les inscriptions réellement abouties et les difficultés. Ajuster les moyens ou le cap au lieu de compter uniquement les livraisons." },
      ],
      takeaway: "Gouverner = choisir et rendre compte. Gérer = mettre les décisions en œuvre. Les deux se parlent en continu.",
    },
    realCase: {
      title: "GOV.UK : des critères communs pour les services publics",
      context: "Pratique publique · Royaume-Uni",
      facts: "Le Service Standard britannique publie des attentes communes : comprendre les usagers, travailler en équipe multidisciplinaire, protéger les informations, mesurer la réussite et fournir un service fiable.",
      lesson: "Avant de choisir un outil, on peut définir ce qu’un bon service doit apporter et comment le vérifier. C’est un exemple concret de cadre commun pour orienter les décisions.",
      source: { label: "GOV.UK · Service Standard", url: "https://www.gov.uk/service-manual/service-standard" },
    },
  },
  "services-it": {
    title: "Derrière un écran, un service à rendre.",
    imageAlt: "Une étudiante signale un service bloqué, le support prend en charge un ticket, puis l’étudiante retrouve un service utilisable.",
    caption: "Le résultat utile n’est pas « ticket fermé », mais « l’usager peut de nouveau faire son travail ».",
    examples: [
      { term: "ITIL", example: "Le support organise la prise en charge, le rétablissement et l’amélioration du service. ITIL apporte des pratiques ; il n’est ni un logiciel ni une certification ISO de l’organisation." },
      { term: "Incident", example: "Le portail ne confirme plus les inscriptions. On cherche d’abord à rétablir le service ; l’analyse de la cause profonde pourra se poursuivre ensuite." },
      { term: "SLA", example: "Accord fictif : prendre en charge un incident critique en 30 minutes pendant les heures convenues. Attention : prise en charge ne signifie pas résolution en 30 minutes." },
    ],
    diagram: {
      title: "Du signalement à l’amélioration",
      steps: [
        { title: "Qualifier", actor: "Centre de services", explanation: "Noter le symptôme, le service touché et les usagers bloqués. Une demande d’accès n’est pas forcément un incident." },
        { title: "Prioriser", actor: "Responsable du service", explanation: "Évaluer impact et urgence, avec les engagements du SLA. Un blocage général avant une échéance passe avant un détail d’affichage." },
        { title: "Rétablir", actor: "Équipe de support", explanation: "Appliquer une correction ou un contournement sûr, informer les usagers et vérifier que le service fonctionne pour eux." },
        { title: "Apprendre", actor: "Service et métier", explanation: "Étudier les incidents récurrents, traiter leurs causes et améliorer le service. Fermer les tickets ne suffit pas." },
      ],
      takeaway: "ITIL propose des pratiques de service. ISO/IEC 20000-1 définit des exigences de système de management des services : ce ne sont pas deux noms du même objet.",
    },
    realCase: {
      title: "GitHub : rétablir un service sans sacrifier les données",
      context: "Incident des 21–22 octobre 2018",
      facts: "Après une coupure réseau et des difficultés de réplication, GitHub a subi une dégradation de service. Son analyse décrit la coordination de l’incident, la communication et un rétablissement privilégiant l’intégrité des données.",
      lesson: "Gérer un incident, c’est aussi décider de l’ordre des actions, communiquer et vérifier la qualité du retour à la normale, pas seulement redémarrer un serveur.",
      source: { label: "GitHub · analyse de l’incident d’octobre 2018", url: "https://blog.github.com/news-insights/company-news/oct21-post-incident-analysis/" },
    },
  },
  "securite-information": {
    title: "Protéger trois choses, pas seulement un mot de passe.",
    imageAlt: "Un dossier de notes est protégé par trois exigences : accès réservé, contenu exact et service disponible.",
    caption: "Confidentialité : qui peut lire ? Intégrité : les données sont-elles exactes ? Disponibilité : le service est-il accessible au bon moment ?",
    examples: [
      { term: "Risque", example: "Le vol d’un compte de scolarité pourrait permettre une modification de notes. Le risque combine ce qui pourrait arriver et ses conséquences." },
      { term: "Contrôle", example: "Limiter les droits, exiger un second facteur et revoir les accès sont des mesures. Il faut aussi vérifier qu’elles fonctionnent réellement." },
      { term: "Authentification", example: "Un mot de passe et un second facteur vérifient l’identité. L’autorisation décide ensuite si cette personne peut consulter ou modifier une note." },
    ],
    diagram: {
      title: "Du besoin de protection à la réaction",
      steps: [
        { title: "Identifier", actor: "Responsable métier", explanation: "Lister les informations et services importants. Évaluer les conséquences d’une fuite, d’une modification ou d’une interruption." },
        { title: "Protéger", actor: "Sécurité et exploitation", explanation: "Prévoir les droits adaptés, les mises à jour et les sauvegardes. Les mesures dépendent du risque, pas seulement de la technologie disponible." },
        { title: "Vérifier", actor: "Responsables de contrôle", explanation: "Contrôler les accès, les correctifs et les alertes. Une règle écrite ne prouve pas qu’elle est appliquée." },
        { title: "Réagir", actor: "Équipe de réponse", explanation: "Contenir l’incident, rétablir un état fiable et informer les personnes concernées selon le contexte et les obligations applicables." },
      ],
      takeaway: "Un service en ligne peut rester accessible tout en divulguant des données : disponibilité ne veut pas dire sécurité complète.",
    },
    realCase: {
      title: "WannaCry et le NHS : un correctif doit être appliqué",
      context: "Cyberattaque de mai 2017 · santé britannique",
      facts: "Le National Audit Office a documenté des perturbations de soins lors de WannaCry. Des alertes sur les correctifs avaient été diffusées, mais leur application n’était pas suffisamment vérifiée ; des plans de réponse n’avaient pas été testés localement.",
      lesson: "Le contrôle consiste à vérifier une protection sur le terrain, pas seulement à envoyer une consigne. La disponibilité d’un SI peut avoir des conséquences concrètes sur un service essentiel.",
      source: { label: "National Audit Office · enquête WannaCry et NHS", url: "https://www.nao.org.uk/reports/investigation-wannacry-cyber-attack-and-the-nhs/" },
      caveat: "Cet exemple porte sur les perturbations documentées ; il ne permet pas d’affirmer qu’il y a eu un vol de dossiers médicaux.",
    },
  },
  "vie-privee": {
    title: "Collecter moins, pour une raison claire.",
    imageAlt: "Un formulaire contenant trop de champs traverse un filtre de finalité ; seuls les champs nécessaires sont conservés avec une durée définie.",
    caption: "Chaque champ doit avoir une raison d’être. Protéger un fichier ne justifie pas de collecter des informations inutiles.",
    examples: [
      { term: "Donnée personnelle", example: "Un matricule sans nom reste une donnée personnelle si l’université peut le relier à une étudiante. Enlever le nom ne rend pas automatiquement anonyme." },
      { term: "Finalité", example: "Recueillir une adresse e-mail pour signaler un changement d’horaire ne signifie pas qu’on peut automatiquement l’utiliser pour une autre activité." },
      { term: "Minimisation", example: "Pour s’inscrire à un atelier, demander la profession des parents n’est pas nécessaire. On retire ce champ au lieu de simplement le rendre facultatif." },
    ],
    diagram: {
      title: "Les quatre questions avant de collecter",
      steps: [
        { title: "Pourquoi ?", actor: "Responsable du traitement", explanation: "Décrire le but précis et vérifier le fondement applicable. « Cela pourrait servir » n’est pas une finalité suffisamment claire." },
        { title: "Quoi ?", actor: "Métier et conception", explanation: "Justifier chaque donnée demandée et écarter celles qui ne sont pas nécessaires. Prévoir une information compréhensible pour les personnes." },
        { title: "Qui et combien ?", actor: "Responsables des accès", explanation: "Définir qui peut consulter les données et pendant combien de temps elles sont conservées. Un accès interne reste un accès à encadrer." },
        { title: "Et après ?", actor: "Équipe en charge des droits", explanation: "Permettre l’exercice des droits applicables et organiser la suppression ou l’archivage justifié. La protection continue après le formulaire." },
      ],
      takeaway: "Sécurité = protéger les données. Vie privée = aussi décider si leur collecte et leur usage sont justifiés.",
    },
    realCase: {
      title: "Hébergement touristique : des données conservées sans assez de limites",
      context: "Sanction CNIL du 26 mars 2026 · France",
      facts: "Le tableau public de la CNIL rapporte une sanction contre une entreprise d’hébergement touristique pour des manquements à la minimisation, aux durées de conservation et à l’encadrement de la relation avec un sous-traitant. Ce tableau ne nomme pas l’entreprise.",
      lesson: "La vie privée ne se limite pas à empêcher une fuite : il faut aussi réduire ce qu’on collecte, fixer une durée et clarifier les responsabilités des prestataires.",
      source: { label: "CNIL · tableau public des sanctions de 2026", url: "https://www.cnil.fr/en/investigation-powers-cnil/sanctions-issued-cnil" },
      caveat: "Exemple français relevant du RGPD. Au Maroc, il faut examiner le cadre applicable, notamment la loi 09-08 et les indications de la CNDP ; ce cas ne se transpose pas automatiquement.",
    },
  },
  risques: {
    title: "Réduire un risque n’est pas le faire disparaître.",
    imageAlt: "Un risque est placé sur une matrice impact et probabilité ; une mesure de protection déplace le risque vers une zone moins exposée, mais il reste présent.",
    caption: "La carte est qualitative : elle aide à discuter les priorités. Ce n’est ni une probabilité calculée ni la preuve d’un risque nul.",
    examples: [
      { term: "Appétit pour le risque", example: "Une université accepte une brève maintenance nocturne, mais veut éviter une interruption au dépôt des examens. Elle exprime ainsi ce qu’elle est prête à tolérer." },
      { term: "Risque résiduel", example: "Une sauvegarde testée limite la perte de données. Une coupure réseau peut pourtant empêcher de reprendre le service : une partie du risque reste présente." },
      { term: "Propriétaire du risque", example: "Le responsable de la scolarité porte le risque de blocage des inscriptions. L’équipe technique réalise les mesures, mais ne décide pas seule de l’impact acceptable." },
    ],
    diagram: {
      title: "Faire du risque une décision explicite",
      steps: [
        { title: "Décrire", actor: "Métier et équipes", explanation: "Formuler un scénario : une panne de la connexion bloque les inscriptions le dernier jour. Préciser les personnes et objectifs touchés." },
        { title: "Évaluer", actor: "Propriétaire du risque", explanation: "Comparer impact et vraisemblance avec des critères communs. Documenter les incertitudes au lieu d’inventer un score exact." },
        { title: "Traiter", actor: "Décideur et responsables", explanation: "Réduire, éviter, partager ou accepter le risque selon le contexte. Prévoir les moyens, la personne responsable et l’échéance." },
        { title: "Revoir", actor: "Propriétaire et comité", explanation: "Vérifier le risque restant après les mesures. Une nouvelle dépendance ou une évolution du service peut changer l’évaluation." },
      ],
      takeaway: "Une mesure réduit un scénario précis. La décision d’accepter le risque restant doit avoir un responsable.",
    },
    realCase: {
      title: "Cloudflare : les outils de secours avaient aussi des dépendances",
      context: "Panne du 2 juillet 2019",
      facts: "Lors de la panne liée à une règle de filtrage, Cloudflare décrit des difficultés d’accès à certains outils internes dépendant de ses propres services. Ces dépendances ont compliqué l’intervention.",
      lesson: "Dans un registre de risques, il faut examiner les moyens de rétablissement eux-mêmes : comment intervenir si l’outil d’intervention dépend du service en panne ?",
      source: cloudflareSource,
    },
  },
  continuite: {
    title: "Deux horloges pour préparer la reprise.",
    imageAlt: "Une frise montre la dernière sauvegarde à 9 h 45, une panne à 10 h et un objectif de reprise à 12 h : RPO de 15 minutes et RTO de 2 heures.",
    caption: "Exemple fictif : RPO = perte de données maximale visée de 15 minutes ; RTO = délai de reprise visé de 2 heures. Ce sont des objectifs, pas des résultats garantis.",
    examples: [
      { term: "PCA", example: "Si le portail s’arrête, un guichet de secours applique une procédure définie pour poursuivre les inscriptions prioritaires. Le PCA organise la continuité de l’activité." },
      { term: "RTO", example: "Cible fictive : rétablir l’inscription au plus tard 2 heures après l’interruption. Il faut un exercice pour vérifier que les équipes et les outils peuvent tenir ce délai." },
      { term: "RPO", example: "Cible fictive : perdre au maximum les 15 dernières minutes de données. Il faut des copies exploitables assez récentes ; une sauvegarde ancienne ne suffit pas." },
    ],
    diagram: {
      title: "Préparer, déclencher, reprendre, apprendre",
      steps: [
        { title: "Prioriser", actor: "Responsables métier", explanation: "Identifier ce qui doit continuer, le délai acceptable et la perte de données tolérable. Les objectifs viennent du besoin métier." },
        { title: "Préparer", actor: "Métier et exploitation", explanation: "Prévoir contacts, modes dégradés, sauvegardes et procédures de restauration. Tester les dépendances et les accès nécessaires." },
        { title: "Reprendre", actor: "Cellule de crise", explanation: "Activer la procédure, rétablir les services par priorité et contrôler les données restaurées avant le retour à la normale." },
        { title: "Mesurer", actor: "Responsables de continuité", explanation: "Comparer délai réel et données récupérées aux cibles RTO/RPO. Corriger les écarts révélés par l’exercice ou l’incident." },
      ],
      takeaway: "RTO regarde le temps d’arrêt ; RPO regarde l’ancienneté des données récupérables. Une sauvegarde ne remplace pas un plan testé.",
    },
    realCase: {
      title: "GitLab : avoir prévu des sauvegardes ne suffisait pas",
      context: "Incident de base de données du 31 janvier 2017",
      facts: "Le bilan de GitLab décrit une suppression accidentelle de données et une restauration difficile : des sauvegardes attendues n’étaient pas disponibles et des alertes n’avaient pas atteint les équipes. La reprise a utilisé une copie plus ancienne, avec une perte de certaines modifications.",
      lesson: "Il faut tester la restauration, la fraîcheur des copies et l’arrivée des alertes. Une ligne « sauvegarde activée » ne démontre pas qu’un RPO ou un RTO sera tenu.",
      source: { label: "GitLab · bilan final de l’incident de janvier 2017", url: "https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" },
      caveat: "Les dépôts Git et les wikis n’étaient pas les données perdues dans cet incident. Les horaires de notre dessin sont fictifs et ne décrivent pas l’incident GitLab.",
    },
  },
  "qualite-performance": {
    title: "Mesurer la réussite, pas seulement l’activité.",
    imageAlt: "Un tableau distingue les tentatives, les démarches abouties et l’avis de l’usager, avec un indicateur de réussite et une cible à comparer.",
    caption: "Un serveur allumé ne prouve pas que les étudiants arrivent à s’inscrire. Une mesure doit rester reliée à leur objectif.",
    examples: [
      { term: "KPI", example: "Exemple fictif : 90 inscriptions abouties pour 100 tentatives donnent 90 % de réussite. Compter seulement 100 visites ne mesure pas la même chose." },
      { term: "SLA", example: "Un accord définit sur quelle fonction et sur quelle période la disponibilité est évaluée. Le KPI mesure ce qui s’est passé ; le SLA fixe l’engagement convenu." },
      { term: "Satisfaction", example: "Une étudiante finit son inscription mais doit appeler trois fois le support. Le succès technique ne suffit pas à décrire la qualité de son expérience." },
    ],
    diagram: {
      title: "Une mesure utile mène à une action",
      steps: [
        { title: "Définir", actor: "Métier et usagers", explanation: "Choisir le résultat attendu : terminer une démarche sans aide, dans un délai convenu. Éviter les indicateurs sans décision associée." },
        { title: "Mesurer", actor: "Responsable des données", explanation: "Définir le numérateur, le dénominateur, la période et la source. Compter de la même façon d’un mois à l’autre." },
        { title: "Comparer", actor: "Responsable du service", explanation: "Comparer aux engagements et aux retours des usagers. Une moyenne peut masquer un groupe qui rencontre beaucoup d’échecs." },
        { title: "Améliorer", actor: "Équipe du service", explanation: "Choisir une action, puis remesurer. L’indicateur sert à apprendre, pas à décorer un tableau de bord." },
      ],
      takeaway: "KPI = mesure observée. Objectif = résultat visé. SLA = engagement convenu. Satisfaction = perception de l’expérience.",
    },
    realCase: {
      title: "Google SRE : compter les requêtes qui réussissent",
      context: "Pratique de fiabilité décrite dans le livre SRE",
      facts: "Le chapitre Embracing Risk explique pourquoi, pour certains services distribués, Google évalue la disponibilité par la proportion de requêtes réussies plutôt que par le seul temps de fonctionnement d’une machine.",
      lesson: "Choisir une mesure proche du service rendu aide à arbitrer la fiabilité, le coût et les évolutions. Une machine en bonne santé n’est pas automatiquement un parcours utilisateur réussi.",
      source: { label: "Google SRE · Embracing Risk", url: "https://sre.google/sre-book/embracing-risk/" },
    },
  },
  "cycle-de-vie-logiciel": {
    title: "Le logiciel continue de vivre après sa livraison.",
    imageAlt: "Une boucle relie un besoin métier, du code testé, une mise en service progressive puis la maintenance et le retrait du logiciel.",
    caption: "Tester et observer créent un retour vers la conception. Livrer n’est pas la dernière étape du cycle de vie.",
    examples: [
      { term: "SDLC", example: "Pour un portail, on précise le besoin, conçoit, développe, teste, déploie, maintient puis prépare le retrait. Le cycle couvre tout cela, pas seulement le code." },
      { term: "Dette technique", example: "Une validation recopiée dans plusieurs écrans accélère une première livraison, mais rend les corrections futures plus coûteuses. Ce compromis doit être suivi." },
      { term: "Déploiement", example: "La nouvelle version est d’abord ouverte à un petit groupe, surveillée, puis élargie. Un retour à la version précédente est préparé si un problème apparaît." },
    ],
    diagram: {
      title: "Du besoin au retrait maîtrisé",
      steps: [
        { title: "Cadrer", actor: "Métier et produit", explanation: "Décrire le besoin, les critères d’acceptation, les données utilisées et les contraintes. Une fonctionnalité utile doit aussi être exploitable." },
        { title: "Construire et tester", actor: "Développement et qualité", explanation: "Tester la compréhension du besoin, la sécurité et les performances. Un résultat correct sur un petit exemple ne prouve pas que le code tient à l’échelle." },
        { title: "Mettre en service", actor: "Exploitation et produit", explanation: "Limiter l’exposition initiale, surveiller et savoir revenir en arrière. La mise en production est une décision, pas un simple transfert de fichiers." },
        { title: "Maintenir et retirer", actor: "Responsable du logiciel", explanation: "Corriger, apprendre des usages et gérer la dette. Préparer la migration des données et la fermeture des accès lors du retrait." },
      ],
      takeaway: "Un test fonctionnel, un test de charge et un déploiement progressif répondent à des questions différentes.",
    },
    realCase: {
      title: "Cloudflare : une règle correcte peut coûter trop cher à exécuter",
      context: "Panne du 2 juillet 2019",
      facts: "Cloudflare a publié l’analyse d’une panne déclenchée par une nouvelle règle de son pare-feu applicatif. Une expression régulière a consommé excessivement le processeur et perturbé le service à grande échelle.",
      lesson: "Avant d’étendre un changement, il faut vérifier son coût d’exécution et limiter son rayon d’impact. « Le résultat est juste » ne signifie pas « ce changement peut être déployé partout sans risque ».",
      source: cloudflareSource,
    },
  },
  "donnees-dama": {
    title: "Une donnée utile a un sens, une qualité et un responsable.",
    imageAlt: "Des fiches incohérentes passent par des règles de qualité puis deviennent un catalogue avec une définition, une source et une personne responsable.",
    caption: "Une base peut accepter des données techniquement valides mais incohérentes pour le métier. Il faut des règles et des responsabilités.",
    examples: [
      { term: "DAMA-DMBOK", example: "Le guide aide une université à organiser qualité, métadonnées et gouvernance de ses données. Il n’est ni une loi ni une liste d’obligations identiques pour tous." },
      { term: "Métadonnée", example: "Pour « nombre d’inscrits », on précise : dossiers validés, date d’extraction, système source et règle de calcul. Ce sont des informations sur la donnée." },
      { term: "Data steward", example: "Une référente de scolarité tient les définitions à jour et coordonne les corrections de doublons avec les équipes. Elle aide à appliquer les règles au quotidien." },
    ],
    diagram: {
      title: "Du fichier à une information utilisable",
      steps: [
        { title: "Définir", actor: "Métier et propriétaire", explanation: "Se mettre d’accord sur « inscrit », « préinscrit » et « dossier validé ». Un même mot ne doit pas cacher des calculs différents." },
        { title: "Décrire", actor: "Data steward", explanation: "Documenter la source, les champs, les règles et les personnes à contacter. Les métadonnées permettent de comprendre et de réutiliser." },
        { title: "Contrôler", actor: "Équipes de données", explanation: "Vérifier les doublons, les valeurs manquantes et les volumes attendus. Une importation réussie peut malgré tout être incomplète." },
        { title: "Corriger à la source", actor: "Propriétaire et producteurs", explanation: "Traiter la cause de l’erreur, puis vérifier les usages en aval. Retoucher uniquement le graphique laisse le problème dans le SI." },
      ],
      takeaway: "La qualité des données est une responsabilité partagée, pas seulement un travail de nettoyage informatique.",
    },
    realCase: {
      title: "Public Health England : un chargement incomplet change les chiffres",
      context: "Publication du 4 octobre 2020",
      facts: "Public Health England a annoncé qu’un problème de chargement avait temporairement exclu des cas de COVID-19 des chiffres quotidiens. Des fichiers avaient dépassé une limite de taille ; les personnes testées avaient néanmoins reçu leurs résultats.",
      lesson: "Il faut contrôler le nombre d’éléments attendus et reçus à chaque étape. Un tableau de bord peut être faux même si les systèmes en amont ont bien produit les données.",
      source: { label: "GOV.UK · communiqué de Public Health England", url: "https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases" },
      caveat: "Cette source décrit une limite de taille des fichiers ; nous ne lui attribuons pas une explication technique plus précise qu’elle ne fournit.",
    },
  },
  "management-de-projet": {
    title: "Livrer quelque chose n’est pas réussir le projet.",
    imageAlt: "Un parcours de projet traverse trois jalons de validation jusqu’à un objectif métier, avec un périmètre et des ressources encadrés.",
    caption: "À chaque jalon, on vérifie une preuve et on décide de la suite. Une date atteinte ne constitue pas, à elle seule, une validation.",
    examples: [
      { term: "Sponsor", example: "La directrice porte le bénéfice attendu d’un nouveau portail et arbitre les priorités. Elle ne remplace pas l’équipe qui organise le travail quotidien." },
      { term: "Jalon", example: "Avant l’ouverture des inscriptions, une revue décide si les critères d’acceptation sont remplis. Le jalon peut conduire à poursuivre, corriger ou différer." },
      { term: "Périmètre", example: "Le projet inclut l’inscription et le paiement, mais pas la gestion des stages. Ajouter les stages demande d’examiner l’effet sur délai, coût et bénéfices." },
    ],
    diagram: {
      title: "Des engagements vérifiables entre équipes",
      steps: [
        { title: "Justifier", actor: "Sponsor et métier", explanation: "Décrire le bénéfice attendu, les usagers concernés et les contraintes. La raison du projet doit rester compréhensible." },
        { title: "Délimiter", actor: "Équipe projet", explanation: "Fixer ce qui est inclus, les livrables et les interfaces. Préciser formats, unités et critères de validation entre équipes." },
        { title: "Valider les jalons", actor: "Décideurs et utilisateurs", explanation: "Examiner des résultats observables, pas seulement un pourcentage d’avancement annoncé. Décider si la suite peut être engagée." },
        { title: "Vérifier les bénéfices", actor: "Sponsor et responsable métier", explanation: "Après la livraison, vérifier que le changement apporte le résultat attendu. Prévoir qui reprend l’exploitation." },
      ],
      takeaway: "Un projet réussi combine un résultat utile, des interfaces comprises et des décisions prises au bon moment.",
    },
    realCase: {
      title: "Mars Climate Orbiter : deux unités, une interface mal maîtrisée",
      context: "Mission perdue le 23 septembre 1999",
      facts: "La NASA explique la perte de Mars Climate Orbiter par une erreur de navigation liée à l’utilisation d’unités anglaises et métriques entre les logiciels concernés.",
      lesson: "Même avec des équipes expertes, les hypothèses d’interface doivent être explicites et testées. Un critère d’acceptation doit vérifier le sens des données, pas seulement leur présence.",
      source: { label: "NASA · Mars Climate Orbiter", url: "https://science.nasa.gov/mission/mars-climate-orbiter/" },
    },
  },
  cloud: {
    title: "Externaliser l’infrastructure, pas la responsabilité.",
    imageAlt: "Trois piles IaaS, PaaS et SaaS montrent que le fournisseur prend en charge davantage de couches, tandis que le client garde les décisions sur les données et les accès.",
    caption: "Vue simplifiée : or = décisions du client, bleu = couches opérées par le fournisseur. La répartition exacte dépend du service et du contrat.",
    examples: [
      { term: "SaaS", example: "L’université utilise une messagerie prête à l’emploi. Le fournisseur exploite l’application ; l’université doit encore gérer ses comptes, ses droits et ses usages." },
      { term: "Responsabilité partagée", example: "Avec une machine virtuelle, le client peut devoir mettre à jour le système invité. Avec un service plus géré, cette tâche change de main, mais pas toutes les responsabilités." },
      { term: "Réversibilité", example: "Avant de choisir une plateforme, l’équipe teste l’export des données, leur format et leur réutilisation ailleurs. Un bouton « exporter » ne prouve pas une migration complète." },
    ],
    diagram: {
      title: "Quatre vérifications avant de confier un service",
      steps: [
        { title: "Choisir le modèle", actor: "Métier et architecture", explanation: "Comparer IaaS, PaaS et SaaS selon le besoin et les compétences. Plus de couches gérées ne signifie pas plus de liberté sur chaque couche." },
        { title: "Répartir les tâches", actor: "Client et fournisseur", explanation: "Écrire qui gère les accès, les mises à jour, les sauvegardes et les incidents. Vérifier les limites du service acheté." },
        { title: "Piloter l’usage", actor: "Responsables cloud", explanation: "Suivre coûts, ressources, droits et qualité du service. Chaque ressource doit avoir un propriétaire, même si elle est créée en quelques secondes." },
        { title: "Préparer la sortie", actor: "Métier et exploitation", explanation: "Tester la récupération des données, les dépendances et le délai d’une migration. La sortie se prépare avant la situation d’urgence." },
      ],
      takeaway: "IaaS fournit surtout l’infrastructure ; PaaS ajoute une plateforme gérée ; SaaS fournit une application. Aucun ne supprime les décisions du client.",
    },
    realCase: {
      title: "AWS : les tâches changent selon le service choisi",
      context: "Modèle public de responsabilité partagée",
      facts: "AWS indique que, pour EC2, le client gère notamment le système invité, les applications et la configuration du pare-feu. Pour des services plus abstraits comme S3, AWS gère davantage de couches ; le client garde notamment la gestion de ses données et des permissions.",
      lesson: "« C’est dans le cloud » ne répond pas à la question « qui s’en charge ? ». Il faut lire le modèle du service précis et vérifier la configuration réelle.",
      source: { label: "AWS · modèle de responsabilité partagée", url: "https://aws.amazon.com/compliance/shared-responsibility-model/" },
      caveat: "Il s’agit d’un exemple de fournisseur, pas d’une recommandation commerciale ni d’une répartition universelle applicable à tous les contrats.",
    },
  },
  "intelligence-artificielle": {
    title: "Une proposition de l’IA n’est pas une décision incontestable.",
    imageAlt: "Des données alimentent un modèle qui propose un résultat ; une personne examine le résultat avant la décision et renvoie les erreurs pour correction.",
    caption: "La supervision humaine doit pouvoir changer le résultat. Cliquer automatiquement sur « valider » n’est pas un contrôle utile.",
    examples: [
      { term: "Biais", example: "Un outil de tri peut moins bien lire les dossiers scannés que les formulaires numériques. Certains candidats risquent alors d’être défavorisés par leur format de dossier." },
      { term: "Dérive", example: "Un modèle entraîné sur d’anciens formulaires rencontre un nouveau format. Ses résultats peuvent se dégrader même si son code n’a pas changé." },
      { term: "Supervision humaine", example: "Une agente examine les éléments du dossier, peut contredire la recommandation et dispose d’une procédure de recours. Elle ne valide pas simplement toutes les propositions." },
    ],
    diagram: {
      title: "Encadrer l’IA avant et après sa mise en service",
      steps: [
        { title: "Délimiter l’usage", actor: "Métier et responsables", explanation: "Définir ce que le système peut proposer et ce qu’il ne doit pas décider seul. Examiner les conséquences d’une erreur." },
        { title: "Évaluer", actor: "Équipe d’évaluation", explanation: "Tester sur des situations représentatives et comparer les types d’erreurs. Une bonne moyenne peut masquer des écarts importants." },
        { title: "Superviser", actor: "Personnes compétentes", explanation: "Donner les moyens de comprendre, de contester et de corriger le résultat. Prévoir l’escalade quand le système ne sait pas répondre." },
        { title: "Surveiller et revoir", actor: "Responsable du système", explanation: "Suivre les usages et la dérive, réévaluer après un changement et suspendre un usage si ses risques ne sont plus maîtrisés." },
      ],
      takeaway: "La qualité dépend des données, de la tâche et du contexte. Un score global ne remplace pas l’évaluation de l’usage réel.",
    },
    realCase: {
      title: "NIST : les erreurs de reconnaissance faciale ne sont pas uniformes",
      context: "Étude publiée en décembre 2019",
      facts: "Le NIST a étudié les performances de nombreux algorithmes de reconnaissance faciale. Les résultats montrent des différences d’erreurs selon les algorithmes, les tâches et les groupes démographiques étudiés.",
      lesson: "Il faut examiner les faux positifs et les faux négatifs dans le contexte d’usage, plutôt que retenir un seul taux de réussite. Les conséquences d’une erreur dépendent de la décision prise ensuite.",
      source: { label: "NIST · étude des différences démographiques", url: "https://www.nist.gov/news-events/news/2019/12/nist-study-evaluates-effects-race-age-sex-face-recognition-software" },
      caveat: "Cette étude ne permet pas de conclure que tous les modèles ont les mêmes défauts, ni d’attribuer une cause unique aux écarts observés.",
    },
  },
  "maroc-digital-2030": {
    title: "Une démarche numérique doit rester une démarche accessible.",
    imageAlt: "Un usager rejoint un même service public par téléphone, portail ou accompagnement ; des administrations échangent les informations nécessaires pour fournir une réponse.",
    caption: "La transformation concerne le parcours, les échanges et l’accompagnement. Mettre un formulaire sur Internet n’est qu’une partie du travail.",
    examples: [
      { term: "Transformation numérique", example: "Au lieu de reproduire une file d’attente sur un site, l’administration simplifie les pièces demandées et permet de suivre le dossier jusqu’à la réponse." },
      { term: "Interopérabilité", example: "Deux services échangent un statut de dossier avec une définition commune. Relier deux logiciels ne suffit pas si « dossier validé » n’a pas le même sens." },
      { term: "Inclusion numérique", example: "Une personne peu à l’aise avec le portail peut être accompagnée et recevoir une information compréhensible. Le service ne doit pas supposer que chacun dispose du même équipement." },
    ],
    diagram: {
      title: "De l’ambition nationale au service rendu",
      steps: [
        { title: "Partir du besoin", actor: "Citoyens et administration", explanation: "Observer une démarche complète et ses obstacles. Choisir un résultat utile pour les personnes plutôt qu’un nombre d’écrans à créer." },
        { title: "Organiser les échanges", actor: "Administrations concernées", explanation: "Définir responsabilités, sens des données et échanges autorisés. Prévoir sécurité et protection des informations personnelles." },
        { title: "Accompagner", actor: "Équipes de service public", explanation: "Prévoir l’aide, l’accessibilité et les canaux adaptés. L’inclusion fait partie de la conception du service." },
        { title: "Évaluer l’effet", actor: "Responsables du programme", explanation: "Suivre les démarches abouties et les difficultés rencontrées. Rendre compte du service réellement accessible, pas seulement du portail livré." },
      ],
      takeaway: "Une stratégie donne une direction. La gouvernance transforme cette direction en responsabilités, priorités et résultats à vérifier.",
    },
    realCase: {
      title: "Chikaya : déposer et suivre une réclamation",
      context: "Service public numérique · Maroc",
      facts: "Le portail national Chikaya permet de déposer et suivre des réclamations ainsi que de transmettre des observations ou suggestions. Le site présente aussi un centre d’appel comme canal d’accompagnement.",
      lesson: "On peut analyser un service concret par le parcours de l’usager : déposer, suivre, comprendre la réponse et trouver de l’aide. La qualité ne se limite pas à la présence d’un site.",
      source: { label: "Portail national Chikaya · présentation et services", url: "https://www.chikaya.ma/index.php?lang=fr" },
      caveat: "Chikaya sert ici d’exemple de service public numérique. Nous ne le présentons pas comme une réalisation nouvelle ou un résultat chiffré de Maroc Digital 2030.",
    },
  },
  "architecture-entreprise": {
    title: "Relier le métier, les données et les outils.",
    imageAlt: "Quatre couches reliées représentent l’activité métier, les données, les applications et l’infrastructure, avec un chemin de l’existant vers une cible.",
    caption: "L’architecture rend visibles les dépendances. Changer une application peut toucher les données, les autres services et les personnes qui les utilisent.",
    examples: [
      { term: "TOGAF", example: "Une équipe s’appuie sur ce cadre et sa méthode pour décrire l’existant, concevoir une cible et organiser les étapes de transformation. Ce n’est pas un logiciel de dessin." },
      { term: "ArchiMate", example: "Un schéma distingue un processus d’inscription, l’application qui le soutient et les données utilisées. ArchiMate est un langage de modélisation, distinct de la méthode TOGAF." },
      { term: "Architecture cible", example: "L’université vise un dossier étudiant partagé plutôt que des copies indépendantes. La cible décrit cette organisation souhaitée ; une trajectoire indique comment l’atteindre." },
    ],
    diagram: {
      title: "Comprendre avant de transformer",
      steps: [
        { title: "Cartographier", actor: "Métiers et architectes", explanation: "Décrire activités, données, applications et infrastructure existantes. Montrer les flux et les responsabilités, pas seulement les serveurs." },
        { title: "Concevoir la cible", actor: "Responsables et architectes", explanation: "Relier les choix d’architecture aux objectifs. Définir ce qui doit être commun et ce qui peut rester spécifique." },
        { title: "Préparer la trajectoire", actor: "Programmes et projets", explanation: "Choisir les étapes de migration, les dépendances et les transitions. Tout remplacer en une fois n’est pas toujours nécessaire ni souhaitable." },
        { title: "Vérifier la cohérence", actor: "Gouvernance d’architecture", explanation: "Examiner les nouveaux projets et les exceptions. Mettre à jour la carte quand le SI évolue, sinon elle perd son utilité." },
      ],
      takeaway: "TOGAF aide à organiser la démarche ; ArchiMate aide à représenter des éléments et leurs relations. Un dessin seul ne gouverne pas la transformation.",
    },
    realCase: {
      title: "X-Road : échanger sans tout mettre dans une seule base",
      context: "Architecture publique d’une couche d’échange de données",
      facts: "La documentation X-Road distingue les systèmes des organisations membres, leurs serveurs de sécurité et des services centraux de configuration. Les échanges passent par les serveurs de sécurité, avec des responsabilités réparties entre opérateur et membres.",
      lesson: "Une architecture peut coordonner des systèmes distincts. Un registre central de configuration n’est pas la même chose qu’une base unique contenant toutes les données métier.",
      source: { label: "X-Road · description de l’architecture", url: "https://x-road.global/architecture" },
    },
  },
};
