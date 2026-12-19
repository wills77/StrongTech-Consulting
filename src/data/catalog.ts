import type {
  ArticleItem,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SolutionItem,
} from '../types';

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_tech_network_1797720525858.jpg',
  dataAnalytics: '/src/assets/images/expertise_data_analytics_1797720525951.jpg',
  aiSolutions: '/src/assets/images/expertise_ai_solutions_1797720524885.jpg',
  automation: '/src/assets/images/expertise_automation_1797720526715.jpg',
  portfolioSaas: '/src/assets/images/portfolio_saas_platform_1797720524650.jpg',
  blogStrategy: '/src/assets/images/blog_digital_strategy_1797720527461.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  website: 'strongtechconsulting.org',
  contactEmail: 'willsangeloboussamba@gmail.com',
  phone: '+212 0664162077',
  whatsappNumber: '212664162077',
  linkedinUrl: '',
  githubUrl: 'https://github.com/wills77',
  githubUsername: 'wills77',
  githubAutoSync: true,
  githubLastSyncAt: '',
  locationLabel: 'Casablanca, Maroc',
  mapLat: 33.5731,
  mapLng: -7.5898,
};

export const AGENCY_VALUES = [
  {
    index: '01',
    title: 'Innovation',
    description:
      'Veille continue sur les architectures Data, l’IA générative et l’automatisation pour déployer des réponses actuelles et durables.',
  },
  {
    index: '02',
    title: 'Excellence',
    description:
      'Rigueur d’ingénierie, code maintenable, documentation claire et standards inspirés des grands cabinets internationaux.',
  },
  {
    index: '03',
    title: 'Performance',
    description:
      'Chaque livrable répond à un objectif opérationnel mesurable : réduction du temps manuel, fiabilité des données et rapidité d’exécution.',
  },
  {
    index: '04',
    title: 'Sécurité',
    description:
      'Protection des accès, isolation des données sensibles et gouvernance intégrée dès la conception de chaque solution.',
  },
  {
    index: '05',
    title: 'Accompagnement',
    description:
      'Implication directe de la phase de cadrage jusqu’à l’adoption par vos équipes métiers et le transfert de compétences.',
  },
  {
    index: '06',
    title: 'Intelligence technologique',
    description:
      'Alliance entre vision stratégique, maîtrise des données et pragmatisme technique pour éclairer chaque décision.',
  },
];

