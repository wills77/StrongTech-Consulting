export type RoutePath =
  | '/'
  | '/expertises'
  | `/expertises/${string}`
  | '/solutions'
  | '/portfolio'
  | `/portfolio/${string}`
  | '/ai-consultant'
  | '/blog'
  | `/blog/${string}`
  | '/demande-consulting'
  | '/contact'
  | '/admin';

export interface ServiceItem {
  id: string;
  slug: string;
  order: number;
  title: string;
  shortTitle: string;
  category: string;
  summary: string;
  description: string;
  prestations: string[];
  technologies: string[];
  outcomes?: string[];
  imageKey?: string;
}

export interface SolutionItem {
  id: string;
  name: string;
  category: string;
  description: string;
  problemSolved: string;
  features: string[];
  technologies: string[];
  visualKey?: string;
  published: boolean;
}

export type ProjectCategory =
  | 'Data Analytics & BI'
  | 'Artificial Intelligence'
  | 'Web Development'
  | 'SaaS Applications'
  | 'Business Automation'
  | 'Digital Solutions';

export type ProjectDomain =
  | ProjectCategory
  | 'Data Analytics'
  | 'Intelligence artificielle'
  | 'Développement web'
  | 'Automatisation'
  | 'Digitalisation'
  | 'Applications SaaS';

export type ProjectStatus =
  | 'En production'
  | 'En développement'
  | 'En maintenance'
  | 'Projet expérimental'
  | 'Archivé';

export interface ProjectItem {
  id: string;
  title: string;
  domain: ProjectDomain;
  sector?: string;
  description: string;
  objectives: string;
  readmeExcerpt?: string;
  features: string[];
  technologies: string[];
  languages?: string[];
  topics?: string[];
  results?: string;
  visualKey?: string;
  screenshotUrl?: string;
  source?: 'github' | 'manual';
  githubRepoId?: number;
  githubFullName?: string;
  githubUrl?: string;
  homepageUrl?: string;
  detectedDemoUrl?: string;
  demoUrl?: string;
  stars?: number;
  forks?: number;
  githubCreatedAt?: string;
  githubUpdatedAt?: string;
  lastSyncedAt?: string;
  status?: ProjectStatus;
  productionConfirmed?: boolean;
  featured?: boolean;
  customEditorialLocked?: boolean;
  githubDeletedOrPrivate?: boolean;
  isDemo: boolean;
  published: boolean;
}

export type ArticleStatus = 'draft' | 'scheduled' | 'published';

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  readTime?: string;
  visualKey?: string;
  status: ArticleStatus;
  publishedDate: string;
  seoTitle?: string;
  seoDescription?: string;
}

export type ConsultingDomain =
  | 'Data Analytics'
  | 'Intelligence artificielle'
  | 'Automatisation'
  | 'Transformation digitale'
  | 'Développement web'
  | 'Consulting informatique'
  | 'Autre';

export type RequestStatus =
  | 'Nouvelle demande'
  | "En cours d'analyse"
  | 'Devis envoyé'
  | 'En négociation'
  | 'Projet accepté'
  | 'Projet terminé'
  | 'Demande refusée';

export interface ConsultingRequestItem {
  id: string;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  sector: string;
  domain: ConsultingDomain;
  description: string;
  budget: string;
  timeline: string;
  source?: string;
  status: RequestStatus;
  internalNotes?: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export type ContactStatus = 'Nouveau' | 'Traité' | 'Archivé';

export interface ContactMessageItem {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export interface SiteSettings {
  website: string;
  contactEmail: string;
  phone: string;
  whatsappNumber?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  githubUsername?: string;
  githubAutoSync?: boolean;
  githubLastSyncAt?: string;
  locationLabel?: string;
  mapLat?: number;
  mapLng?: number;
}

export interface AiAnalysis {
  summary: string;
  domain: Exclude<ConsultingDomain, 'Autre'>;
  recommendedServiceSlug: string;
  recommendedServiceTitle: string;
  approach: string[];
  suggestedTools: string[];
  expectedBenefits: string[];
  informationNeeded: string[];
  nextStep: string;
}

export interface GitHubSyncedRepo {
  id: number;
  name: string;
  fullName: string;
  description: string;
  readmeExcerpt: string;
  url: string;
  homepageUrl: string;
  detectedDemoUrl: string;
  language: string;
  languages: string[];
  topics: string[];
  technologies: string[];
  suggestedCategory: ProjectCategory;
  suggestedStatus: ProjectStatus;
  suggestedVisualKey: string;
  stars: number;
  forks: number;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GitHubSyncResponse {
  configured: boolean;
  username: string;
  fetchedAt: string;
  totalPublicRepos: number;
  rateLimitRemaining: number | null;
  enrichmentTruncated: boolean;
  repos: GitHubSyncedRepo[];
}
