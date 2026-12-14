import { legacyQuestions } from "./legacy-questions";
import { themes } from "./themes";
import type { Question, ThemeSlug } from "./types";

type Revision = Pick<Question, "prompt" | "options" | "correct" | "explanation"> & Partial<Pick<Question, "kind" | "type">>;

const revisions: Record<string, Revision> = {
  "si-q1": {
    prompt: "La direction veut choisir un outil commun. Quelle décision relève d'abord de la gouvernance ?",
    options: [
      { id: "a", text: "Définir la valeur attendue et les responsabilités de décision" },
      { id: "b", text: "Configurer les comptes et les écrans du nouvel outil commun" },
      { id: "c", text: "Installer les serveurs et surveiller leur état chaque jour" },
      { id: "d", text: "Former les utilisateurs à remplir le nouveau formulaire" },
    ], correct: ["a"], explanation: "La gouvernance fixe la direction, la valeur attendue et les responsabilités. La configuration, l'exploitation et la formation mettent ces décisions en œuvre.",
  },
  "si-q2": {
    kind: "vocabulaire", type: "single", prompt: "Quelle description correspond au cadre COBIT ?",
    options: [
      { id: "a", text: "Un cadre pour gouverner et gérer l'information et la technologie" },
      { id: "b", text: "Une norme ISO pour certifier les systèmes de sécurité de l'information" },
      { id: "c", text: "Un langage pour représenter les échanges entre bases de données" },
      { id: "d", text: "Un contrat pour externaliser la maintenance des services numériques" },
    ], correct: ["a"], explanation: "COBIT est un cadre de référence d'ISACA pour la gouvernance et la gestion de l'information et de la technologie. Ce n'est ni une norme ISO, ni un logiciel, ni un contrat.",
  },
  "service-q1": {
    prompt: "Le portail de cours tombe en panne le jour d'un examen. Quelle première action est la plus utile ?",
    options: [
      { id: "a", text: "Qualifier l'impact, déclarer l'incident et informer les usagers" },
      { id: "b", text: "Attendre les appels individuels sans organiser de réponse commune" },
      { id: "c", text: "Renégocier le contrat avant de lancer la remise en service" },
      { id: "d", text: "Clôturer le suivi dès le premier signalement de la panne" },
    ], correct: ["a"], explanation: "Qualifier l'impact permet de prioriser le rétablissement. Déclarer l'incident et communiquer organise la réponse sans attendre tous les signalements.",
  },
  "service-q2": {
    prompt: "Que désigne principalement ITIL dans la gestion IT ?",
    options: [
      { id: "a", text: "Un référentiel de pratiques pour gérer les services IT" },
      { id: "b", text: "Une norme ISO de certification du management de la qualité" },
      { id: "c", text: "Un langage de modélisation des bases de données métier" },
      { id: "d", text: "Un contrat de maintenance imposé à tous les fournisseurs" },
    ], correct: ["a"], explanation: "ITIL propose des pratiques de gestion des services IT. Il ne constitue pas une norme ISO de certification d'une organisation ; les certifications ITIL portent notamment sur les compétences des personnes.",
  },
  "securite-q1": {
    prompt: "Une personne quitte une équipe. Quelles actions protègent les informations ? (Plusieurs réponses)",
    options: [
      { id: "a", text: "Révoquer les accès devenus inutiles après son départ" },
      { id: "b", text: "Vérifier les journaux d'accès pertinents pour son départ" },
      { id: "c", text: "Partager son ancien compte pour faciliter les remplacements" },
      { id: "d", text: "Prévoir une revue des droits dans la procédure de départ" },
    ], correct: ["a", "b", "d"], explanation: "Révoquer les accès, examiner les traces pertinentes et prévoir une revue réduisent l'exposition. Partager l'ancien compte empêche d'attribuer les actions à leurs véritables auteurs.",
  },
  "securite-q2": {
    kind: "vocabulaire", type: "multiple", prompt: "Quelles affirmations distinguent ISO/IEC 27001, COBIT et ITIL ? (Plusieurs réponses)",
    options: [
      { id: "a", text: "ISO/IEC 27001 fixe des exigences pour un management de la sécurité" },
      { id: "b", text: "COBIT fournit un cadre de gouvernance, distinct d'une norme ISO" },
      { id: "c", text: "ITIL est une norme ISO qui certifie la sécurité des organisations" },
      { id: "d", text: "La certification ISO garantit l'absence de tout incident de sécurité" },
    ], correct: ["a", "b"], explanation: "ISO/IEC 27001 est une norme d'exigences pour un système de management de la sécurité de l'information. COBIT est un cadre et ITIL un référentiel de pratiques. Une certification, délivrée par un organisme de certification et non par ISO, ne garantit pas zéro incident.",
  },
  "privacy-q1": {
    prompt: "Un formulaire collecte des données personnelles. Que clarifier avant son lancement ? (Plusieurs réponses)",
    options: [
      { id: "a", text: "La finalité précise de chaque donnée personnelle demandée" },
      { id: "b", text: "Les destinataires autorisés à consulter les réponses reçues" },
      { id: "c", text: "Une conservation définitive de toutes les réponses reçues" },
      { id: "d", text: "La nécessité des informations demandées pour le service" },
    ], correct: ["a", "b", "d"], explanation: "Finalité, nécessité et destinataires permettent de limiter et d'expliquer la collecte. La conservation doit être justifiée et limitée, pas définitive par défaut.",
  },
  "privacy-q2": {
    prompt: "Qu'est-ce que la minimisation des données ?",
    options: [
      { id: "a", text: "Limiter la collecte aux données nécessaires à la finalité" },
      { id: "b", text: "Compresser les fichiers pour réduire leur espace de stockage" },
      { id: "c", text: "Transmettre les mêmes informations à tous les services" },
      { id: "d", text: "Anonymiser seulement les données au moment de leur publication" },
    ], correct: ["a"], explanation: "La minimisation porte sur les données réellement nécessaires à l'objectif. Réduire la taille d'un fichier ou anonymiser une publication ne justifie pas une collecte excessive.",
  },
  "risk-q1": {
    prompt: "Un risque important n'a pas de propriétaire. Quelle décision améliore son suivi ?",
    options: [
      { id: "a", text: "Nommer un responsable et fixer une date de réexamen du risque" },
      { id: "b", text: "Retirer ce risque du registre pour simplifier le rapport annuel" },
      { id: "c", text: "Modifier sa couleur dans le tableau sans revoir les mesures" },
      { id: "d", text: "Attendre un incident avant de désigner un responsable du suivi" },
    ], correct: ["a"], explanation: "Un propriétaire et une date de revue rendent le suivi concret. Masquer le risque ou attendre sa réalisation ne le traite pas.",
  },
  "risk-q2": {
    prompt: "Qu'appelle-t-on risque résiduel ?",
    options: [
      { id: "a", text: "Le risque qui subsiste après les mesures de traitement retenues" },
      { id: "b", text: "Le risque évalué avant la mise en place de toute protection" },
      { id: "c", text: "Le budget encore disponible après les achats du projet" },
      { id: "d", text: "Le coût déjà payé pour résoudre un incident passé" },
    ], correct: ["a"], explanation: "Le risque résiduel est l'exposition restante après traitement. Il doit être évalué et accepté par une personne habilitée, ou traité davantage.",
  },
  "continuity-q1": {
    prompt: "Pourquoi tester une procédure de reprise d'activité ?",
    options: [
      { id: "a", text: "Vérifier les rôles, les dépendances et les délais de reprise visés" },
      { id: "b", text: "Prouver que l'organisation ne subira plus aucune panne à l'avenir" },
      { id: "c", text: "Remplacer les sauvegardes régulières par un exercice annuel" },
      { id: "d", text: "Faire reprendre tous les services sans fixer leurs priorités" },
    ], correct: ["a"], explanation: "Un exercice révèle les écarts entre le plan et les capacités réelles. Il ne remplace ni les sauvegardes ni la priorisation des activités.",
  },
  "continuity-q2": {
    prompt: "Que décrivent le RTO et le RPO ? (Plusieurs réponses)",
    options: [
      { id: "a", text: "Le RTO fixe un objectif de délai pour reprendre un service" },
      { id: "b", text: "Le RPO borne dans le temps la perte de données acceptable" },
      { id: "c", text: "Le RTO fixe le coût annuel maximal du contrat fournisseur" },
      { id: "d", text: "Le RPO mesure le nombre d'utilisateurs actifs du service" },
    ], correct: ["a", "b"], explanation: "Le RTO est un objectif de délai de reprise. Le RPO désigne le point de reprise acceptable : par exemple, un RPO de deux heures tolère une perte de données couvrant au plus cette période.",
  },
  "quality-q1": {
    prompt: "Le serveur répond, mais les étudiants n'arrivent pas à valider leur inscription. Que mesurer en priorité ?",
    options: [
      { id: "a", text: "Le parcours complet d'inscription réalisé par un étudiant" },
      { id: "b", text: "Le nombre de serveurs supplémentaires achetés cette année" },
      { id: "c", text: "Le nombre de réunions organisées par l'équipe technique" },
      { id: "d", text: "Le volume de code publié par les développeurs chaque mois" },
    ], correct: ["a"], explanation: "La disponibilité du serveur ne prouve pas que le service rend le résultat attendu. Un test de bout en bout observe ce que l'étudiant peut réellement accomplir.",
  },
  "quality-q2": {
    prompt: "À quoi sert principalement un KPI ?",
    options: [
      { id: "a", text: "Suivre un résultat important directement relié à un objectif" },
      { id: "b", text: "Remplacer les retours des utilisateurs par un chiffre unique" },
      { id: "c", text: "Démontrer à lui seul la conformité légale de l'organisation" },
      { id: "d", text: "Compter les activités sans définir de résultat attendu" },
    ], correct: ["a"], explanation: "Un indicateur clé de performance éclaire un objectif. Sa formule, sa source et son seuil doivent être compréhensibles ; il ne remplace pas tout autre jugement.",
  },
  "lifecycle-q1": {
    prompt: "Quelles activités appartiennent à un cycle de vie logiciel complet ? (Plusieurs réponses)",
    options: [
      { id: "a", text: "Comprendre le besoin et définir les critères d'acceptation" },
      { id: "b", text: "Tester les changements en tenant compte de leurs impacts" },
      { id: "c", text: "Prévoir la maintenance et le retrait du logiciel utilisé" },
      { id: "d", text: "Mettre en service sans désigner de responsable métier" },
    ], correct: ["a", "b", "c"], explanation: "Le cycle inclut le besoin, la conception, la réalisation, les tests, l'exploitation et le retrait. Une mise en service exige des responsabilités claires.",
  },
  "lifecycle-q2": {
    prompt: "Que désigne la dette technique ?",
    options: [
      { id: "a", text: "Un coût futur lié à des raccourcis dans les choix techniques" },
      { id: "b", text: "Une facture fournisseur non réglée à la date prévue au contrat" },
      { id: "c", text: "La durée totale d'exécution d'une campagne de tests automatisés" },
      { id: "d", text: "Le montant attribué à une nouvelle fonction dans le budget" },
    ], correct: ["a"], explanation: "Un raccourci technique peut accélérer une livraison mais rendre les évolutions futures plus difficiles. Ce coût futur constitue une dette technique à gérer.",
  },
  "data-q1": {
    prompt: "Deux services publient des nombres différents d'inscrits. Quelle première action est utile ?",
    options: [
      { id: "a", text: "Comparer les définitions, les sources et les règles de calcul" },
      { id: "b", text: "Remplacer les deux chiffres par leur moyenne dans les rapports" },
      { id: "c", text: "Retenir le chiffre le plus élevé comme référence officielle" },
      { id: "d", text: "Supprimer les rapports sans analyser l'origine de l'écart" },
    ], correct: ["a"], explanation: "Deux chiffres ne sont comparables que si les périmètres, les dates, les définitions et les méthodes de calcul sont cohérents.",
  },
  "data-q2": {
    prompt: "Comment décrire correctement DAMA-DMBOK ?",
    options: [
      { id: "a", text: "Un guide de connaissances consacré à la gestion des données" },
      { id: "b", text: "Une loi internationale imposant la certification des données" },
      { id: "c", text: "Une norme ISO pour certifier les moteurs de bases de données" },
      { id: "d", text: "Un logiciel obligatoire pour nettoyer les fichiers métier" },
    ], correct: ["a"], explanation: "DAMA-DMBOK organise les connaissances de la gestion des données. Ce guide n'est ni une loi, ni une norme ISO, ni un logiciel imposé.",
  },
  "project-q1": {
    prompt: "Une nouvelle fonction augmente le coût du projet. Que faire avant de l'ajouter ?",
    options: [
      { id: "a", text: "Évaluer les effets et solliciter l'arbitrage du responsable" },
      { id: "b", text: "L'ajouter aussitôt sans mettre à jour le plan de livraison" },
      { id: "c", text: "Refuser la demande sans examiner sa valeur pour les usagers" },
      { id: "d", text: "Masquer le surcoût jusqu'à la rédaction du rapport final" },
    ], correct: ["a"], explanation: "Le changement doit être évalué en valeur, coût, délai et risque, puis arbitré selon les responsabilités définies.",
  },
  "project-q2": {
    prompt: "Quels énoncés distinguent gouvernance et management de projet ? (Plusieurs réponses)",
    options: [
      { id: "a", text: "La gouvernance arbitre et surveille les investissements" },
      { id: "b", text: "Le management coordonne les activités nécessaires à la livraison" },
      { id: "c", text: "La gouvernance exécute chaque tâche technique du projet" },
      { id: "d", text: "Le management choisit seul toute la stratégie de l'organisation" },
    ], correct: ["a", "b"], explanation: "La gouvernance fixe les orientations, décide et surveille. Le management organise et coordonne l'exécution pour atteindre les objectifs.",
  },
  "cloud-q1": {
    prompt: "Une organisation utilise une offre cloud IaaS. Quels contrôles restent à sa charge ? (Plusieurs réponses)",
    options: [
      { id: "a", text: "La configuration et les droits d'accès de ses machines virtuelles" },
      { id: "b", text: "Les sauvegardes et la récupération de ses propres données" },
      { id: "c", text: "La réparation physique de la climatisation du centre fournisseur" },
      { id: "d", text: "Le suivi des coûts et l'attribution de ses ressources à un responsable" },
    ], correct: ["a", "b", "d"], explanation: "En IaaS, le client garde notamment la configuration, les accès, ses sauvegardes et le suivi des coûts et des propriétaires de ressources. Le fournisseur exploite l'infrastructure physique, dont la climatisation. La répartition exacte doit être vérifiée dans le contrat.",
  },
  "cloud-q2": {
    prompt: "Que signifie la responsabilité partagée dans le cloud ?",
    options: [
      { id: "a", text: "Les protections sont réparties entre le fournisseur et le client" },
      { id: "b", text: "Le fournisseur prend en charge tous les risques de l'organisation" },
      { id: "c", text: "Les utilisateurs échangent leurs identifiants pour se remplacer" },
      { id: "d", text: "Le contrat répartit tous les coûts à parts égales chaque mois" },
    ], correct: ["a"], explanation: "La responsabilité est répartie selon l'offre et le contrat. Le recours à un fournisseur ne fait pas disparaître les obligations du client.",
  },
  "ai-q1": {
    prompt: "Un outil IA classe des demandes d'aide. Un usager conteste le résultat. Quelle réponse est adaptée ?",
    options: [
      { id: "a", text: "Permettre une revue humaine et examiner les erreurs observées" },
      { id: "b", text: "Maintenir le classement au seul motif qu'il est automatisé" },
      { id: "c", text: "Écarter les réclamations du suivi pour améliorer les indicateurs" },
      { id: "d", text: "Transférer toute la responsabilité de la décision au modèle" },
    ], correct: ["a"], explanation: "Une supervision humaine réelle doit pouvoir vérifier, contester et corriger une décision à impact. L'automatisation ne supprime pas la responsabilité.",
  },
  "ai-q2": {
    prompt: "Quelles pratiques soutiennent une gouvernance responsable de l'IA ? (Plusieurs réponses)",
    options: [
      { id: "a", text: "Définir l'usage autorisé et le propriétaire du système" },
      { id: "b", text: "Tester les erreurs pertinentes avant la mise en service" },
      { id: "c", text: "Surveiller les résultats et prévoir une intervention humaine" },
      { id: "d", text: "Considérer toute réponse plausible comme une information exacte" },
    ], correct: ["a", "b", "c"], explanation: "Finalité, responsabilités, évaluation et suivi réduisent les risques. La vraisemblance d'une réponse ne prouve pas son exactitude.",
  },
  "digital-q1": {
    prompt: "Un service public en ligne est souvent abandonné en cours de démarche. Quel indicateur aide le mieux ?",
    options: [
      { id: "a", text: "La part des démarches abouties et les obstacles déclarés" },
      { id: "b", text: "Le nombre d'icônes ajoutées à la nouvelle page d'accueil" },
      { id: "c", text: "Le nombre de pages créées chaque semaine par l'équipe" },
      { id: "d", text: "Le budget consommé sans lien avec le résultat du service" },
    ], correct: ["a"], explanation: "Le taux d'aboutissement et les obstacles révèlent la valeur réelle du service pour les habitants, au-delà de la quantité de pages ou du budget dépensé.",
  },
  "digital-q2": {
    prompt: "Que désigne l'inclusion numérique ?",
    options: [
      { id: "a", text: "Permettre à des publics divers d'accéder aux services numériques" },
      { id: "b", text: "Créer un compte administrateur distinct pour chaque application" },
      { id: "c", text: "Confier l'ensemble des services numériques à un seul fournisseur" },
      { id: "d", text: "Publier les données personnelles pour rendre les services visibles" },
    ], correct: ["a"], explanation: "L'inclusion tient compte des compétences, des équipements, du handicap et des contextes d'usage afin que des publics divers puissent utiliser le service.",
  },
  "architecture-q1": {
    prompt: "Une filiale demande un outil proche d'un système existant. Quelle première étape aide à décider ?",
    options: [
      { id: "a", text: "Cartographier les besoins, les données et les systèmes liés" },
      { id: "b", text: "Acheter l'outil avant de consulter les responsables des données" },
      { id: "c", text: "Interdire l'achat sans examiner le besoin de la filiale" },
      { id: "d", text: "Comparer les logos des fournisseurs plutôt que les capacités" },
    ], correct: ["a"], explanation: "Une cartographie des capacités et des dépendances permet de comparer réutilisation, évolution et nouvel achat.",
  },
  "architecture-q2": {
    prompt: "Comment distinguer TOGAF et ArchiMate ?",
    options: [
      { id: "a", text: "TOGAF est un cadre d'architecture, ArchiMate un langage de modélisation" },
      { id: "b", text: "TOGAF est un moteur de données, ArchiMate une loi sur leur protection" },
      { id: "c", text: "TOGAF est un réseau cloud, ArchiMate un contrat de maintenance" },
      { id: "d", text: "TOGAF et ArchiMate sont deux normes ISO de certification identiques" },
    ], correct: ["a"], explanation: "TOGAF fournit un cadre et une méthode d'architecture d'entreprise. ArchiMate est un langage de modélisation distinct, également porté par The Open Group.",
  },
};