export const METHODOLOGY_STEPS = [
  {
    number: '01',
    key: 'discovery',
    title: 'Discovery',
    subtitle: 'Comprendre les besoins et les problématiques',
    description:
      'Entretiens avec la direction et les équipes opérationnelles, cartographie des irritants métiers et formalisation des objectifs prioritaires.',
    deliverables: [
      'Atelier de cadrage stratégique',
      'Cartographie des acteurs et processus clés',
      'Synthèse des enjeux prioritaires',
    ],
  },
  {
    number: '02',
    key: 'analysis',
    title: 'Analysis',
    subtitle: 'Analyser l’existant et identifier les opportunités',
    description:
      'Audit technique et fonctionnel des données, outils et flux actuels afin d’identifier les leviers d’automatisation, de fiabilisation et de création de valeur.',
    deliverables: [
      'Diagnostic de maturité digitale & Data',
      'Inventaire des flux et goulots d’étranglement',
      'Évaluation des risques et prérequis techniques',
    ],
  },
  {
    number: '03',
    key: 'strategy',
    title: 'Strategy',
    subtitle: 'Proposer une stratégie et une solution adaptée',
    description:
      'Conception de l’architecture cible, choix pragmatique de la pile technologique, priorisation par impact et établissement d’une feuille de route réaliste.',
    deliverables: [
      'Architecture fonctionnelle et technique',
      'Feuille de route phasée par lots',
      'Estimation budgétaire et planning prévisionnel',
    ],
  },
  {
    number: '04',
    key: 'implementation',
    title: 'Implementation',
    subtitle: 'Concevoir et déployer la solution',
    description:
      'Développement itératif, intégration API, tests rigoureux de qualité et sécurité, puis mise en production accompagnée de la formation des utilisateurs.',
    deliverables: [
      'Développement et intégrations complètes',
      'Tests d’assurance qualité et validation métier',
      'Documentation technique et sessions de formation',
    ],
  },
  {
    number: '05',
    key: 'optimization',
    title: 'Optimization',
    subtitle: 'Mesurer les résultats et améliorer continuellement',
    description:
      'Suivi des indicateurs d’usage, ajustement des modèles ou workflows selon les retours terrain et amélioration continue pour pérenniser la performance.',
    deliverables: [
      'Revue périodique des indicateurs de performance',
      'Optimisation des requêtes, flux et modèles IA',
      'Plan d’évolution et maintenance évolutive',
    ],
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'data-analytics',
    slug: 'data-analytics',
    order: 1,
    title: 'Data Analytics & Business Intelligence',
    shortTitle: 'Data Analytics & BI',
    category: 'Data & Décision',
    summary:
      'Exploitez et valorisez vos données d’entreprise grâce à des architectures fiables, des tableaux de bord interactifs et des analyses prédictives.',
    description:
      'Nous aidons les organisations à transformer des données dispersées en un patrimoine décisionnel clair et exploitable. De la structuration des sources jusqu’aux dashboards exécutifs automatisés, chaque livrable facilite le pilotage stratégique et opérationnel.',
    prestations: [
      'Collecte et structuration des données',
      'Nettoyage et transformation des données',
      'Analyse de données exploratoire et métier',
      'Création de dashboards interactifs',
      'Reporting automatisé',
      'Business Intelligence',
      'Analyse prédictive',
      'Aide à la décision',
    ],
    technologies: ['Power BI', 'Excel', 'SQL', 'Python', 'PostgreSQL'],
    outcomes: [
      'Vision consolidée et fiable des indicateurs commerciaux et financiers',
      'Réduction du temps consacré à la consolidation manuelle des rapports',
      'Décisions appuyées sur des données structurées plutôt que des estimations',
    ],
    imageKey: 'dataAnalytics',
  },
  {
    id: 'ai-solutions',
    slug: 'ai-solutions',
    order: 2,
    title: 'Artificial Intelligence & AI Solutions',
    shortTitle: 'Intelligence Artificielle',
    category: 'IA & Automatisation Cognitive',
    summary:
      'Intégrez l’intelligence artificielle de façon pragmatique : assistants métiers, IA générative, analyse documentaire et formation des équipes.',
    description:
      'StrongTechConsulting accompagne les entreprises dans l’adoption raisonnée et sécurisée de l’IA. Nous identifions d’abord les cas d’usage réellement pertinents avant de concevoir des assistants professionnels, des workflows documentaires assistés et des solutions personnalisées.',
    prestations: [
      'Audit des opportunités IA',
      'Intégration d’assistants IA métiers',
      'Automatisation intelligente',
      'Chatbots professionnels',
      'Analyse documentaire assistée par IA',
      'IA générative intégrée aux processus',
      'Solutions IA personnalisées',
      'Formation et accompagnement à l’utilisation de l’IA',
    ],
    technologies: ['Gemini API', 'Python', 'RAG', 'API REST', 'TypeScript'],
    outcomes: [
      'Cas d’usage IA qualifiés et alignés sur vos contraintes métier',
      'Traitement accéléré des demandes clients et documents volumineux',
      'Montée en compétence encadrée et responsable de vos équipes',
    ],
    imageKey: 'aiSolutions',
  },
  {
    id: 'digital-transformation',
    slug: 'digital-transformation',
    order: 3,
    title: 'Digital Transformation',
    shortTitle: 'Transformation Digitale',
    category: 'Stratégie & Modernisation',
    summary:
      'Modernisez vos processus métiers et vos systèmes d’information avec une approche progressive centrée sur l’adoption et la performance.',
    description:
      'La transformation digitale dépasse le simple choix d’outils : elle implique de repenser les flux, dématérialiser les processus clés et accompagner les équipes dans le changement. Nous établissons un plan clair et réaliste adapté à votre taille d’organisation.',
    prestations: [
      'Audit de maturité digitale',
      'Digitalisation des processus métiers',
      'Dématérialisation documentaire',
      'Mise en place d’outils numériques',
      'Conseil en stratégie digitale',
      'Optimisation des flux de travail',
      'Accompagnement au changement',
    ],
    technologies: ['Cloud Architecture', 'ERP / CRM', 'Workspace', 'BPMN', 'API'],
    outcomes: [
      'Feuille de route claire et priorisée selon vos capacités d’investissement',
      'Diminution des frictions et ressaisies entre services',
      'Adoption fluide des nouveaux outils par les collaborateurs',
    ],
    imageKey: 'blogStrategy',
  },
  {
    id: 'automation',
    slug: 'automation',
    order: 4,
    title: 'Automation & Workflow',
    shortTitle: 'Automatisation & Workflows',
    category: 'Productivité & Intégration',
    summary:
      'Éliminez les tâches répétitives, synchronisez vos applications et fluidifiez vos opérations grâce à des workflows intelligents et robustes.',
    description:
      'Nous concevons et déployons des scénarios d’automatisation fiables reliant vos outils de facturation, CRM, messagerie et bases de données. Vos équipes se concentrent sur les activités à forte valeur ajoutée pendant que les opérations récurrentes s’exécutent automatiquement.',
    prestations: [
      'Automatisation des processus métiers',
      'Automatisation de la facturation',
      'Automatisation CRM et suivi commercial',
      'Synchronisation des applications',
      'Workflows intelligents conditionnels',
      'Automatisation des rapports périodiques',
      'Intégration API sur mesure',
    ],
    technologies: ['n8n', 'Make', 'Zapier', 'Python', 'API REST'],
    outcomes: [
      'Suppression des tâches de copie manuelle sujettes aux erreurs',
      'Circulation instantanée de l’information entre équipes et logiciels',
      'Traçabilité complète des opérations automatisées',
    ],
    imageKey: 'automation',
  },
  {
    id: 'web-software',
    slug: 'web-software',
    order: 5,
    title: 'Web & Software Development',
    shortTitle: 'Développement Web & SaaS',
    category: 'Ingénierie Logicielle',
    summary:
      'Concevez des sites professionnels, applications web métiers et plateformes SaaS évolutives parfaitement alignées sur vos enjeux.',
    description:
      'De la vitrine institutionnelle haut de gamme à l’application de gestion sur mesure intégrant l’intelligence artificielle, notre équipe conçoit des produits numériques rapides, responsives, sécurisés et conçus pour évoluer avec votre croissance.',
    prestations: [
      'Création de sites web professionnels',
      'Développement d’applications web',
      'Développement de plateformes SaaS',
      'Applications de gestion interne',
      'Applications métiers personnalisées',
      'Intégration de solutions tierces',
      'Développement de solutions basées sur l’IA',
    ],
    technologies: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL'],
    outcomes: [
      'Interfaces ergonomiques adaptées aux ordinateurs, tablettes et mobiles',
      'Architecture propre, modulaire et prête à évoluer',
      'Intégration fluide avec votre écosystème existant',
    ],
    imageKey: 'portfolioSaas',
  },
  {
    id: 'it-cybersecurity',
    slug: 'it-cybersecurity',
    order: 6,
    title: 'IT Consulting & Cybersecurity',
    shortTitle: 'Consulting IT & Cybersécurité',
    category: 'Fiabilité & Sécurité',
    summary:
      'Renforcez la fiabilité, la gouvernance des accès et la résilience de votre environnement informatique face aux risques numériques.',
    description:
      'Nous aidons les dirigeants et responsables informatiques à structurer leur architecture SI, appliquer les bonnes pratiques de sécurité et sensibiliser les équipes aux risques courants afin de protéger durablement l’activité et les données.',
    prestations: [
      'Audit informatique global',
      'Conseil en architecture SI',
      'Sensibilisation à la cybersécurité',
      'Gestion des accès et des droits (IAM / RBAC)',
      'Bonnes pratiques de sécurité opérationnelle',
      'Accompagnement à la sécurisation des systèmes',
    ],
    technologies: ['Zero Trust', 'RBAC / IAM', 'Audit SI', 'HTTPS / TLS', 'Sauvegardes'],
    outcomes: [
      'Cartographie claire des vulnérabilités organisationnelles et techniques',
      'Contrôle strict des accès aux applications et données sensibles',
      'Culture de vigilance partagée au sein de l’organisation',
    ],
    imageKey: 'hero',
  },
];

