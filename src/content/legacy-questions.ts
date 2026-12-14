import { themes } from "./themes";
import type { Question, ThemeSlug } from "./types";

// Immutable first edition: already-open quizzes and rooms keep their original marking.
type QuestionSeed = Omit<Question, "theme">;

const seeds: Record<ThemeSlug, [QuestionSeed, QuestionSeed]> = {
  "gouvernance-si": [
    { id: "si-q1", kind: "comprehension", type: "single", prompt: "La direction veut choisir un outil pour tout l'organisme. Quel premier choix relève de la gouvernance ?", options: [
      { id: "a", text: "Définir l'objectif, les priorités et les responsables de la décision" }, { id: "b", text: "Configurer les comptes et les écrans de l'outil" }, { id: "c", text: "Installer les serveurs et surveiller leur état" }, { id: "d", text: "Former les utilisateurs au nouveau formulaire" },
    ], correct: ["a"], explanation: "La gouvernance évalue le besoin, donne la direction et désigne les responsabilités. L'installation et la formation relèvent de la mise en œuvre." },
    { id: "si-q2", kind: "vocabulaire", type: "multiple", prompt: "Quels éléments aident à gouverner un SI de façon cohérente ? (Plusieurs réponses)", options: [
      { id: "a", text: "Des objectifs reliés aux besoins de l'organisation" }, { id: "b", text: "Des responsables connus pour les décisions" }, { id: "c", text: "Un outil acheté sans résultat attendu défini" }, { id: "d", text: "Une revue des résultats et des risques" },
    ], correct: ["a", "b", "d"], explanation: "Objectifs, rôles et surveillance des résultats forment la base d'une gouvernance. Acheter sans objectif ne permet pas de vérifier la valeur." },
  ],
  "services-it": [
    { id: "service-q1", kind: "comprehension", type: "single", prompt: "Le portail de cours est en panne le jour d'un examen. Quelle première action est la plus utile ?", options: [
      { id: "a", text: "Qualifier l'impact, déclarer l'incident et informer les usagers" }, { id: "b", text: "Attendre que chaque étudiant contacte un développeur" }, { id: "c", text: "Modifier le contrat avant de rétablir le service" }, { id: "d", text: "Fermer le suivi sans garder de trace" },
    ], correct: ["a"], explanation: "Qualifier l'impact et communiquer aide à prioriser la restauration et informe les personnes concernées." },
    { id: "service-q2", kind: "vocabulaire", type: "single", prompt: "Que désigne principalement ITIL dans la gestion IT ?", options: [
      { id: "a", text: "Un guide de pratiques pour gérer les services IT" }, { id: "b", text: "Une norme ISO qui certifie toutes les organisations" }, { id: "c", text: "Un langage pour dessiner les bases de données" }, { id: "d", text: "Un outil obligatoire de suivi des incidents" },
    ], correct: ["a"], explanation: "ITIL est un référentiel de pratiques de gestion des services. Il ne certifie pas les organisations comme une norme ISO." },
  ],
  "securite-information": [
    { id: "securite-q1", kind: "comprehension", type: "multiple", prompt: "Une personne quitte une équipe. Quelles actions protègent le mieux les informations ? (Plusieurs réponses)", options: [
      { id: "a", text: "Révoquer les accès qui ne sont plus nécessaires" }, { id: "b", text: "Vérifier les journaux d'accès pertinents" }, { id: "c", text: "Conserver son compte partagé pour les collègues" }, { id: "d", text: "Prévoir une revue des accès lors des départs" },
    ], correct: ["a", "b", "d"], explanation: "La révocation, la vérification proportionnée et une procédure de départ réduisent l'exposition. Un compte partagé empêche d'attribuer correctement les actions." },
    { id: "securite-q2", kind: "vocabulaire", type: "single", prompt: "Que signifie l'authentification ?", options: [
      { id: "a", text: "Vérifier l'identité déclarée d'un utilisateur ou système" }, { id: "b", text: "Donner à tous les mêmes droits d'accès" }, { id: "c", text: "Chiffrer toutes les sauvegardes disponibles" }, { id: "d", text: "Autoriser un achat dans le budget annuel" },
    ], correct: ["a"], explanation: "L'authentification vérifie l'identité. L'autorisation détermine ensuite ce que cette identité peut faire." },
  ],
  "vie-privee": [
    { id: "privacy-q1", kind: "comprehension", type: "multiple", prompt: "Un formulaire collecte des données personnelles. Que faut-il clarifier avant son lancement ? (Plusieurs réponses)", options: [
      { id: "a", text: "La finalité précise de chaque donnée demandée" }, { id: "b", text: "Les personnes qui recevront les réponses" }, { id: "c", text: "La conservation sans limite par défaut" }, { id: "d", text: "La nécessité des données pour le service" },
    ], correct: ["a", "b", "d"], explanation: "Finalité, nécessité et destinataires permettent de limiter et d'expliquer la collecte ; la conservation doit avoir des règles appropriées." },
    { id: "privacy-q2", kind: "vocabulaire", type: "single", prompt: "Qu'est-ce que la minimisation des données ?", options: [
      { id: "a", text: "Collecter les seules données nécessaires à la finalité" }, { id: "b", text: "Réduire la taille de police d'un formulaire" }, { id: "c", text: "Partager les mêmes données entre tous les services" }, { id: "d", text: "Supprimer toute donnée avant de la traiter" },
    ], correct: ["a"], explanation: "La minimisation consiste à limiter la collecte au nécessaire pour l'objectif défini." },
  ],
  risques: [
    { id: "risk-q1", kind: "comprehension", type: "single", prompt: "Un risque important n'a pas de propriétaire. Quelle décision améliore le suivi ?", options: [
      { id: "a", text: "Nommer un responsable et fixer une date de réexamen" }, { id: "b", text: "Le supprimer du registre pour simplifier le rapport" }, { id: "c", text: "Modifier sa couleur sans changer les mesures" }, { id: "d", text: "Attendre un incident avant de le discuter" },
    ], correct: ["a"], explanation: "Un propriétaire et une date rendent le suivi concret et permettent une décision responsable." },
    { id: "risk-q2", kind: "vocabulaire", type: "single", prompt: "Qu'appelle-t-on risque résiduel ?", options: [
      { id: "a", text: "Le risque qui subsiste après les mesures retenues" }, { id: "b", text: "Le risque qui existe avant toute analyse" }, { id: "c", text: "Le montant restant dans le budget du projet" }, { id: "d", text: "Un incident déjà résolu sans conséquence" },
    ], correct: ["a"], explanation: "Le risque résiduel est l'exposition qui demeure après les mesures de traitement." },
  ],
  continuite: [
    { id: "continuity-q1", kind: "comprehension", type: "single", prompt: "Pourquoi faut-il tester une procédure de reprise ?", options: [
      { id: "a", text: "Pour vérifier les rôles, les dépendances et les délais visés" }, { id: "b", text: "Pour prouver qu'aucune panne ne surviendra jamais" }, { id: "c", text: "Pour supprimer le besoin de sauvegardes testées" }, { id: "d", text: "Pour garantir que tout service reprend simultanément" },
    ], correct: ["a"], explanation: "Un exercice révèle les écarts et valide la compréhension du plan ; aucun plan ne garantit zéro incident." },
    { id: "continuity-q2", kind: "vocabulaire", type: "multiple", prompt: "Que décrivent le RTO et le RPO ? (Plusieurs réponses)", options: [
      { id: "a", text: "Le RTO indique un délai cible de reprise" }, { id: "b", text: "Le RPO borne la perte de données acceptable dans le temps" }, { id: "c", text: "Le RTO mesure le coût annuel du fournisseur" }, { id: "d", text: "Le RPO indique le nombre d'utilisateurs actifs" },
    ], correct: ["a", "b"], explanation: "RTO concerne un objectif de délai de reprise ; RPO concerne le point de reprise et la perte de données dans le temps." },
  ],
  "qualite-performance": [
    { id: "quality-q1", kind: "comprehension", type: "single", prompt: "Un serveur est disponible, mais les étudiants ne valident pas leur inscription. Que mesurer ?", options: [
      { id: "a", text: "Le parcours complet comme le réalise un étudiant" }, { id: "b", text: "Le nombre de serveurs achetés cette année" }, { id: "c", text: "Le nombre de réunions de l'équipe technique" }, { id: "d", text: "Le volume de code publié chaque mois" },
    ], correct: ["a"], explanation: "Un test de bout en bout vérifie le résultat utilisateur, au-delà de la disponibilité de l'infrastructure." },
    { id: "quality-q2", kind: "vocabulaire", type: "single", prompt: "À quoi sert principalement un KPI ?", options: [
      { id: "a", text: "À suivre un résultat important lié à un objectif" }, { id: "b", text: "À remplacer les retours des utilisateurs" }, { id: "c", text: "À prouver à lui seul la conformité légale" }, { id: "d", text: "À compter toute activité sans seuil défini" },
    ], correct: ["a"], explanation: "Un KPI est choisi pour éclairer un objectif important, avec une formule et un seuil compréhensibles." },
  ],
  "cycle-de-vie-logiciel": [
    { id: "lifecycle-q1", kind: "comprehension", type: "multiple", prompt: "Quelles étapes font partie d'un cycle de vie logiciel complet ? (Plusieurs réponses)", options: [
      { id: "a", text: "Comprendre le besoin et définir les critères d'acceptation" }, { id: "b", text: "Tester les changements selon leur impact" }, { id: "c", text: "Prévoir la maintenance et le retrait du logiciel" }, { id: "d", text: "Mettre en service sans responsable métier désigné" },
    ], correct: ["a", "b", "c"], explanation: "Le besoin, les tests, la maintenance et le retrait font partie du cycle. Une mise en service doit avoir un responsable." },
    { id: "lifecycle-q2", kind: "vocabulaire", type: "single", prompt: "Que désigne la dette technique ?", options: [
      { id: "a", text: "Un coût futur créé par des raccourcis techniques" }, { id: "b", text: "Une facture fournisseur arrivée après échéance" }, { id: "c", text: "Le temps mesuré pendant un test automatisé" }, { id: "d", text: "Une demande de fonction sans utilisateur final" },
    ], correct: ["a"], explanation: "Des choix rapides qui compliquent les changements futurs créent une dette technique." },
  ],
  "donnees-dama": [
    { id: "data-q1", kind: "comprehension", type: "single", prompt: "Deux services publient des nombres différents d'inscrits. Quelle première action est utile ?", options: [
      { id: "a", text: "Comparer les définitions, les sources et les règles de calcul" }, { id: "b", text: "Faire la moyenne des chiffres et remplacer les rapports" }, { id: "c", text: "Choisir automatiquement le nombre le plus élevé" }, { id: "d", text: "Supprimer les deux tableaux sans explication" },
    ], correct: ["a"], explanation: "Avant de comparer, il faut vérifier si les mêmes définitions, sources et règles sont utilisées." },
    { id: "data-q2", kind: "vocabulaire", type: "single", prompt: "Comment décrire correctement DAMA-DMBOK ?", options: [
      { id: "a", text: "Un guide de connaissances de la gestion des données" }, { id: "b", text: "Une loi internationale qui impose une certification" }, { id: "c", text: "Une norme ISO pour certifier les bases de données" }, { id: "d", text: "Un logiciel obligatoire de nettoyage des fichiers" },
    ], correct: ["a"], explanation: "DAMA-DMBOK est un guide de connaissances de la gestion des données, pas une loi, une norme ISO ou un logiciel." },
  ],
  "management-de-projet": [
    { id: "project-q1", kind: "comprehension", type: "single", prompt: "À mi-parcours, une nouvelle fonction augmente le coût. Que faire avant de l'ajouter ?", options: [
      { id: "a", text: "Évaluer les effets puis faire arbitrer par le responsable désigné" }, { id: "b", text: "L'ajouter immédiatement sans revoir le plan" }, { id: "c", text: "Refuser toutes les demandes de changement" }, { id: "d", text: "Masquer son coût jusqu'au rapport final" },
    ], correct: ["a"], explanation: "Une décision documentée tient compte des compromis et suit le processus d'arbitrage prévu." },
    { id: "project-q2", kind: "vocabulaire", type: "multiple", prompt: "Quel énoncé distingue gouvernance et management de projet ? (Plusieurs réponses)", options: [
      { id: "a", text: "La gouvernance choisit et contrôle les investissements" }, { id: "b", text: "Le management coordonne les activités de livraison" }, { id: "c", text: "La gouvernance pilote chaque tâche technique quotidienne" }, { id: "d", text: "Le management décide toujours seul de la stratégie" },
    ], correct: ["a", "b"], explanation: "La gouvernance décide pourquoi et quoi financer ; le management organise le travail nécessaire pour livrer." },
  ],
  cloud: [
    { id: "cloud-q1", kind: "comprehension", type: "multiple", prompt: "Une organisation adopte un service cloud. Que doit-elle encore contrôler ? (Plusieurs réponses)", options: [
      { id: "a", text: "Les accès et la configuration de ses comptes" }, { id: "b", text: "Les sauvegardes et la possibilité de récupérer les données" }, { id: "c", text: "Les coûts et les ressources sans propriétaire" }, { id: "d", text: "Les responsabilités décrites selon le service acheté" },
    ], correct: ["a", "b", "d"], explanation: "Les responsabilités varient avec le service, mais le client doit contrôler ses configurations, accès et conditions de récupération." },
    { id: "cloud-q2", kind: "vocabulaire", type: "single", prompt: "Que signifie la responsabilité partagée dans le cloud ?", options: [
      { id: "a", text: "Les protections sont réparties entre fournisseur et client" }, { id: "b", text: "Le fournisseur assume tous les risques de l'organisation" }, { id: "c", text: "Chaque utilisateur partage son mot de passe" }, { id: "d", text: "Les coûts sont divisés à parts égales chaque mois" },
    ], correct: ["a"], explanation: "La répartition exacte dépend du service ; elle n'efface pas les responsabilités propres du client." },
  ],
  "intelligence-artificielle": [
    { id: "ai-q1", kind: "comprehension", type: "single", prompt: "Un outil IA classe des demandes d'aide et un usager conteste son résultat. Que faire ?", options: [
      { id: "a", text: "Permettre une revue humaine et mesurer les erreurs observées" }, { id: "b", text: "Conserver le classement car le modèle est automatisé" }, { id: "c", text: "Supprimer les plaintes pour éviter les biais de mesure" }, { id: "d", text: "Retirer tout responsable du processus de décision" },
    ], correct: ["a"], explanation: "Le risque doit être évalué selon l'impact ; une supervision humaine réelle permet de vérifier et corriger." },
    { id: "ai-q2", kind: "vocabulaire", type: "multiple", prompt: "Quelles pratiques soutiennent une gouvernance responsable de l'IA ? (Plusieurs réponses)", options: [
      { id: "a", text: "Définir l'usage et le propriétaire du système" }, { id: "b", text: "Tester les erreurs pertinentes avant un déploiement" }, { id: "c", text: "Surveiller les résultats et prévoir une intervention" }, { id: "d", text: "Traiter chaque résultat plausible comme forcément exact" },
    ], correct: ["a", "b", "c"], explanation: "Une finalité, des tests et un suivi sont essentiels ; une réponse plausible peut tout de même être fausse." },
  ],
  "maroc-digital-2030": [
    { id: "digital-q1", kind: "comprehension", type: "single", prompt: "Un nouveau service public en ligne est souvent abandonné. Quel indicateur aide le mieux ?", options: [
      { id: "a", text: "La part des démarches abouties et les obstacles déclarés" }, { id: "b", text: "Le nombre d'icônes affichées sur la page d'accueil" }, { id: "c", text: "Le nombre de pages produites par l'équipe" }, { id: "d", text: "Le budget dépensé sans résultat associé" },
    ], correct: ["a"], explanation: "Les démarches abouties et leurs obstacles reflètent mieux l'expérience réelle des habitants." },
    { id: "digital-q2", kind: "vocabulaire", type: "single", prompt: "Que désigne l'inclusion numérique ?", options: [
      { id: "a", text: "La possibilité pour des publics divers d'accéder au service" }, { id: "b", text: "La création d'un compte administratif pour chaque application" }, { id: "c", text: "Le transfert de tous les services à un fournisseur unique" }, { id: "d", text: "La publication obligatoire de toute donnée personnelle" },
    ], correct: ["a"], explanation: "L'inclusion vise à rendre les services accessibles à des personnes aux capacités et contextes différents." },
  ],
  "architecture-entreprise": [
    { id: "architecture-q1", kind: "comprehension", type: "single", prompt: "Une filiale demande un outil qui ressemble à un système existant. Quelle première étape aide à décider ?", options: [
      { id: "a", text: "Cartographier le besoin, les données et les systèmes liés" }, { id: "b", text: "Acheter sans consulter les équipes qui détiennent les données" }, { id: "c", text: "Interdire tout nouvel outil sans examiner le besoin" }, { id: "d", text: "Dessiner seulement le logo du fournisseur sélectionné" },
    ], correct: ["a"], explanation: "Une vue des capacités, données et systèmes aide à comparer les options et leurs dépendances." },
    { id: "architecture-q2", kind: "vocabulaire", type: "single", prompt: "Comment distinguer TOGAF et ArchiMate ?", options: [
      { id: "a", text: "TOGAF est un cadre et ArchiMate un langage de modélisation" }, { id: "b", text: "TOGAF est une base de données et ArchiMate une loi" }, { id: "c", text: "TOGAF est un réseau cloud et ArchiMate un contrat" }, { id: "d", text: "TOGAF et ArchiMate sont des certifications ISO identiques" },
    ], correct: ["a"], explanation: "TOGAF est un cadre et une méthode d'architecture d'entreprise ; ArchiMate est un langage distinct pour modéliser l'architecture." },
  ],
};

export const legacyQuestions: Question[] = themes.flatMap((theme) =>
  seeds[theme.slug].map((seed) => ({ ...seed, theme: theme.slug })),
);

export const legacyFinalQuizQuestions = (): Question[] =>
  themes.map((theme) => ({ ...seeds[theme.slug][0], theme: theme.slug }));
