import { THEME_SLUGS, type Theme, type ThemeSlug } from "./types";

type ThemeSeed = Omit<Theme, "number" | "keyTerms" | "references" | "before" | "after" | "caseStudy" | "game"> & {
  keyTerms: Theme["keyTerms"];
  references: Theme["references"];
  before: string[];
  after: string[];
  caseStudy: Theme["caseStudy"];
  game: Theme["game"];
};

const seeds: ThemeSeed[] = [
  {
    slug: "gouvernance-si",
    title: "Gouvernance des systèmes d'information",
    shortTitle: "Fondamentaux",
    icon: "landmark",
    summary: "Relier les décisions numériques aux objectifs de l'organisation et rendre compte des résultats.",
    analogy: "Comme le conseil d'une ville choisit ses priorités et son budget, puis confie les travaux aux équipes.",
    importance: ["Les choix informatiques engagent le budget, les personnes et la réputation.", "Une responsabilité claire évite que les projets numériques partent dans des directions contradictoires."],
    sections: [
      { title: "À quoi sert la gouvernance ?", text: "La gouvernance des systèmes d'information (SI) fixe les priorités, attribue les responsabilités et vérifie que les investissements numériques apportent une valeur utile, dans des risques acceptables. Elle relie les décisions des dirigeants au travail des équipes." },
      { title: "Qui décide quoi ?", text: "Les dirigeants arbitrent les objectifs, les budgets et l'appétit pour le risque. Les responsables IT organisent les moyens, les projets et les services pour appliquer ces décisions. Les métiers expriment leurs besoins et mesurent si la réponse fonctionne." },
      { title: "Gouvernance et gestion", text: "La gouvernance évalue les besoins, donne une direction et surveille les résultats. La gestion planifie, construit, exploite et corrige au quotidien. COBIT est un cadre de gouvernance et de gestion publié par ISACA, pas une norme ISO ; son adoption ne garantit pas la conformité à une loi." },
    ],
    governance: ["Approuver la stratégie et les critères de priorité.", "Attribuer les rôles entre direction, métiers et équipe IT.", "Examiner la valeur, les risques et les résultats."],
    management: ["Planifier les projets et les ressources.", "Exploiter les applications et le support.", "Mesurer les services et corriger les écarts."],
    keyTerms: [
      { term: "SI", definition: "Les personnes, processus, données et technologies qui produisent ou utilisent de l'information." },
      { term: "Partie prenante", definition: "Personne ou groupe concerné par une décision ou ses conséquences." },
      { term: "COBIT", definition: "Cadre ISACA qui aide à organiser la gouvernance et la gestion de l'information et des technologies." },
    ],
    references: [{ name: "COBIT", kind: "Cadre de référence", role: "Aide à structurer gouvernance, objectifs et responsabilités ; ce n'est pas une norme ISO." }],
    before: ["Les demandes les plus bruyantes prennent le dessus.", "On finance des outils sans vérifier l'usage réel.", "Les responsabilités de décision restent floues."],
    after: ["Un comité arbitre selon des critères explicites.", "Chaque investissement a un résultat attendu et un responsable.", "Les indicateurs servent à décider, pas seulement à décorer."],
    caseStudy: { organisation: "Réseau Al Amal (simulation)", sector: "Services", context: "Trois directions demandent chacune un nouvel outil client et pensent que leur besoin est prioritaire.", problem: "Les achats se chevauchent et personne ne sait qui assume les données ni les coûts récurrents.", decisions: ["La direction définit un objectif commun de qualité de service et nomme les responsables métier et données.", "Une analyse des risques et des coûts complets compare les options avant l'achat.", "Un bilan après trois mois mesure l'usage, la satisfaction et les incidents."], outcome: "Le réseau choisit une solution commune, reporte une demande redondante et sait qui décide en cas de conflit.", takeaway: "Une décision de gouvernance clarifie le pourquoi, le qui et le contrôle ; la gestion réalise ensuite le comment." },
    game: { title: "Le budget partagé", role: "Responsable d'un comité de direction", intro: "Deux équipes demandent le même budget limité. Choisis comment l'organisation va prioriser.", steps: [
      { id: "priority", situation: "Deux projets IT arrivent en même temps. Que demandes-tu avant de les classer ?", choices: [
        { id: "value", label: "Le bénéfice métier, le risque et un responsable pour chacun", consequence: "Les demandes deviennent comparables et reliées aux objectifs.", score: 2 },
        { id: "deadline", label: "La date souhaitée par chaque équipe", consequence: "L'urgence compte, mais sans bénéfice ni risque la priorité reste fragile.", score: 1 },
        { id: "vendor", label: "La solution présentée avec la meilleure démonstration", consequence: "Une démonstration convaincante ne prouve ni la valeur ni l'adéquation.", score: 0 },
      ] },
      { id: "oversight", situation: "Un projet promet une économie, mais son usage reste faible. Que fais-tu ?", choices: [
        { id: "review", label: "Comparer l'usage aux objectifs et décider d'ajuster ou d'arrêter", consequence: "La gouvernance surveille les résultats et accepte de réorienter.", score: 2 },
        { id: "wait", label: "Attendre la fin de l'année avant toute revue", consequence: "Des coûts et des problèmes d'adoption peuvent se prolonger.", score: 0 },
        { id: "extend", label: "Augmenter le budget sans revoir les hypothèses", consequence: "L'investissement grandit sans vérifier la cause de la faible adoption.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "services-it", title: "Gouvernance et gestion des services IT", shortTitle: "Services IT", icon: "headset",
    summary: "Garantir que les services numériques sont utiles, fiables et améliorés avec leurs utilisateurs.",
    analogy: "Comme un service de transport : l'usager attend un trajet fiable, pas la liste des véhicules du dépôt.",
    importance: ["Les usagers jugent l'expérience rendue, pas les composants techniques.", "Les accords et les mesures rendent les attentes et les responsabilités visibles."],
    sections: [
      { title: "Un service rendu", text: "Un service IT aide un utilisateur à obtenir un résultat : accéder à un dossier, inscrire un étudiant, payer une facture. Il combine technologie, personnes, procédures et soutien. Une application en ligne n'est pas à elle seule un service complet." },
      { title: "Mesurer ce qui compte", text: "Un accord de niveau de service (SLA) précise des engagements convenus, par exemple la disponibilité mesurée et le délai de réponse. Il faut définir la méthode, les exclusions, les heures couvertes et la façon de signaler un incident." },
      { title: "ITIL et ISO", text: "ITIL est un ensemble de pratiques d'IT service management, avec des certifications destinées aux personnes. ISO/IEC 20000-1 est une norme distincte relative au système de management des services ; ce n'est pas une certification ITIL." },
    ],
    governance: ["Définir les niveaux de service attendus et les priorités.", "Arbitrer les risques de disponibilité et les coûts.", "Revoir les résultats et demander des améliorations."],
    management: ["Enregistrer et traiter les incidents.", "Gérer les changements et les demandes.", "Surveiller les niveaux de service et informer les usagers."],
    keyTerms: [
      { term: "ITIL", definition: "Référentiel de pratiques de gestion des services IT ; ses certifications s'adressent aux personnes." },
      { term: "Incident", definition: "Interruption ou dégradation non prévue d'un service." },
      { term: "SLA", definition: "Accord qui décrit les niveaux de service convenus et leur mesure." },
    ],
    references: [
      { name: "ITIL", kind: "Guide de bonnes pratiques", role: "Pratiques de gestion des services ; une édition étudiée en cours n'est pas nécessairement la plus récente." },
      { name: "ISO/IEC 20000-1", kind: "Norme ISO", role: "Norme distincte concernant le système de management des services IT." },
    ],
    before: ["Les interruptions remontent par hasard.", "Les équipes promettent des délais différents.", "Les indicateurs techniques masquent la gêne utilisateur."],
    after: ["Un canal clair recueille incidents et demandes.", "Les engagements définissent mesure et périmètre.", "Une revue identifie la cause et l'amélioration prioritaire."],
    caseStudy: { organisation: "Centre de formation Atlas (simulation)", sector: "Éducation", context: "Le portail de cours ralentit la veille des examens.", problem: "L'équipe ne distingue pas un incident urgent d'une demande ordinaire ; les étudiants contactent chaque employé directement.", decisions: ["Un point de contact recueille l'incident et communique l'impact.", "L'équipe restaure le service puis recherche la cause avec le fournisseur.", "Le responsable examine les heures de pointe et révise le test de capacité."], outcome: "Les étudiants reçoivent un état clair et l'établissement ajoute un test avant les périodes d'examen.", takeaway: "Un service se pilote par le résultat rendu et des pratiques d'amélioration, pas par l'outil seul." },
    game: { title: "Le portail ralenti", role: "Responsable du service", intro: "Le portail devient lent pendant une inscription importante. Quel premier choix protègera le mieux les usagers ?", steps: [
      { id: "restore", situation: "Des étudiants ne peuvent plus valider leur inscription.", choices: [
        { id: "incident", label: "Qualifier l'impact, déclarer l'incident et informer les usagers", consequence: "L'équipe priorise l'interruption et établit une communication fiable.", score: 2 },
        { id: "dm", label: "Demander à chacun d'écrire directement au développeur", consequence: "Les demandes se dispersent et la priorité devient difficile à suivre.", score: 0 },
        { id: "report", label: "Attendre le rapport technique quotidien", consequence: "Les utilisateurs restent sans information pendant un service critique.", score: 0 },
      ] },
      { id: "improve", situation: "Le service est restauré. Quelle suite réduit le risque de répétition ?", choices: [
        { id: "cause", label: "Analyser la cause et tester la capacité avant la prochaine campagne", consequence: "On passe de la restauration à l'amélioration.", score: 2 },
        { id: "close", label: "Clore l'incident sans garder de trace", consequence: "L'équipe perd les éléments nécessaires à l'apprentissage.", score: 0 },
        { id: "sla", label: "Changer l'engagement affiché sans mesurer le service", consequence: "La promesse change, mais pas la fiabilité réelle.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "securite-information", title: "Gouvernance de la sécurité de l'information", shortTitle: "Cybersécurité", icon: "shield",
    summary: "Protéger l'information en équilibrant confidentialité, intégrité, disponibilité et besoins métiers.",
    analogy: "Comme une école protège ses clés, dossiers et salles, en donnant à chacun l'accès nécessaire à son rôle.",
    importance: ["La sécurité protège les activités, les personnes et la confiance.", "Une liste de contrôles ne remplace pas l'évaluation du contexte et des risques."],
    sections: [
      { title: "Ce qu'on protège", text: "La confidentialité évite les accès non autorisés ; l'intégrité protège l'exactitude ; la disponibilité permet un accès quand il est nécessaire. Le bon équilibre dépend de l'impact d'une erreur ou d'une interruption." },
      { title: "Choisir les protections", text: "On identifie les actifs, les menaces et les vulnérabilités, puis on estime les conséquences et la vraisemblance. Les mesures peuvent réduire, éviter, partager ou accepter un risque, avec un responsable et une trace de décision." },
      { title: "Une responsabilité partagée", text: "La direction approuve les priorités et le niveau de risque acceptable. Les spécialistes conseillent ; les propriétaires des informations classent les données ; les utilisateurs appliquent des règles adaptées à leurs tâches." },
    ],
    governance: ["Fixer les priorités et l'appétit pour le risque.", "Nommer un responsable pour les informations critiques.", "Examiner les risques résiduels et les incidents."],
    management: ["Appliquer les accès selon le besoin.", "Installer les mises à jour et sauvegarder.", "Détecter, signaler et traiter les incidents."],
    keyTerms: [
      { term: "Risque", definition: "Effet possible de l'incertitude sur un objectif, souvent étudié par conséquences et vraisemblance." },
      { term: "Contrôle", definition: "Mesure qui modifie un risque : procédure, outil, vérification ou responsabilité." },
      { term: "Authentification", definition: "Vérification de l'identité déclarée d'un utilisateur ou d'un système." },
    ],
    references: [
      { name: "ISO/IEC 27001", kind: "Norme ISO", role: "Norme relative à un système de management de la sécurité de l'information. Ne garantit pas l'absence d'incident." },
      { name: "COBIT", kind: "Cadre de référence", role: "Cadre de gouvernance ISACA distinct d'une norme ISO." },
    ],
    before: ["Des comptes partagés empêchent d'attribuer une action.", "Les droits restent actifs après un changement de poste.", "Une sauvegarde n'est jamais testée."],
    after: ["Chaque personne a un compte individuel et des droits limités.", "Les droits sont revus lors des changements de rôle.", "La restauration est testée et les incidents suivis."],
    caseStudy: { organisation: "Cabinet Horizon (simulation)", sector: "Conseil", context: "Une salariée quitte le cabinet tandis que ses accès au dossier client restent ouverts.", problem: "La procédure de départ ne prévoit ni révocation des accès ni transfert contrôlé.", decisions: ["Désactiver les comptes et révoquer les sessions dès le départ.", "Vérifier qui a accédé aux dossiers et préserver les traces utiles.", "Mettre en place une liste de contrôle RH-IT avec revue périodique."], outcome: "L'accès non nécessaire est supprimé et les départs deviennent un processus vérifié.", takeaway: "La prévention fonctionne quand responsabilités, outils et procédures se complètent." },
    game: { title: "Un accès de trop", role: "Responsable de la sécurité", intro: "Un ancien prestataire peut encore ouvrir un dossier contenant des informations sensibles.", steps: [
      { id: "contain", situation: "Tu découvres le compte actif après la fin du contrat.", choices: [
        { id: "revoke", label: "Révoquer la session, limiter l'accès et signaler l'incident", consequence: "On réduit l'exposition tout en déclenchant une analyse.", score: 2 },
        { id: "ask", label: "Demander au prestataire de ne plus se connecter", consequence: "La demande dépend de sa coopération et ne retire pas les droits.", score: 0 },
        { id: "delete", label: "Effacer tous les journaux liés au compte", consequence: "La preuve et la compréhension d'un éventuel accès sont perdues.", score: 0 },
      ] },
      { id: "prevent", situation: "L'accès est retiré. Quelle action traite la cause ?", choices: [
        { id: "process", label: "Relier départ, expiration des accès et contrôle périodique", consequence: "La mesure préventive couvre le cycle de vie du compte.", score: 2 },
        { id: "warning", label: "Ajouter un rappel informel à l'équipe", consequence: "Le rappel n'assure ni révocation ni vérification.", score: 1 },
        { id: "password", label: "Changer le mot de passe d'un compte partagé", consequence: "Les identités restent impossibles à distinguer.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "vie-privee", title: "Gouvernance et protection de la vie privée", shortTitle: "Vie privée", icon: "fingerprint",
    summary: "Utiliser les données personnelles avec une finalité compréhensible, des accès limités et des responsabilités claires.",
    analogy: "Comme ne demander à un invité que les informations nécessaires pour lui remettre son badge.",
    importance: ["Les données décrivent des personnes réelles et peuvent leur causer un préjudice.", "Collecter moins facilite la protection, l'explication et la suppression."],
    sections: [
      { title: "Reconnaître une donnée personnelle", text: "Une donnée personnelle concerne une personne identifiée ou identifiable, directement ou indirectement. Un nom n'est pas le seul identifiant ; un numéro de dossier ou une combinaison d'attributs peut suffire." },
      { title: "Décider avant de collecter", text: "Il faut définir la finalité, le responsable, la durée de conservation, les destinataires et les protections. Les obligations exactes dépendent du droit applicable et du contexte ; une analyse pédagogique ne remplace pas un avis juridique." },
      { title: "Au Maroc", text: "La CNDP est l'autorité marocaine chargée de la protection des données personnelles. Il faut examiner les obligations applicables avec des sources juridiques à jour ; aucune citation du texte de loi n'est reproduite ici." },
    ],
    governance: ["Définir qui décide des finalités et moyens.", "Examiner la nécessité, les impacts et les risques pour les personnes.", "Surveiller les demandes, incidents et durées de conservation."],
    management: ["Limiter les champs et les accès.", "Informer les personnes selon le contexte applicable.", "Traiter et documenter les demandes selon les procédures."],
    keyTerms: [
      { term: "Donnée personnelle", definition: "Information se rapportant à une personne identifiée ou identifiable." },
      { term: "Finalité", definition: "Raison précise pour laquelle les données sont utilisées." },
      { term: "Minimisation", definition: "Ne recueillir que les données nécessaires à la finalité définie." },
    ],
    references: [
      { name: "CNDP (Maroc)", kind: "Autorité publique", role: "Autorité marocaine de protection des données personnelles ; vérifier directement les démarches applicables." },
      { name: "Loi 09-08 (Maroc)", kind: "Loi", role: "Cadre légal marocain relatif à la protection des personnes physiques à l'égard du traitement des données à caractère personnel. Consulter le texte officiel à jour." },
    ],
    before: ["Un formulaire demande des données « au cas où ».", "Les fichiers sont envoyés à des destinataires non définis.", "Personne ne sait quand supprimer les anciennes données."],
    after: ["Chaque champ répond à une finalité annoncée.", "Les destinataires et accès sont limités.", "Une règle définit la durée et les demandes à traiter."],
    caseStudy: { organisation: "Clinique des Orangers (simulation)", sector: "Santé", context: "Un formulaire d'inscription demande la profession des parents et une copie de pièce d'identité sans raison documentée.", problem: "Les données sont sensibles et plusieurs employés reçoivent le fichier complet.", decisions: ["Le responsable métier documente la finalité de chaque champ.", "Il retire les champs non nécessaires et limite l'accès aux personnes habilitées.", "Il vérifie les obligations applicables et décrit une durée de conservation."], outcome: "Le formulaire ne recueille que le nécessaire et les destinataires savent quoi faire des données.", takeaway: "La vie privée se conçoit dès le besoin, avant la création du formulaire." },
    game: { title: "Le formulaire trop curieux", role: "Responsable produit", intro: "Une équipe veut lancer rapidement un formulaire qui collecte plusieurs informations personnelles.", steps: [
      { id: "collect", situation: "Un champ facultatif n'a pas d'usage défini. Que proposes-tu ?", choices: [
        { id: "remove", label: "Retirer le champ jusqu'à ce qu'une finalité nécessaire soit établie", consequence: "Moins de données réduit l'exposition et simplifie l'information.", score: 2 },
        { id: "optional", label: "Le garder sans expliquer pourquoi il est demandé", consequence: "Le rendre facultatif ne clarifie pas l'usage ni la nécessité.", score: 0 },
        { id: "archive", label: "Le conserver indéfiniment pour un usage futur", consequence: "Une collecte sans limite crée un risque durable.", score: 0 },
      ] },
      { id: "access", situation: "Le formulaire est approuvé. Qui reçoit les réponses ?", choices: [
        { id: "limited", label: "Les personnes dont le rôle exige ces informations", consequence: "L'accès est aligné sur le besoin et peut être révisé.", score: 2 },
        { id: "all", label: "Toute l'équipe pour faciliter les échanges", consequence: "La diffusion dépasse potentiellement le besoin.", score: 0 },
        { id: "vendor", label: "Un fournisseur non évalué afin de gagner du temps", consequence: "Le partage doit être examiné et encadré avant d'avoir lieu.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "risques", title: "Gouvernance et gestion des risques", shortTitle: "Risques", icon: "scale",
    summary: "Rendre visibles les incertitudes et choisir des réponses proportionnées aux objectifs.",
    analogy: "Comme vérifier la météo et l'état d'un pont avant d'organiser un voyage scolaire.",
    importance: ["On ne peut pas éliminer toute incertitude ; on peut éviter d'être surpris.", "Une décision de risque doit avoir un propriétaire et être revue."],
    sections: [
      { title: "Du risque à la décision", text: "Un risque est un effet possible de l'incertitude sur un objectif. Décrire le contexte, la cause, l'événement et la conséquence rend le scénario discutable plutôt que vague." },
      { title: "Estimer sans fausse précision", text: "L'équipe peut comparer vraisemblance et impact avec une échelle définie. Une couleur rouge n'est pas une mesure exacte : il faut documenter les hypothèses et distinguer le risque brut du risque après mesures." },
      { title: "Répondre et accepter", text: "Les réponses courantes sont éviter, réduire, partager ou accepter. L'acceptation doit revenir à une personne ayant l'autorité appropriée, être justifiée et être réexaminée si le contexte change." },
    ],
    governance: ["Définir le niveau de risque que l'organisation accepte.", "Décider quels risques dépassent les seuils convenus.", "Suivre les risques importants et les réponses en retard."],
    management: ["Identifier les scénarios et les contrôles existants.", "Évaluer les changements et tenir un registre à jour.", "Mettre en œuvre les réponses et vérifier leur effet."],
    keyTerms: [
      { term: "Appétit pour le risque", definition: "Type et niveau de risque qu'une organisation est prête à accepter pour poursuivre ses objectifs." },
      { term: "Risque résiduel", definition: "Risque qui reste après l'application des mesures retenues." },
      { term: "Propriétaire du risque", definition: "Personne chargée de surveiller un risque et de coordonner sa réponse." },
    ],
    references: [{ name: "ISO 31000", kind: "Norme ISO", role: "Référence de management des risques ; consulter une source officielle pour le texte exact. Les principes sont résumés sans citation." }],
    before: ["Les risques sont décrits comme « moyen » sans explication.", "Une liste existe sans propriétaire ni échéance.", "Une mesure est considérée efficace sans vérification."],
    after: ["Chaque scénario relie cause, événement et impact.", "Une réponse a un responsable, une date et un seuil.", "Le risque résiduel est accepté ou traité par la bonne autorité."],
    caseStudy: { organisation: "Coopérative Atlas (simulation)", sector: "Agroalimentaire", context: "Le seul ordinateur contenant les commandes tombe en panne en période de livraison.", problem: "La sauvegarde n'a pas été testée et le responsable du risque n'est pas identifié.", decisions: ["Le responsable métier estime l'impact sur les livraisons et identifie les dépendances.", "L'équipe teste une restauration et met en place une copie protégée.", "La direction accepte le risque résiduel documenté et vérifie la mesure chaque trimestre."], outcome: "Les commandes peuvent être restaurées et une personne sait quand réexaminer le risque.", takeaway: "Le registre est utile quand il déclenche une décision et un suivi." },
    game: { title: "Le risque accepté", role: "Membre du comité des risques", intro: "Une mesure de sécurité prend du retard alors que le risque augmente.", steps: [
      { id: "owner", situation: "Un risque élevé n'a pas de propriétaire. Quelle action prends-tu ?", choices: [
        { id: "assign", label: "Nommer un responsable et une date de décision", consequence: "La responsabilité et le prochain contrôle deviennent explicites.", score: 2 },
        { id: "color", label: "Changer sa couleur dans le tableau de bord", consequence: "Le risque ne change pas parce que son étiquette change.", score: 0 },
        { id: "ignore", label: "Le retirer du registre faute de responsable", consequence: "L'organisation perd la visibilité sans réduire l'exposition.", score: 0 },
      ] },
      { id: "response", situation: "Le traitement complet exige un mois de plus.", choices: [
        { id: "temporary", label: "Appliquer une mesure temporaire et faire accepter le résiduel par l'autorité compétente", consequence: "Le risque temporaire est réduit et assumé par la bonne personne.", score: 2 },
        { id: "assume", label: "Laisser l'équipe accepter le risque sans autorité définie", consequence: "La décision peut dépasser le mandat de l'équipe.", score: 0 },
        { id: "hide", label: "Retarder la communication jusqu'au prochain audit", consequence: "Les décideurs ne peuvent pas arbitrer à temps.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "continuite", title: "Gouvernance et continuité des activités", shortTitle: "Continuité", icon: "lifebuoy",
    summary: "Préparer les services prioritaires à continuer ou à reprendre après une perturbation.",
    analogy: "Comme préparer une solution de repli avant une fermeture imprévue de la route principale.",
    importance: ["Un incident majeur révèle les dépendances oubliées.", "La restauration doit être testée, pas seulement promise."],
    sections: [
      { title: "Continuer ce qui est essentiel", text: "La continuité identifie les activités prioritaires, les ressources nécessaires, les dépendances et les solutions de repli. Elle inclut les personnes, locaux, fournisseurs, données et communications, pas seulement les serveurs." },
      { title: "Deux objectifs de reprise", text: "Le RTO (objectif de délai de reprise) exprime le temps cible pour reprendre une activité. Le RPO (objectif de point de reprise) indique la quantité de données ou de temps que l'organisation peut perdre. Les cibles doivent être décidées selon l'impact." },
      { title: "Préparer et exercer", text: "Une analyse d'impact métier hiérarchise les activités et leurs dépendances. Les exercices vérifient si les rôles comprennent le plan et révèlent ce qui manque ; un plan non testé offre peu de preuve de préparation." },
    ],
    governance: ["Classer les activités et approuver leurs objectifs de reprise.", "Définir le budget et les dépendances critiques.", "Examiner les résultats d'exercices et les écarts."],
    management: ["Maintenir les procédures de reprise.", "Organiser et documenter les exercices.", "Restaurer les données et informer les équipes."],
    keyTerms: [
      { term: "PCA", definition: "Plan de continuité d'activité qui organise les mesures pour maintenir ou reprendre les activités prioritaires." },
      { term: "RTO", definition: "Délai cible dans lequel une activité ou un service devrait être rétabli." },
      { term: "RPO", definition: "Point de reprise qui borne la perte de données acceptable dans le temps." },
    ],
    references: [{ name: "ISO 22301", kind: "Norme ISO", role: "Référence pour les systèmes de management de la continuité d'activité ; résumé pédagogique, sans citation du texte." }],
    before: ["Une panne coupe tout le service sans procédure de secours.", "Les équipes pensent que la sauvegarde suffit à reprendre.", "Aucun exercice ne vérifie les rôles ou les délais."],
    after: ["Les activités essentielles et leurs seuils sont décidés.", "Les plans couvrent personnes, données et fournisseurs.", "Un exercice mesuré produit des actions d'amélioration."],
    caseStudy: { organisation: "Banque de quartier Safa (simulation)", sector: "Finance", context: "Une inondation rend inaccessible le bureau où se trouvent les équipes et leur équipement.", problem: "Les contacts d'urgence sont imprimés dans le bureau et la restauration n'a jamais été simulée.", decisions: ["La direction active le plan et vérifie les personnes.", "L'équipe rejoint un site de repli et restaure les données depuis une sauvegarde testée.", "Après l'exercice, elle déplace la liste d'urgence vers un emplacement protégé."], outcome: "Le scénario révèle un point faible et l'organisation peut suivre sa correction.", takeaway: "Le plan de continuité est un dispositif vivant, appris et amélioré." },
    game: { title: "Plus d'accès au siège", role: "Coordinateur de continuité", intro: "Une panne électrique bloque les bureaux le jour de la clôture comptable.", steps: [
      { id: "activate", situation: "Les équipes ne peuvent pas rejoindre leur lieu de travail.", choices: [
        { id: "plan", label: "Activer la procédure et vérifier les équipes et activités prioritaires", consequence: "La réponse protège les personnes et se concentre sur l'essentiel.", score: 2 },
        { id: "wait", label: "Attendre plusieurs heures que le courant revienne", consequence: "La situation et les dépendances restent sans coordination.", score: 0 },
        { id: "everyone", label: "Demander à tous d'utiliser leur ordinateur personnel", consequence: "Les accès et la sécurité des données ne sont pas contrôlés.", score: 0 },
      ] },
      { id: "test", situation: "Le service est revenu après intervention.", choices: [
        { id: "review", label: "Faire un retour d'expérience et mettre à jour le plan", consequence: "L'incident améliore la préparation future.", score: 2 },
        { id: "forget", label: "Ranger le plan jusqu'au prochain incident", consequence: "Les faiblesses révélées restent en place.", score: 0 },
        { id: "claim", label: "Annoncer que la continuité est garantie pour toujours", consequence: "Aucun plan ne garantit qu'une perturbation ne surviendra jamais.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "qualite-performance", title: "Gouvernance de la qualité et des performances des SI", shortTitle: "Qualité & performance", icon: "gauge",
    summary: "Définir une qualité mesurable et améliorer les résultats perçus par les utilisateurs.",
    analogy: "Comme évaluer un trajet par sa durée et sa sécurité, pas seulement par la puissance du moteur.",
    importance: ["Un indicateur sans objectif ni seuil peut donner une impression trompeuse.", "La qualité est une caractéristique d'usage, pas uniquement une vérification finale."],
    sections: [
      { title: "Définir la qualité", text: "La qualité dépend du besoin : un service peut devoir être fiable, accessible, sûr, maintenable ou facile à utiliser. Il faut décrire le contexte et les critères observables avant d'évaluer." },
      { title: "Choisir des indicateurs utiles", text: "Un KPI (indicateur clé de performance) suit un résultat important pour l'objectif. Chaque mesure précise sa formule, sa source, sa fréquence, son responsable et son seuil d'action. Mesurer l'activité n'est pas la même chose que mesurer la valeur." },
      { title: "Améliorer sans tricher", text: "Les équipes utilisent les retours, incidents et mesures pour trouver une cause et tester une amélioration. Un indicateur seul ne prouve pas qu'un service est satisfaisant ou conforme." },
    ],
    governance: ["Définir les objectifs et seuils importants.", "Examiner les tendances, compromis et risques.", "Prioriser les améliorations selon l'effet utilisateur."],
    management: ["Collecter des mesures fiables et traçables.", "Analyser les écarts et rechercher des causes.", "Tester les changements et partager le résultat."],
    keyTerms: [
      { term: "KPI", definition: "Indicateur suivi parce qu'il éclaire un objectif ou une performance importante." },
      { term: "SLA", definition: "Engagement convenu sur le niveau de service et la manière de le mesurer." },
      { term: "Satisfaction", definition: "Perception des utilisateurs par rapport à leurs attentes et à leur expérience." },
    ],
    references: [
      { name: "ISO 9001", kind: "Norme ISO", role: "Référence de management de la qualité ; aucun texte propriétaire n'est cité ici." },
      { name: "ITIL", kind: "Guide de bonnes pratiques", role: "Comprend des pratiques d'amélioration des services IT." },
    ],
    before: ["Le tableau de bord montre seulement le nombre de tickets.", "Les équipes optimisent les chiffres plutôt que l'expérience.", "Les mêmes causes de dégradation reviennent."],
    after: ["Les indicateurs sont liés à un objectif et à une formule.", "Les retours utilisateurs complètent les mesures techniques.", "Les améliorations sont suivies jusqu'à leur effet observé."],
    caseStudy: { organisation: "Université Al Qalam (simulation)", sector: "Éducation", context: "Le tableau de bord affiche 99 % de disponibilité mais des étudiants perdent leurs inscriptions.", problem: "Les vérifications de disponibilité ignorent la fonction de validation des formulaires.", decisions: ["L'équipe ajoute un scénario de test de bout en bout.", "Le service propriétaire définit un seuil et vérifie les résultats chaque semaine.", "Une cause commune est corrigée et la satisfaction des étudiants est recueillie."], outcome: "La mesure reflète mieux la tâche réellement nécessaire.", takeaway: "La qualité se mesure du point de vue du résultat attendu, avec des données fiables." },
    game: { title: "Le KPI flatteur", role: "Responsable qualité", intro: "Le tableau de bord est au vert, mais des utilisateurs abandonnent leur démarche.", steps: [
      { id: "measure", situation: "La disponibilité serveur est bonne. Quelle vérification ajoutes-tu ?", choices: [
        { id: "journey", label: "Tester la démarche complète comme la réalisent les utilisateurs", consequence: "La mesure couvre la capacité à obtenir le résultat voulu.", score: 2 },
        { id: "more", label: "Ajouter encore deux chiffres sans objectif défini", consequence: "Plus d'indicateurs ne signifie pas plus de compréhension.", score: 0 },
        { id: "ignore", label: "Ignorer les retours puisque le serveur est disponible", consequence: "Une mesure technique ne répond pas au problème d'usage.", score: 0 },
      ] },
      { id: "action", situation: "Un indicateur fiable passe sous son seuil.", choices: [
        { id: "owner", label: "Nommer un responsable, analyser l'écart et suivre une action", consequence: "Le seuil entraîne une décision suivie.", score: 2 },
        { id: "hide", label: "Retirer l'indicateur du tableau de bord", consequence: "L'écart disparaît de la vue, pas de l'expérience.", score: 0 },
        { id: "target", label: "Modifier la cible après coup pour afficher du vert", consequence: "La cible perd son rôle de signal d'action.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "cycle-de-vie-logiciel", title: "Gouvernance du développement et du cycle de vie des logiciels", shortTitle: "Cycle logiciel", icon: "code",
    summary: "Piloter un logiciel depuis l'idée jusqu'au retrait, en équilibrant valeur, qualité, sécurité et coût.",
    analogy: "Comme concevoir un pont, l'inspecter pendant son usage et planifier sa maintenance et son remplacement.",
    importance: ["Un logiciel sans responsable ou plan de retrait peut devenir un risque caché.", "La qualité et la sécurité se construisent tout au long du cycle."],
    sections: [
      { title: "Penser le cycle complet", text: "Le cycle de vie comprend besoin, conception, développement ou acquisition, tests, mise en service, maintenance et retrait. L'équipe anticipe les données à migrer, les utilisateurs à informer et les accès à fermer en fin de vie." },
      { title: "Contrôler le changement", text: "La revue de code, les tests, la séparation des environnements et une mise en production autorisée réduisent les erreurs. Le niveau de preuve doit être proportionné à l'impact du changement." },
      { title: "Agile ne veut pas dire sans contrôle", text: "Une livraison fréquente peut améliorer le retour utilisateur si l'équipe garde une traçabilité adaptée, teste les risques et permet un retour arrière. Une méthode décrit comment organiser le travail ; elle ne remplace pas les responsabilités." },
    ],
    governance: ["Approuver le besoin, le budget et le propriétaire du logiciel.", "Fixer les critères de mise en service et de retrait.", "Examiner les risques, la dette technique et la valeur livrée."],
    management: ["Concevoir, développer ou acquérir le produit.", "Tester et documenter chaque changement significatif.", "Maintenir le logiciel et planifier sa fin de vie."],
    keyTerms: [
      { term: "SDLC", definition: "Cycle de vie du développement logiciel, de la conception à la maintenance et au retrait." },
      { term: "Dette technique", definition: "Coût futur créé par des raccourcis ou choix techniques qui compliquent les changements." },
      { term: "Déploiement", definition: "Mise à disposition d'une version dans un environnement cible." },
    ],
    references: [
      { name: "ISO/IEC 12207", kind: "Norme ISO", role: "Référence de processus de cycle de vie logiciel ; notions résumées sans citation du texte." },
      { name: "DevSecOps", kind: "Pratique", role: "Approche intégrant développement, exploitation et sécurité au fil des changements." },
    ],
    before: ["Un changement arrive en production sans test utile.", "Personne n'est chargé d'accepter le risque métier.", "Un ancien outil reste actif sans maintenance planifiée."],
    after: ["Les critères de test suivent les risques du changement.", "Un responsable valide la mise en service.", "La maintenance et le retrait font partie du plan produit."],
    caseStudy: { organisation: "Agence de réservation Rihla (simulation)", sector: "Tourisme", context: "Une nouvelle version du site améliore l'affichage mais casse la confirmation de réservation.", problem: "Le test vérifiait seulement que les pages se chargeaient.", decisions: ["Le propriétaire métier ajoute un scénario complet de réservation aux critères d'acceptation.", "L'équipe prépare un retour arrière et teste l'intégration avec le paiement.", "Après livraison, elle observe les erreurs et met à jour le plan de test."], outcome: "La livraison suivante inclut les parcours critiques et un mécanisme de reprise.", takeaway: "La qualité du logiciel dépend de contrôles adaptés au risque, à chaque étape." },
    game: { title: "Le changement pressé", role: "Responsable de mise en production", intro: "Une correction urgente doit être publiée avant une période de forte activité.", steps: [
      { id: "test", situation: "Le correctif n'a testé que l'écran modifié.", choices: [
        { id: "critical", label: "Vérifier les parcours métier touchés et garder un retour arrière", consequence: "Le contrôle vise l'impact réel sans bloquer toute amélioration.", score: 2 },
        { id: "ship", label: "Publier sans test, puisque la correction semble petite", consequence: "Une petite modification peut affecter un parcours critique.", score: 0 },
        { id: "delay", label: "Retarder toutes les mises à jour pendant un an", consequence: "Éviter tous les changements laisse aussi les défauts et risques en place.", score: 0 },
      ] },
      { id: "retire", situation: "Le produit sera remplacé l'année prochaine.", choices: [
        { id: "plan", label: "Planifier la migration, les données, les accès et le retrait", consequence: "La fin de vie est gérée comme une étape du produit.", score: 2 },
        { id: "switch", label: "Éteindre l'ancien service sans prévenir les utilisateurs", consequence: "Des données et dépendances utiles peuvent être perdues.", score: 0 },
        { id: "keep", label: "Garder les deux outils indéfiniment", consequence: "Les coûts et les surfaces de risque se cumulent.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "donnees-dama", title: "Gouvernance des données — DAMA-DMBOK", shortTitle: "Données · DAMA", icon: "database",
    summary: "Clarifier qui définit, protège et améliore les données utilisées pour prendre des décisions.",
    analogy: "Comme tenir un catalogue de bibliothèque : un nom cohérent, un responsable et une règle de prêt.",
    importance: ["Une donnée incohérente entraîne des décisions incohérentes.", "Les données ont un cycle de vie et nécessitent des rôles au-delà des équipes IT."],
    sections: [
      { title: "Gouverner les données", text: "La gouvernance des données définit les décisions, rôles, règles et mécanismes de contrôle liés aux données. Les propriétaires métier fixent le sens et l'usage attendu ; les gestionnaires de données aident à maintenir définitions et qualité." },
      { title: "DAMA-DMBOK", text: "Le DAMA-DMBOK est un guide de connaissances de la gestion des données publié par DAMA International. Il décrit des domaines de connaissance ; ce n'est ni une loi, ni une norme ISO, ni un cadre prescriptif unique, ni un programme de certification." },
      { title: "Qualité et métadonnées", text: "Les dimensions de qualité incluent l'exactitude, la complétude, la cohérence, l'actualité et l'unicité. Les métadonnées expliquent la signification, l'origine et les règles d'une donnée." },
    ],
    governance: ["Définir les propriétaires et règles de décision.", "Approuver les définitions et usages partagés.", "Revoir les problèmes de qualité et les risques de données."],
    management: ["Documenter les jeux de données et leur origine.", "Nettoyer, intégrer et protéger les données.", "Mesurer la qualité et traiter les anomalies."],
    keyTerms: [
      { term: "DAMA-DMBOK", definition: "Guide de connaissances de la gestion des données publié par DAMA International ; il n'est pas une loi ni une norme ISO." },
      { term: "Métadonnée", definition: "Information qui décrit une donnée, son sens, son origine ou ses règles." },
      { term: "Data steward", definition: "Personne qui aide à appliquer les règles et à maintenir la qualité des données d'un domaine." },
    ],
    references: [{ name: "DAMA-DMBOK", kind: "Guide de bonnes pratiques", role: "Organise les domaines de gestion des données ; guide de connaissances non prescriptif, non loi et pas certification." }],
    before: ["Deux tableaux attribuent des sens différents au même mot.", "Les corrections ne sont pas suivies jusqu'à leur source.", "Aucun responsable métier ne tranche les définitions."],
    after: ["Un dictionnaire documente les termes et responsables.", "La provenance des données aide à corriger les causes.", "Des règles de qualité sont définies pour les usages clés."],
    caseStudy: { organisation: "Groupe scolaire Nour (simulation)", sector: "Éducation", context: "Deux services publient des nombres d'inscrits différents dans leurs rapports.", problem: "L'un compte les préinscriptions et l'autre les dossiers validés, mais ils utilisent le même libellé.", decisions: ["Les responsables métier définissent les deux termes.", "Le gestionnaire de données documente les sources et les règles de calcul.", "Les rapports affichent la date, la définition et le propriétaire."], outcome: "Les lecteurs comprennent pourquoi les chiffres diffèrent et quel indicateur convient.", takeaway: "Une donnée de qualité a un sens partagé, une source et un responsable." },
    game: { title: "Quel chiffre est vrai ?", role: "Responsable de la qualité des données", intro: "Deux rapports affichent un nombre différent d'étudiants inscrits.", steps: [
      { id: "define", situation: "Les équipes utilisent le même libellé sans la même définition.", choices: [
        { id: "dictionary", label: "Documenter la définition, la source et le calcul de chaque indicateur", consequence: "Le désaccord devient explicable et les comparaisons deviennent valides.", score: 2 },
        { id: "average", label: "Faire la moyenne des deux chiffres", consequence: "La moyenne ne répare pas des définitions différentes.", score: 0 },
        { id: "select", label: "Choisir le chiffre le plus grand pour le rapport public", consequence: "Le choix favorise un résultat sans clarifier sa signification.", score: 0 },
      ] },
      { id: "owner", situation: "Une anomalie revient chaque mois.", choices: [
        { id: "assign", label: "Nommer un responsable métier et suivre la cause à la source", consequence: "La correction est reliée au processus qui crée la donnée.", score: 2 },
        { id: "patch", label: "Corriger le fichier à la main sans conserver de trace", consequence: "L'anomalie risque de revenir et la correction n'est pas traçable.", score: 0 },
        { id: "dmbok", label: "Considérer le guide DAMA comme une loi qui tranche", consequence: "Un guide de connaissances n'est ni une loi ni une autorité juridique.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "management-de-projet", title: "Gouvernance et management de projet", shortTitle: "Projets", icon: "kanban",
    summary: "Choisir les projets qui servent la stratégie et livrer avec des décisions et des responsabilités claires.",
    analogy: "Comme choisir les chantiers d'une ville avant d'envoyer les équipes construire chaque rue.",
    importance: ["Le succès n'est pas seulement le respect du délai : il faut aussi un résultat utile.", "Des points de décision évitent de poursuivre un projet devenu inutile."],
    sections: [
      { title: "Portefeuille ou projet ?", text: "Le portefeuille aide à choisir et équilibrer les investissements. Un projet est temporaire et produit un résultat déterminé. La gouvernance du portefeuille décide pourquoi et quoi financer ; le management de projet planifie comment livrer." },
      { title: "Responsabilités", text: "Le sponsor porte la justification et les décisions de niveau approprié. Le chef de projet coordonne les activités, échéances et risques. Les utilisateurs valident si le résultat répond au besoin." },
      { title: "Apprendre en livrant", text: "Les jalons, budgets, risques et critères d'acceptation rendent l'avancement observable. Si le besoin change, l'équipe examine l'effet avant de modifier le périmètre." },
    ],
    governance: ["Sélectionner selon la valeur, les risques et la capacité.", "Nommer un sponsor et approuver les jalons de décision.", "Arrêter ou réorienter si la justification ne tient plus."],
    management: ["Planifier les livrables et dépendances.", "Coordonner l'équipe et tenir le registre de risques.", "Suivre les changements et valider les résultats."],
    keyTerms: [
      { term: "Sponsor", definition: "Responsable qui défend la justification et aide à prendre les décisions du projet." },
      { term: "Jalon", definition: "Point de contrôle où l'on examine un résultat ou une décision importante." },
      { term: "Périmètre", definition: "Travail et résultats inclus dans le projet, avec leurs limites explicites." },
    ],
    references: [
      { name: "PMBOK", kind: "Guide de bonnes pratiques", role: "Guide de connaissances en management de projet, publié par le PMI." },
      { name: "PRINCE2", kind: "Méthode", role: "Méthode de management de projet qui définit une organisation et des pratiques de contrôle." },
    ],
    before: ["Des projets démarrent sans problème métier défini.", "Les retards sont annoncés une fois qu'ils sont inévitables.", "Le périmètre augmente sans arbitrage explicite."],
    after: ["Une justification et des critères de succès précèdent le financement.", "Des jalons détectent rapidement les écarts.", "Un responsable autorise les changements importants."],
    caseStudy: { organisation: "Ville de Tamesna (simulation)", sector: "Services publics", context: "Une équipe doit digitaliser les demandes de rendez-vous en six mois.", problem: "Le périmètre grandit à chaque réunion et le budget reste inchangé.", decisions: ["Le sponsor classe les fonctions indispensables et repousse les options.", "L'équipe montre un premier parcours aux agents et recueille leurs retours.", "Le comité réévalue le coût et le bénéfice avant de financer la prochaine étape."], outcome: "Une première version répond à un besoin défini sans engager aveuglément tout le budget.", takeaway: "La gouvernance contrôle la justification ; le management organise le travail." },
    game: { title: "Encore une demande", role: "Sponsor de projet", intro: "À mi-parcours, un utilisateur demande une fonction supplémentaire pour respecter une règle métier.", steps: [
      { id: "scope", situation: "La demande peut affecter délai et budget.", choices: [
        { id: "impact", label: "Évaluer les effets puis faire arbitrer par le responsable désigné", consequence: "La modification est décidée avec ses compromis visibles.", score: 2 },
        { id: "yes", label: "Ajouter la fonction sans en parler à l'équipe", consequence: "Le plan devient faux et les dépendances peuvent être oubliées.", score: 0 },
        { id: "no", label: "Refuser toutes les demandes, même celles qui changent l'objectif", consequence: "Un projet doit savoir réexaminer une hypothèse importante.", score: 0 },
      ] },
      { id: "gate", situation: "Un jalon montre que le bénéfice prévu ne sera pas atteint.", choices: [
        { id: "reassess", label: "Revoir la justification et décider de continuer, ajuster ou arrêter", consequence: "Les fonds restent liés à une valeur attendue actualisée.", score: 2 },
        { id: "continue", label: "Poursuivre car le projet a déjà coûté cher", consequence: "Les dépenses passées ne prouvent pas la valeur future.", score: 0 },
        { id: "hide", label: "Supprimer le jalon du compte rendu", consequence: "Les décideurs perdent le signal nécessaire à l'arbitrage.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "cloud", title: "Gouvernance du cloud computing", shortTitle: "Cloud", icon: "cloud",
    summary: "Choisir et contrôler des services cloud en gardant visibles les responsabilités, coûts et données.",
    analogy: "Comme louer un entrepôt équipé : le fournisseur gère le bâtiment, mais pas toutes les décisions de l'occupant.",
    importance: ["Externaliser l'infrastructure ne transfère pas automatiquement toutes les responsabilités.", "Les coûts à l'usage et la localisation des données doivent être surveillés."],
    sections: [
      { title: "Modèles de service", text: "IaaS fournit des ressources d'infrastructure ; PaaS ajoute une plateforme gérée ; SaaS fournit une application prête à l'emploi. Les responsabilités partagées changent selon le service et le contrat." },
      { title: "Choisir avec un cadre", text: "La décision compare sécurité, localisation, disponibilité, réversibilité, compétences, dépendance fournisseur et coût complet. Un pilote peut vérifier les hypothèses avant une migration importante." },
      { title: "Piloter dans la durée", text: "Les droits, journaux, sauvegardes, quotas et factures demandent un suivi continu. Le fournisseur protège certains composants ; le client reste responsable des configurations et usages qui lui incombent." },
    ],
    governance: ["Définir les services et données autorisés dans le cloud.", "Évaluer le fournisseur, le contrat et la sortie possible.", "Examiner les coûts, incidents et risques concentrés."],
    management: ["Configurer les identités et protections.", "Suivre les consommations, journaux et sauvegardes.", "Tester restauration et réversibilité."],
    keyTerms: [
      { term: "SaaS", definition: "Logiciel accessible en service, géré en grande partie par le fournisseur." },
      { term: "Responsabilité partagée", definition: "Répartition des tâches de sécurité entre fournisseur cloud et client selon le service." },
      { term: "Réversibilité", definition: "Capacité à récupérer les données et à quitter un service sans blocage disproportionné." },
    ],
    references: [{ name: "NIST Cloud Computing", kind: "Modèle", role: "Décrit des caractéristiques et modèles de services cloud ; référence de vocabulaire, pas certification d'organisation." }],
    before: ["Des équipes créent des comptes cloud sans inventaire.", "Les données et sauvegardes sont placées sans analyse.", "La facture augmente sans responsable ni alerte."],
    after: ["Les services et propriétaires sont inventoriés.", "Les règles de données, accès et récupération sont testées.", "Les dépenses suivent des budgets et alertes définis."],
    caseStudy: { organisation: "Agence médias Waha (simulation)", sector: "Médias", context: "Une équipe adopte un stockage cloud pour partager rapidement des vidéos.", problem: "Les liens publics et les factures se multiplient sans gouvernance.", decisions: ["L'agence classe les contenus et désigne un propriétaire.", "Elle limite les partages, active la journalisation et définit une alerte de coût.", "Elle teste l'export des fichiers et vérifie les engagements du fournisseur."], outcome: "Les équipes gardent la rapidité tout en réduisant les partages et coûts non maîtrisés.", takeaway: "Le cloud est un modèle d'exploitation, pas une décharge de responsabilités." },
    game: { title: "La facture surprise", role: "Responsable cloud", intro: "Une facture cloud a doublé après le lancement d'un nouveau projet.", steps: [
      { id: "cost", situation: "L'équipe n'avait défini ni budget ni alerte.", choices: [
        { id: "tag", label: "Attribuer les ressources à un propriétaire et définir budgets et alertes", consequence: "Les coûts deviennent visibles avant qu'ils ne surprennent.", score: 2 },
        { id: "shutdown", label: "Éteindre toutes les ressources de production immédiatement", consequence: "Une réduction précipitée peut interrompre des services importants.", score: 0 },
        { id: "ignore", label: "Attendre le prochain trimestre pour comprendre", consequence: "La dépense continue sans limite ni responsable.", score: 0 },
      ] },
      { id: "data", situation: "Une équipe veut rendre les fichiers publics pour partager plus vite.", choices: [
        { id: "access", label: "Vérifier la classification et créer un partage authentifié adapté", consequence: "Le partage répond au besoin sans rendre l'accès universel.", score: 2 },
        { id: "public", label: "Publier tous les fichiers via un lien sans expiration", consequence: "Un lien permanent peut diffuser des données au-delà du besoin.", score: 0 },
        { id: "ban", label: "Interdire tous les services cloud sans examiner le cas", consequence: "Une interdiction générale n'évalue pas le risque ni l'alternative.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "intelligence-artificielle", title: "Gouvernance de l'intelligence artificielle", shortTitle: "Intelligence artificielle", icon: "brain",
    summary: "Encadrer les usages de l'IA selon leurs impacts, risques, données et possibilités de contrôle humain.",
    analogy: "Comme confier une recommandation à un assistant, sans lui déléguer automatiquement la décision finale.",
    importance: ["Un résultat plausible peut être faux, biaisé ou mal expliqué.", "Le risque dépend de l'usage réel et des personnes concernées."],
    sections: [
      { title: "Décrire l'usage", text: "Avant de choisir un modèle, l'organisation précise la tâche, les utilisateurs, les données, les personnes affectées et les conséquences d'une erreur. Un assistant qui résume un texte n'a pas le même impact qu'un système qui refuse automatiquement une prestation." },
      { title: "Contrôler le cycle de vie", text: "La gouvernance couvre sélection ou conception, données, validation, déploiement, suivi, incident et retrait. Les tests incluent qualité, sécurité, biais pertinents et limites connues." },
      { title: "Garder une supervision adaptée", text: "Une personne compétente doit pouvoir comprendre les limites, vérifier les cas sensibles et intervenir lorsque l'impact l'exige. Une revue humaine symbolique, sans temps ni pouvoir d'annulation, ne constitue pas un contrôle efficace." },
    ],
    governance: ["Autoriser les usages selon le risque et leur finalité.", "Définir les responsabilités, critères de test et supervision.", "Examiner les incidents et arrêter un usage dangereux."],
    management: ["Inventorier modèles, données et fournisseurs.", "Tester les résultats et surveiller les dérives.", "Informer les utilisateurs et traiter les retours."],
    keyTerms: [
      { term: "Biais", definition: "Déviation systématique qui peut défavoriser certains groupes ou conduire à des résultats injustes." },
      { term: "Dérive", definition: "Changement des données ou résultats du système au fil du temps, qui dégrade sa performance." },
      { term: "Supervision humaine", definition: "Contrôle par une personne ayant la compétence et l'autorité d'intervenir." },
    ],
    references: [
      { name: "NIST AI RMF", kind: "Cadre de référence", role: "Cadre volontaire pour organiser la gestion des risques liés à l'IA." },
      { name: "ISO/IEC 42001", kind: "Norme ISO", role: "Norme relative à un système de management de l'IA ; résumé sans citation du texte." },
    ],
    before: ["Un outil d'IA est acheté avant de définir son usage.", "Les utilisateurs ignorent quand une réponse est incertaine.", "Aucune mesure ne détecte une dégradation des résultats."],
    after: ["Chaque usage a un propriétaire et une évaluation proportionnée.", "Les limites sont communiquées et les cas sensibles vérifiés.", "Un suivi permet de suspendre ou de corriger le système."],
    caseStudy: { organisation: "Service de stages Anfa (simulation)", sector: "Éducation", context: "Une équipe utilise un outil IA pour classer les dossiers de stages reçus.", problem: "Les critères sont opaques et les dossiers mal numérisés obtiennent de moins bons scores.", decisions: ["L'équipe suspend les décisions automatiques et compare les résultats par type de dossier.", "Les responsables valident des critères explicables et un recours humain.", "Un pilote limité mesure les erreurs avant toute reprise."], outcome: "L'outil peut aider au tri sans devenir le décideur invisible.", takeaway: "Un usage d'IA se gouverne par sa finalité et son impact, non par l'étiquette du modèle." },
    game: { title: "Le classement automatique", role: "Responsable d'un service de recrutement", intro: "Un outil IA classe des candidatures avant que les recruteurs les lisent.", steps: [
      { id: "pause", situation: "Une candidate signale que son dossier complet a reçu un mauvais score.", choices: [
        { id: "review", label: "Suspendre la décision, examiner le cas et mesurer les erreurs", consequence: "Une personne garde la capacité d'intervenir et l'équipe cherche la cause.", score: 2 },
        { id: "trust", label: "Faire confiance au score parce qu'il est calculé par l'outil", consequence: "Un résultat automatique n'est pas une preuve d'exactitude.", score: 0 },
        { id: "hide", label: "Masquer la contestation dans le rapport mensuel", consequence: "Les personnes affectées ne peuvent pas être protégées.", score: 0 },
      ] },
      { id: "approve", situation: "L'équipe veut réactiver le classement.", choices: [
        { id: "pilot", label: "Tester les erreurs et prévoir une revue humaine avant toute décision", consequence: "La reprise repose sur des critères mesurables et un contrôle réel.", score: 2 },
        { id: "fast", label: "Réactiver le système pour traiter le volume plus vite", consequence: "La vitesse ne corrige pas le risque découvert.", score: 0 },
        { id: "label", label: "Ajouter une étiquette IA sans changer le processus", consequence: "Informer sans pouvoir de contrôle ne réduit pas l'impact.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "maroc-digital-2030", title: "Gouvernance des SI et stratégie Maroc Digital 2030", shortTitle: "Maroc Digital 2030", icon: "flag",
    summary: "Relier les services numériques aux besoins publics, à l'inclusion, à la confiance et à la coordination.",
    analogy: "Comme relier les projets d'une commune à un objectif commun de service accessible aux habitants.",
    importance: ["La transformation numérique concerne les services rendus, pas uniquement les équipements.", "L'inclusion et l'accès doivent être considérés à côté de l'innovation."],
    sections: [
      { title: "Une stratégie publique", text: "Maroc Digital 2030 est une stratégie nationale de transformation numérique. À l'échelle d'un organisme, la gouvernance consiste à relier ses projets et services à des objectifs publics, sans prétendre qu'un projet isolé suffit à démontrer l'alignement." },
      { title: "Passer des objectifs aux services", text: "Un projet public doit identifier ses bénéficiaires, les démarches améliorées, ses dépendances et les mesures d'accessibilité. L'interopérabilité, la sécurité, la protection des données et la qualité du service influencent son utilité." },
      { title: "Suivre les résultats", text: "On peut suivre les délais de démarche, les abandons, les besoins d'assistance et les retours des usagers. Les objectifs chiffrés doivent être cités seulement avec une source officielle vérifiée et son contexte." },
    ],
    governance: ["Relier le projet à un objectif public explicite.", "Identifier les personnes responsables et les groupes concernés.", "Vérifier les résultats, l'accessibilité et les risques."],
    management: ["Concevoir un parcours et le tester avec ses usagers.", "Coordonner les partenaires et dépendances.", "Mesurer les effets réels et traiter les difficultés."],
    keyTerms: [
      { term: "Transformation numérique", definition: "Évolution coordonnée des services, pratiques et capacités grâce aux technologies." },
      { term: "Interopérabilité", definition: "Capacité de systèmes distincts à échanger et utiliser des informations de façon utile." },
      { term: "Inclusion numérique", definition: "Conception et accompagnement permettant à des personnes diverses d'accéder aux services numériques." },
    ],
    references: [
      { name: "Maroc Digital 2030", kind: "Stratégie publique", role: "Stratégie nationale de transformation numérique ; vérifier les documents officiels à jour pour les objectifs détaillés." },
      { name: "Ministère de la Transition numérique", kind: "Autorité publique", role: "Source officielle pour les publications et informations publiques relatives au numérique." },
      { name: "CNDP (Maroc)", kind: "Autorité publique", role: "Autorité de protection des données personnelles au Maroc." },
    ],
    before: ["Le projet mesure le nombre de comptes créés, pas l'accès au service.", "Les besoins d'assistance sont découverts après le lancement.", "Des outils séparés demandent plusieurs fois les mêmes données."],
    after: ["Les objectifs décrivent des résultats utiles aux personnes.", "Des tests d'accessibilité ont lieu avant généralisation.", "Les responsabilités et échanges de données sont définis."],
    caseStudy: { organisation: "Commune Al Wifaq (simulation)", sector: "Administration publique", context: "La commune souhaite proposer en ligne une demande de certificat.", problem: "Des habitants sans téléphone récent ne peuvent pas terminer le parcours et reviennent au guichet.", decisions: ["L'équipe teste le parcours avec des habitants et des agents.", "Elle prévoit un accompagnement et conserve une solution d'assistance.", "Elle suit les demandes abouties et les abandons plutôt que les téléchargements."], outcome: "Le service est amélioré selon des difficultés observées et un indicateur compréhensible.", takeaway: "L'alignement public se voit dans les services et résultats, pas dans un slogan de conformité." },
    game: { title: "Tout en ligne ?", role: "Responsable d'un service communal", intro: "Une démarche publique passe au numérique, mais certaines personnes ne la terminent pas.", steps: [
      { id: "access", situation: "Les abandons sont élevés chez les personnes qui ont besoin d'aide.", choices: [
        { id: "test", label: "Observer le parcours et proposer une assistance accessible", consequence: "Le service s'adapte aux usagers plutôt que de les exclure.", score: 2 },
        { id: "mobile", label: "Supposer que chaque habitant possède un smartphone récent", consequence: "Une hypothèse non vérifiée peut exclure une partie du public.", score: 0 },
        { id: "metric", label: "Compter les visites de la page comme des démarches réussies", consequence: "Une visite ne prouve pas que le service a été obtenu.", score: 0 },
      ] },
      { id: "align", situation: "Le projet veut annoncer son alignement sur la stratégie nationale.", choices: [
        { id: "evidence", label: "Relier un objectif vérifiable à un résultat observé et à une source", consequence: "La communication distingue l'ambition des résultats prouvés.", score: 2 },
        { id: "claim", label: "Promettre une conformité officielle sans validation", consequence: "L'affirmation dépasse les preuves disponibles.", score: 0 },
        { id: "number", label: "Inventer un chiffre simple à mémoriser", consequence: "Un chiffre non vérifié compromet la confiance.", score: 0 },
      ] },
    ] },
  },
  {
    slug: "architecture-entreprise", title: "Gouvernance et architecture d'entreprise", shortTitle: "Architecture d'entreprise", icon: "network",
    summary: "Donner une vue cohérente des métiers, données, applications et technologies pour guider les changements.",
    analogy: "Comme un plan de ville qui relie quartiers, routes, services et réseaux avant les travaux.",
    importance: ["Sans vue d'ensemble, un projet local peut multiplier les doublons.", "Une architecture utile explique les décisions, pas seulement des dessins."],
    sections: [
      { title: "Voir l'entreprise dans son ensemble", text: "L'architecture d'entreprise décrit les capacités métier, processus, informations, applications et technologies, ainsi que leurs relations. Elle aide à comprendre l'existant et à guider une évolution cohérente." },
      { title: "TOGAF et ArchiMate", text: "TOGAF est un cadre et une méthode d'architecture d'entreprise de The Open Group. ArchiMate est un langage de modélisation distinct, utilisé pour représenter des éléments et leurs relations. Le langage et la méthode ne sont pas synonymes." },
      { title: "Décider par principes", text: "Des principes d'architecture comme la réutilisation, l'interopérabilité ou la sécurité guident les solutions. Une exception peut être nécessaire ; elle doit être expliquée, autorisée et suivie." },
    ],
    governance: ["Approuver les principes et trajectoires d'architecture.", "Examiner les exceptions et dépendances majeures.", "Relier investissements et architecture cible."],
    management: ["Cartographier capacités, applications et données.", "Comparer les options et documenter les choix.", "Mettre à jour les vues au rythme des changements."],
    keyTerms: [
      { term: "TOGAF", definition: "Cadre et méthode d'architecture d'entreprise publiés par The Open Group." },
      { term: "ArchiMate", definition: "Langage de modélisation d'architecture d'entreprise, distinct de TOGAF." },
      { term: "Architecture cible", definition: "Description de l'état futur souhaité pour guider les changements." },
    ],
    references: [
      { name: "TOGAF", kind: "Cadre de référence", role: "Cadre et méthode d'architecture d'entreprise publiés par The Open Group." },
      { name: "ArchiMate", kind: "Langage de modélisation", role: "Langage distinct permettant de modéliser les éléments et relations de l'architecture." },
    ],
    before: ["Chaque projet choisit son outil sans connaître les systèmes voisins.", "Des données similaires sont stockées sans définition partagée.", "Les exceptions d'architecture ne sont ni justifiées ni suivies."],
    after: ["Une carte relie capacités métier, systèmes et données.", "Les principes facilitent le choix entre options.", "Les exceptions indiquent leur responsable et leur durée."],
    caseStudy: { organisation: "Groupe de distribution Zayna (simulation)", sector: "Commerce", context: "Deux filiales achètent des outils différents pour gérer les fournisseurs.", problem: "Les mêmes fournisseurs sont enregistrés avec des identifiants incompatibles.", decisions: ["L'architecte cartographie les processus et flux de données.", "Les métiers décident d'une définition et d'un identifiant partagés.", "Le comité accepte une transition progressive et suit les exceptions."], outcome: "Les équipes conservent leurs outils temporaires mais disposent d'une trajectoire commune.", takeaway: "L'architecture met les choix locaux en relation avec l'ensemble de l'entreprise." },
    game: { title: "Encore un outil fournisseur", role: "Membre du comité d'architecture", intro: "Une filiale demande un nouveau système qui recoupe un outil existant.", steps: [
      { id: "assess", situation: "Le besoin métier est réel, mais des données et processus sont déjà partagés.", choices: [
        { id: "map", label: "Comparer capacités, données et intégrations avant de choisir", consequence: "La décision répond au besoin tout en rendant les dépendances visibles.", score: 2 },
        { id: "buy", label: "Acheter sans consulter les autres équipes", consequence: "Une décision locale peut créer un doublon durable.", score: 0 },
        { id: "block", label: "Interdire tout nouvel outil sans examiner le besoin", consequence: "Une architecture sert les décisions, pas l'immobilité.", score: 0 },
      ] },
      { id: "exception", situation: "Une dérogation temporaire est nécessaire.", choices: [
        { id: "record", label: "Documenter le motif, le responsable et la date de réexamen", consequence: "L'exception reste visible et peut être retirée.", score: 2 },
        { id: "ignore", label: "Ne pas enregistrer l'écart pour simplifier le dossier", consequence: "La trajectoire cible ne reflète plus les systèmes réels.", score: 0 },
        { id: "tool", label: "Présenter ArchiMate comme le nom d'une certification ISO", consequence: "C'est un langage de modélisation, pas cette certification.", score: 0 },
      ] },
    ] },
  },
];

export const themes: Theme[] = seeds.map((seed, index) => ({ ...seed, number: index + 1 }));

export const themeBySlug = (slug: string): Theme | undefined =>
  themes.find((theme) => theme.slug === slug);

export function isThemeSlug(value: string): value is ThemeSlug {
  return (THEME_SLUGS as readonly string[]).includes(value);
}