export const DEFAULT_SOLUTIONS: SolutionItem[] = [
  {
    id: 'sol-bi-suite',
    name: 'Executive BI Dashboard',
    category: 'Business Intelligence',
    description:
      'Tableau de bord de pilotage unifié centralisant les ventes, la trésorerie, les marges et la performance opérationnelle en temps réel.',
    problemSolved:
      'Met fin aux fichiers Excel dispersés, aux erreurs de consolidation et au manque de visibilité immédiate pour la direction.',
    features: [
      'Vues synthétiques ventes, marges et trésorerie',
      'Filtres dynamiques par période, produit ou agence',
      'Alertes sur écarts significatifs',
      'Export structuré PDF et Excel pour comités de direction',
    ],
    technologies: ['Power BI', 'SQL', 'PostgreSQL', 'Python'],
    visualKey: 'dataAnalytics',
    published: true,
  },
  {
    id: 'sol-erp-light',
    name: 'Suite de Gestion d’Entreprise',
    category: 'Gestion & Opérations',
    description:
      'Application web modulaire dédiée aux PME pour piloter clients, devis, facturation, projets et suivi des encaissements.',
    problemSolved:
      'Remplace la gestion fragmentée entre messagerie, tableurs et dossiers papier par un environnement centralisé et traçable.',
    features: [
      'Pipeline commercial et suivi des devis',
      'Édition et archivage structuré des factures',
      'Gestion des accès par rôle utilisateur',
      'Tableau de bord d’activité mensuel',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    visualKey: 'portfolioSaas',
    published: true,
  },
  {
    id: 'sol-stock-pro',
    name: 'Plateforme de Gestion de Stocks',
    category: 'Logistique & Supply',
    description:
      'Outil intelligent de suivi des entrées, sorties, seuils de réapprovisionnement et mouvements multi-entrepôts.',
    problemSolved:
      'Réduit les ruptures imprévues, le surstockage coûteux et les écarts d’inventaire liés aux suivis manuels.',
    features: [
      'Suivi des niveaux de stock par référence',
      'Seuils d’alerte configurables pour réapprovisionnement',
      'Historique complet des mouvements et fournisseurs',
      'Préparation d’inventaire assistée',
    ],
    technologies: ['React', 'TypeScript', 'API REST', 'SQL'],
    visualKey: 'grid-stock',
    published: true,
  },
  {
    id: 'sol-hr-hub',
    name: 'Portail de Gestion RH',
    category: 'Ressources Humaines',
    description:
      'Espace collaboratif centralisant les dossiers collaborateurs, demandes de congés, onboarding et suivi des formations.',
    problemSolved:
      'Simplifie la coordination administrative RH et améliore la transparence des validations pour les managers et collaborateurs.',
    features: [
      'Dossiers employés sécurisés et structurés',
      'Workflows de validation des congés et absences',
      'Suivi des parcours d’intégration (onboarding)',
      'Indicateurs RH consolidés',
    ],
    technologies: ['React', 'TypeScript', 'RBAC', 'Firebase / SQL'],
    visualKey: 'blogStrategy',
    published: true,
  },
  {
    id: 'sol-ai-assistant',
    name: 'Assistant IA d’Entreprise',
    category: 'Intelligence Artificielle',
    description:
      'Assistant conversationnel interne et client connecté à votre base documentaire pour qualifier les demandes et accélérer les réponses.',
    problemSolved:
      'Allège la charge des équipes support et commerciales face aux questions récurrentes et à la recherche documentaire chronophage.',
    features: [
      'Réponses contextualisées sur documents autorisés',
      'Qualification automatique des demandes entrantes',
      'Garde-fous éditoriaux et escalade humaine',
      'Suivi des thématiques fréquemment sollicitées',
    ],
    technologies: ['Gemini API', 'TypeScript', 'Node.js', 'RAG'],
    visualKey: 'aiSolutions',
    published: true,
  },
  {
    id: 'sol-workflow-hub',
    name: 'Hub d’Automatisation Métier',
    category: 'Automatisation',
    description:
      'Orchestrateur de flux automatisés synchronisant formulaires web, CRM, facturation, notifications et reporting hebdomadaire.',
    problemSolved:
      'Supprime les ressaisies répétitives entre applications hétérogènes et sécurise la continuité des processus opérationnels.',
    features: [
      'Synchronisation bidirectionnelle CRM et facturation',
      'Génération et envoi automatique de rapports',
      'Notifications instantanées sur événements critiques',
      'Journalisation claire des exécutions et erreurs',
    ],
    technologies: ['n8n', 'Make', 'Python', 'API REST'],
    visualKey: 'automation',
    published: true,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'demo-bi-distribution',
    title: 'Tableau de Bord Commercial Multi-Agences (Projet de démonstration)',
    domain: 'Data Analytics',
    sector: 'Distribution & Retail',
    description:
      'Modèle de démonstration illustrant la consolidation des ventes, marges et stocks issus de plusieurs points de vente dans une interface de pilotage unique.',
    objectives:
      'Démontrer comment structurer un référentiel de données fiable et fournir aux dirigeants une lecture rapide des performances par région et famille de produits.',
    features: [
      'Modèle de données étoile SQL et scripts de transformation',
      'Vues exécutives chiffre d’affaires, panier moyen et marge',
      'Comparaison dynamique période contre période',
      'Automatisation des exports mensuels',
    ],
    technologies: ['Power BI', 'PostgreSQL', 'SQL', 'Python'],
    results:
      'Projet de démonstration — aucun résultat client chiffré n’est revendiqué tant que le cas réel n’est pas documenté.',
    visualKey: 'dataAnalytics',
    isDemo: true,
    published: true,
  },
  {
    id: 'demo-ai-support',
    title: 'Assistant IA de Qualification & Support Documentaire (Projet de démonstration)',
    domain: 'Intelligence artificielle',
    sector: 'Services B2B',
    description:
      'Prototype fonctionnel d’assistant métier capable de reformuler une demande entrante, orienter vers le bon service et synthétiser les informations requises.',
    objectives:
      'Illustrer une intégration IA prudente, structurée et sécurisée côté serveur, directement reliée au processus de prise de contact commercial.',
    features: [
      'Analyse structurée via Gemini API côté serveur',
      'Sortie JSON typée et recommandation de service',
      'Garde-fous interdisant toute promesse financière non fondée',
      'Pré-remplissage intelligent du formulaire de demande',
    ],
    technologies: ['Gemini API', 'TypeScript', 'Express', 'React'],
    results:
      'Projet de démonstration — testable directement dans la rubrique AI Business Consultant de cette plateforme.',
    visualKey: 'aiSolutions',
    isDemo: true,
    published: true,
  },
  {
    id: 'demo-auto-invoicing',
    title: 'Workflow d’Automatisation Facturation & Relances (Projet de démonstration)',
    domain: 'Automatisation',
    sector: 'Conseil & Agences',
    description:
      'Architecture de démonstration automatisant la génération des brouillons de facture, l’archivage cloud et la préparation des relances à échéance.',
    objectives:
      'Montrer comment connecter un CRM, un outil comptable et une messagerie sans saisie manuelle intermédiaire.',
    features: [
      'Déclenchement automatique sur statut « Projet accepté »',
      'Contrôle de cohérence des données client',
      'Journalisation des étapes et alertes d’exception',
      'Tableau de synthèse des échéances',
    ],
    technologies: ['n8n', 'Make', 'API REST', 'Python'],
    results:
      'Projet de démonstration — les gains réels dépendent du volume documentaire de chaque organisation.',
    visualKey: 'automation',
    isDemo: true,
    published: true,
  },
  {
    id: 'demo-saas-portal',
    title: 'Portail SaaS de Pilotage & Espace Client (Projet de démonstration)',
    domain: 'Applications SaaS',
    sector: 'PME & Startups',
    description:
      'Concept d’application SaaS multi-rôles permettant aux équipes de suivre demandes, livrables, statuts commerciaux et indicateurs depuis une interface unifiée.',
    objectives:
      'Présenter les standards UX/UI, la séparation des accès et la persistance temps réel appliqués aux plateformes développées par l’agence.',
    features: [
      'Authentification sécurisée et contrôle d’accès admin',
      'Tableau de bord analytique interactif',
      'Cycle de vie complet des demandes (7 statuts)',
      'Interface responsive ordinateur, tablette et mobile',
    ],
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Firestore'],
    results:
      'Projet de démonstration — reflète l’architecture active de la plateforme StrongTechConsulting.',
    visualKey: 'portfolioSaas',
    isDemo: true,
    published: true,
  },
  {
    id: 'demo-digital-docs',
    title: 'Dématérialisation de Dossiers & Circuit de Validation (Projet de démonstration)',
    domain: 'Digitalisation',
    sector: 'Administration & PME',
    description:
      'Modèle de plateforme de numérisation documentaire avec classement normé, recherche multicritère et circuit d’approbation hiérarchique.',
    objectives:
      'Remplacer la circulation papier et les échanges par emails dispersés par une traçabilité documentaire simple et sécurisée.',
    features: [
      'Métadonnées normalisées et recherche rapide',
      'Étapes de validation tracées et horodatées',
      'Gestion des droits de consultation par rôle',
      'Archivage structuré prêt pour audit',
    ],
    technologies: ['React', 'TypeScript', 'Cloud Storage', 'API REST'],
    visualKey: 'blogStrategy',
    results:
      'Projet de démonstration — adaptable aux procédures internes de chaque direction métier.',
    isDemo: true,
    published: true,
  },
  {
    id: 'demo-web-corporate',
    title: 'Plateforme Corporate Orientée Acquisition B2B (Projet de démonstration)',
    domain: 'Développement web',
    sector: 'Conseil & Technologie',
    description:
      'Conception complète d’un écosystème web éditorial combinant pages d’expertise SEO, espace blog et tunnel de qualification de projets.',
    objectives:
      'Offrir une présence numérique crédible et structurée capable de convertir des visiteurs qualifiés en demandes de conseil exploitables.',
    features: [
      'Structure SEO sémantique et données structurées Schema.org',
      'Pages de services détaillées et modulaires',
      'Formulaires validés connectés à la base de données',
      'Back-office éditorial pour la publication d’articles',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Express'],
    results:
      'Projet de démonstration — base de référence déployable pour les cabinets et entreprises B2B.',
    visualKey: 'hero',
    isDemo: true,
    published: true,
  },
];

export const DEFAULT_ARTICLES: ArticleItem[] = [
  {
    id: 'art-data-driven-pme',
    slug: 'structurer-donnees-decisionnelles-pme',
    title: 'Comment structurer ses données pour passer d’Excel à un pilotage décisionnel fiable',
    excerpt:
      'Les étapes essentielles pour fiabiliser vos sources, modéliser vos indicateurs clés et déployer des tableaux de bord réellement utilisés par la direction.',
    category: 'Data Analytics',
    author: 'Équipe StrongTechConsulting',
    readTime: '6 min de lecture',
    visualKey: 'dataAnalytics',
    status: 'published',
    publishedDate: '2026-12-10',
    seoTitle: 'Passer d’Excel à la Business Intelligence en PME | StrongTechConsulting',
    seoDescription:
      'Méthode pratique pour nettoyer, centraliser et visualiser vos données d’entreprise avec SQL, PostgreSQL et Power BI.',
    content: `Dans la majorité des PME et entreprises en croissance, le pilotage repose initialement sur des classeurs Excel maintenus manuellement. Si cet outil reste pertinent pour explorer ponctuellement une hypothèse, il devient rapidement source d’erreurs, de doublons et de retards dès que les sources se multiplient.

La première étape consiste à identifier les décisions prioritaires avant de choisir un outil de visualisation. Quels indicateurs guident réellement les achats, la trésorerie ou la prospection ? Cette clarification évite de construire des tableaux de bord surchargés qui ne répondent à aucune question concrète.

Ensuite, vient le travail de structuration : définir une source de vérité unique, documenter les règles de calcul (chiffre d’affaires net, marge brute, taux de rupture) et automatiser l’extraction ainsi que le nettoyage via SQL ou Python vers une base centralisée comme PostgreSQL.

Enfin, la réussite d’un projet Business Intelligence dépend de l’adoption. Un dashboard sobre, actualisé automatiquement et revu lors des comités hebdomadaires remplace durablement les fichiers statiques transmis par email.`,
  },
  {
    id: 'art-ai-pragmatic-enterprise',
    slug: 'integrer-intelligence-artificielle-entreprise-approche-pragmatique',
    title: 'Intégrer l’intelligence artificielle en entreprise : une approche pragmatique et sécurisée',
    excerpt:
      'Au-delà des effets d’annonce, comment sélectionner des cas d’usage IA utiles, encadrer la qualité des réponses et protéger vos données sensibles.',
    category: 'Intelligence artificielle',
    author: 'Équipe StrongTechConsulting',
    readTime: '7 min de lecture',
    visualKey: 'aiSolutions',
    status: 'published',
    publishedDate: '2026-12-04',
    seoTitle: 'Adoption pragmatique de l’IA en entreprise | StrongTechConsulting',
    seoDescription:
      'Audit des cas d’usage, gouvernance des données et intégration d’assistants IA professionnels sans promesses irréalistes.',
    content: `Déployer l’intelligence artificielle avec succès commence par un diagnostic métier rigoureux. Toutes les problématiques n’exigent pas un modèle génératif complexe : parfois, une automatisation déterministe ou une règle métier bien conçue offre davantage de fiabilité à moindre coût.

Les cas d’usage qui apportent rapidement une valeur opérationnelle concernent généralement la synthèse documentaire, la qualification de demandes entrantes, l’assistance à la rédaction structurée et l’accès rapide à une base de connaissances interne.

Sur le plan technique et sécurité, deux garde-fous sont indispensables : conserver les clés API exclusivement côté serveur et imposer une supervision humaine dès qu’une recommandation engage financièrement ou juridiquement l’entreprise.

En formant les équipes aux limites réelles des modèles (risque d’hallucination, vérification des sources, confidentialité), l’IA devient un levier de productivité crédible et maîtrisé.`,
  },
  {
    id: 'art-workflow-automation-guide',
    slug: 'automatiser-processus-metiers-n8n-make-api',
    title: 'Automatisation métier : orchestrer CRM, facturation et reporting avec n8n, Make et API REST',
    excerpt:
      'Identifier les flux répétitifs à fort impact, sécuriser la synchronisation entre vos logiciels et éviter les automatisations fragiles.',
    category: 'Automatisation',
    author: 'Équipe StrongTechConsulting',
    readTime: '5 min de lecture',
    visualKey: 'automation',
    status: 'published',
    publishedDate: '2026-11-26',
    seoTitle: 'Automatisation des processus métiers | StrongTechConsulting',
    seoDescription:
      'Comment concevoir des workflows fiables avec n8n, Make, Zapier et Python pour réduire les tâches répétitives.',
    content: `Les équipes opérationnelles consacrent souvent une part importante de leur semaine à transférer des informations d’une application à une autre : recopier un prospect d’un formulaire vers un CRM, générer un dossier client, relancer un devis ou consolider un rapport du vendredi.

Une automatisation bien conçue repose sur trois principes : une source de vérité claire, une gestion explicite des cas d’erreur (validation des champs, journalisation, alertes) et une documentation accessible afin que l’entreprise ne dépende pas d’un scénario opaque.

Selon le niveau de complexité et les exigences de souveraineté, des plateformes comme n8n (auto-hébergeable), Make ou des scripts Python connectés par API REST permettent de bâtir des flux robustes et évolutifs.`,
  },
  {
    id: 'art-cyber-foundations-sme',
    slug: 'fondamentaux-cybersecurite-pme-transformation-digitale',
    title: 'Transformation digitale et cybersécurité : les fondamentaux pour protéger son organisation',
    excerpt:
      'Gestion des accès, hygiène numérique, sensibilisation des équipes et sauvegardes : le socle prioritaire avant d’accélérer sa digitalisation.',
    category: 'Cybersécurité',
    author: 'Équipe StrongTechConsulting',
    readTime: '6 min de lecture',
    visualKey: 'blogStrategy',
    status: 'published',
    publishedDate: '2026-11-18',
    seoTitle: 'Fondamentaux cybersécurité pour PME | StrongTechConsulting',
    seoDescription:
      'Bonnes pratiques essentielles de gestion des accès, sécurité applicative et sensibilisation lors d’une transformation digitale.',
    content: `Accélérer la digitalisation sans intégrer la sécurité expose les organisations à des interruptions coûteuses et à la perte de données sensibles. Pourtant, un grand nombre d’incidents courants peuvent être évités grâce à des mesures structurées et accessibles.

Le premier pilier concerne la gestion des identités et des accès : principe du moindre privilège, authentification forte et séparation stricte entre comptes utilisateurs et privilèges d’administration.

Le deuxième pilier est humain : des sessions courtes et concrètes de sensibilisation au phishing et au partage documentaire sécurisé réduisent significativement l’exposition quotidienne.

Enfin, la vérification régulière des sauvegardes et des règles d’accès aux bases de données cloud garantit une meilleure résilience opérationnelle dans la durée.`,
  },
];

export const BUDGET_OPTIONS = [
  'Moins de 2 000 € / 20 000 MAD',
  '2 000 € – 5 000 € / 20k – 50k MAD',
  '5 000 € – 15 000 € / 50k – 150k MAD',
  '15 000 € – 30 000 € / 150k – 300k MAD',
  'Plus de 30 000 € / 300k+ MAD',
  'À définir ensemble',
];

export const TIMELINE_OPTIONS = [
  'Urgent (moins de 1 mois)',
  'Court terme (1 à 3 mois)',
  'Moyen terme (3 à 6 mois)',
  'Long terme (plus de 6 mois)',
  'Phase exploratoire',
];

export const CONSULTING_DOMAINS = [
  'Data Analytics',
  'Intelligence artificielle',
  'Automatisation',
  'Transformation digitale',
  'Développement web',
  'Consulting informatique',
  'Autre',
] as const;

export const PROJECT_DOMAINS = [
  'Data Analytics & BI',
  'Artificial Intelligence',
  'Web Development',
  'SaaS Applications',
  'Business Automation',
  'Digital Solutions',
] as const;

export const PROJECT_STATUSES = [
  'En production',
  'En développement',
  'En maintenance',
  'Projet expérimental',
  'Archivé',
] as const;

export const REQUEST_STATUSES = [
  'Nouvelle demande',
  "En cours d'analyse",
  'Devis envoyé',
  'En négociation',
  'Projet accepté',
  'Projet terminé',
  'Demande refusée',
] as const;

export const BLOG_CATEGORIES = [
  'Intelligence artificielle',
  'Data Analytics',
  'Business Intelligence',
  'Automatisation',
  'Transformation digitale',
  'Innovation technologique',
  'Cybersécurité',
  'Entrepreneuriat numérique',
];