// Fixed, varied order for this edition; IDs and marking never change within it.
const optionOrders = [
  [2, 0, 3, 1], [1, 3, 2, 0], [0, 2, 1, 3], [3, 1, 0, 2],
  [1, 0, 3, 2], [2, 3, 1, 0], [3, 0, 1, 2], [1, 2, 0, 3],
  [0, 3, 2, 1], [2, 1, 3, 0], [1, 0, 2, 3], [3, 2, 0, 1],
  [2, 3, 0, 1], [0, 1, 3, 2], [1, 3, 0, 2], [3, 2, 1, 0],
  [2, 0, 1, 3], [1, 2, 3, 0], [3, 1, 2, 0], [0, 2, 3, 1],
  [1, 3, 2, 0], [2, 1, 0, 3], [0, 3, 1, 2], [2, 0, 3, 1],
  [3, 0, 2, 1], [2, 3, 0, 1], [1, 2, 0, 3], [0, 2, 1, 3],
];

export const questions: Question[] = legacyQuestions.map((legacy, index) => {
  const revised = { ...legacy, ...revisions[legacy.id], id: `${legacy.id}-v2` };
  const correct: string[] = [];
  const options = optionOrders[index].map((originalIndex, position) => {
    const option = revised.options[originalIndex];
    const id = String.fromCharCode(97 + position);
    if (revised.correct.includes(option.id)) correct.push(id);
    return { id, text: option.text };
  });
  return { ...revised, options, correct };
});

export const questionById = (id: string): Question | undefined =>
  questions.find((question) => question.id === id) ?? legacyQuestions.find((question) => question.id === id);

export const questionsForTheme = (slug: ThemeSlug): Question[] =>
  questions.filter((question) => question.theme === slug);

const finalIds = [
  "si-q2-v2", "service-q2-v2", "securite-q2-v2", "privacy-q1-v2",
  "risk-q1-v2", "continuity-q2-v2", "quality-q1-v2", "lifecycle-q1-v2",
  "data-q2-v2", "project-q1-v2", "cloud-q1-v2", "ai-q1-v2",
  "digital-q1-v2", "architecture-q2-v2",
];

export const finalQuizQuestions = (): Question[] => themes.map((theme, index) => {
  const question = questions.find((item) => item.id === finalIds[index] && item.theme === theme.slug);
  if (!question) throw new Error(`Question finale manquante pour ${theme.slug}.`);
  return question;
});
