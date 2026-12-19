import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Github,
  LayoutDashboard,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Settings,
  Star,
  Trash2,
  Briefcase,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, logOut, signInWithGoogle } from '../lib/firebase';
import {
  adminDeleteArticle,
  adminDeleteProject,
  adminDeleteRequest,
  adminDeleteService,
  adminDeleteSolution,
  adminFetchAllData,
  adminSaveArticle,
  adminSaveProject,
  adminSaveService,
  adminSaveSiteSettings,
  adminSaveSolution,
  adminSeedDefaultCatalog,
  adminSyncGithubRepos,
  adminUpdateMessageStatus,
  adminUpdateRequest,
  fetchSiteSettings,
} from '../lib/firestoreApi';
import { BLOG_CATEGORIES, PROJECT_DOMAINS, PROJECT_STATUSES, REQUEST_STATUSES } from '../data/catalog';
import { BrandMark } from '../components/BrandMark';
import type {
  ArticleItem,
  ArticleStatus,
  ConsultingRequestItem,
  ContactMessageItem,
  ContactStatus,
  ProjectDomain,
  ProjectItem,
  ProjectStatus,
  RequestStatus,
  RoutePath,
  ServiceItem,
  SiteSettings,
  SolutionItem,
} from '../types';

type AdminTab =
  | 'dashboard'
  | 'requests'
  | 'messages'
  | 'projects'
  | 'services'
  | 'solutions'
  | 'articles'
  | 'settings';

interface AdminPageProps {
  navigate: (path: RoutePath) => void;
  onCatalogChanged: () => void;
}

const VISUAL_KEYS = [
  { value: 'dataAnalytics', label: 'Data Analytics Studio' },
  { value: 'aiSolutions', label: 'AI Neural Lattice' },
  { value: 'automation', label: 'Automation Isometric' },
  { value: 'portfolioSaas', label: 'SaaS Workstation' },
  { value: 'blogStrategy', label: 'Executive Boardroom' },
  { value: 'hero', label: 'Midnight Network' },
];

const safeExternalUrl = (raw?: string): string | null => {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null;
  } catch {
    return null;
  }
};

const formatSyncDate = (iso?: string): string => {
  if (!iso) return 'Jamais synchronisé';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const EMPTY_PROJ_FORM = {
  title: '',
  domain: 'Data Analytics & BI' as ProjectDomain,
  sector: '',
  description: '',
  objectives: '',
  featuresText: '',
  technologiesText: '',
  results: '',
  visualKey: 'portfolioSaas',
  screenshotUrl: '',
  demoUrl: '',
  detectedDemoUrl: '',
  homepageUrl: '',
  githubUrl: '',
  githubFullName: '',
  source: 'manual' as 'github' | 'manual',
  githubRepoId: undefined as number | undefined,
  readmeExcerpt: '',
  languages: [] as string[],
  topics: [] as string[],
  stars: undefined as number | undefined,
  forks: undefined as number | undefined,
  githubCreatedAt: '',
  githubUpdatedAt: '',
  lastSyncedAt: '',
  status: 'En développement' as ProjectStatus,
  productionConfirmed: false,
  featured: false,
  customEditorialLocked: false,
  githubDeletedOrPrivate: false,
  isDemo: false,
  published: true,
};

export function AdminPage({ navigate, onCatalogChanged }: AdminPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [loading, setLoading] = useState(false);
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [syncSummary, setSyncSummary] = useState<{
    added: number;
    updated: number;
    missing: number;
    totalFetched: number;
    syncedAt: string;
    rateLimitRemaining: number | null;
    warning?: string;
  } | null>(null);
  const [projFilter, setProjFilter] = useState<'all' | 'github' | 'live' | 'hidden'>('all');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [requests, setRequests] = useState<ConsultingRequestItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [solutions, setSolutions] = useState<SolutionItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({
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
  });

  // Request Detail State
  const [selectedReq, setSelectedReq] = useState<ConsultingRequestItem | null>(null);
  const [reqStatusDraft, setReqStatusDraft] = useState<RequestStatus>('Nouvelle demande');
  const [reqNotesDraft, setReqNotesDraft] = useState('');

  // Project Form
  const [editingProjId, setEditingProjId] = useState<string | undefined>();
  const [projForm, setProjForm] = useState({ ...EMPTY_PROJ_FORM });

  // Service Form
  const [editingSvcId, setEditingSvcId] = useState<string | undefined>();
  const [svcForm, setSvcForm] = useState({
    slug: '',
    order: 1,
    title: '',
    shortTitle: '',
    category: '',
    summary: '',
    description: '',
    prestationsText: '',
    technologiesText: '',
    outcomesText: '',
    imageKey: 'dataAnalytics',
  });

  // Solution Form
  const [editingSolId, setEditingSolId] = useState<string | undefined>();
  const [solForm, setSolForm] = useState({
    name: '',
    category: '',
    description: '',
    problemSolved: '',
    featuresText: '',
    technologiesText: '',
    visualKey: 'portfolioSaas',
    published: true,
  });

  // Article Form
  const [editingArtId, setEditingArtId] = useState<string | undefined>();
  const [artForm, setArtForm] = useState({
    slug: '',
    title: '',
    excerpt: '',
    content: '',
    category: BLOG_CATEGORIES[0],
    author: 'Équipe StrongTechConsulting',
    readTime: '5 min de lecture',
    visualKey: 'blogStrategy',
    status: 'published' as ArticleStatus,
    publishedDate: new Date().toISOString().slice(0, 10),
    seoTitle: '',
    seoDescription: '',
  });

  const isAuthorizedAdmin =
    Boolean(user) && Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const flash = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [all, siteCfg] = await Promise.all([adminFetchAllData(), fetchSiteSettings()]);
      setRequests(all.requests);
      setMessages(all.messages);
      setProjects(all.projects);
      setServices(all.services);
      setSolutions(all.solutions);
      setArticles(all.articles);
      setSettings(siteCfg);
    } catch {
      flash('err', 'Erreur lors du chargement des données administrateur.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && isAuthorizedAdmin) {
      loadData();
    }
  }, [authReady, isAuthorizedAdmin, loadData]);

  const handleSyncGithub = useCallback(
    async (forceRefresh = true, silent = false) => {
      const targetUser = (settings.githubUsername || 'wills77').trim();
      if (!targetUser) return;
      setSyncingGithub(true);
      try {
        const result = await adminSyncGithubRepos(targetUser, projects, forceRefresh);
        setSyncSummary(result);
        setSettings((prev) => ({
          ...prev,
          githubUsername: targetUser,
          githubUrl: `https://github.com/${targetUser}`,
          githubLastSyncAt: result.syncedAt,
        }));
        await loadData();
        onCatalogChanged();
        if (!silent) {
          flash(
            'ok',
            `Synchronisation GitHub (top 8 en ligne) : ${result.added} ajouté(s), ${result.updated} mis à jour${result.missing > 0 ? `, ${result.missing} masqué(s) hors top 8` : ''}.`,
          );
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Erreur lors de la synchronisation avec l’API GitHub.';
        if (!silent) flash('err', message);
      } finally {
        setSyncingGithub(false);
      }
    },
    [settings.githubUsername, projects, loadData, onCatalogChanged],
  );

  const syncRef = useRef(handleSyncGithub);
  useEffect(() => {
    syncRef.current = handleSyncGithub;
  }, [handleSyncGithub]);

  // Automatic periodic GitHub sync (every 30 minutes) when enabled by admin
  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin || !settings.githubAutoSync) return;
    const interval = window.setInterval(() => {
      syncRef.current(false, true);
    }, 30 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [authReady, isAuthorizedAdmin, settings.githubAutoSync]);

  const handleLogin = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Connexion Google annulée ou impossible. Veuillez réessayer.');
    }
  };

  const handleSeed = async () => {
    setLoading(true);
    try {
      await adminSeedDefaultCatalog();
      await loadData();
      onCatalogChanged();
      flash('ok', 'Catalogue initialisé dans la base de données Firestore.');
    } catch {
      flash('err', "Échec de l'initialisation du catalogue.");
    } finally {
      setLoading(false);
    }
  };

  const domainChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of requests) {
      counts[r.domain] = (counts[r.domain] || 0) + 1;
    }
    return Object.entries(counts).map(([name, total]) => ({ name, total }));
  }, [requests]);

  const pendingRequestsCount = requests.filter(
    (r) => r.status === 'Nouvelle demande' || r.status === "En cours d'analyse",
  ).length;
  const publishedProjectsCount = projects.filter((p) => p.published).length;
  const confirmedLiveCount = projects.filter((p) => p.productionConfirmed).length;
  const githubProjectsCount = projects.filter((p) => p.source === 'github').length;
  const publishedArticlesCount = articles.filter((a) => a.status === 'published').length;

  const filteredAdminProjects = useMemo(() => {
    return [...projects]
      .filter((p) => {
        if (projFilter === 'github') return p.source === 'github';
        if (projFilter === 'live') return Boolean(p.productionConfirmed);
        if (projFilter === 'hidden') return !p.published;
        return true;
      })
      .sort((a, b) => {
        const score = (item: ProjectItem) =>
          (item.featured ? 4 : 0) +
          (item.productionConfirmed ? 2 : 0) +
          (item.source === 'github' ? 1 : 0);
        const diff = score(b) - score(a);
        if (diff !== 0) return diff;
        return (b.githubUpdatedAt || '').localeCompare(a.githubUpdatedAt || '');
      });
  }, [projects, projFilter]);

  // Gate 1: Auth loading
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA]">
        <Loader2 className="h-7 w-7 animate-spin text-[#0066FF]" />
      </div>
    );
  }

  // Gate 2: Not signed in
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#060B16] px-6 py-12 text-white">
        <div className="w-full max-w-md border border-slate-800 bg-[#0B1221] p-8 lg:p-10">
          <BrandMark tone="dark" />
          <h1 className="mt-7 font-display text-[24px] font-bold">Espace administrateur</h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-slate-300">
            Connectez-vous avec votre compte Google administrateur autorisé pour gérer les demandes de consulting, projets, services, solutions et articles.
          </p>
          {authError && (
            <div className="mt-5 border border-red-400/40 bg-red-950/50 px-4 py-3 text-[13px] text-red-200">
              {authError}
            </div>
          )}
          <button
            type="button"
            onClick={handleLogin}
            className="mt-7 w-full py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer"
          >
            Se connecter avec Google
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-4 w-full py-2.5 text-[13px] text-slate-400 hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au site public
          </button>
        </div>
      </div>
    );
  }

  // Gate 3: Signed in but not authorized admin
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#060B16] px-6 py-12 text-white">
        <div className="w-full max-w-md border border-slate-800 bg-[#0B1221] p-8">
          <BrandMark tone="dark" />
          <h1 className="mt-6 font-display text-[22px] font-bold">Accès restreint</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-slate-300">
            Le compte connecté ({user.email}) ne dispose pas des droits administrateur vérifiés sur cette plateforme.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => logOut()}
              className="w-full py-2.5 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer"
            >
              Changer de compte
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full py-2.5 text-[13px] text-slate-400 hover:text-white cursor-pointer"
            >
              Retour au site public
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'requests', label: 'Demandes clients', icon: Briefcase },
    { id: 'messages', label: 'Messages contact', icon: MessageSquare },
    { id: 'projects', label: 'Projets portfolio', icon: FolderKanban },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'solutions', label: 'Solutions', icon: Database },
    { id: 'articles', label: 'Blog & Articles', icon: FileText },
    { id: 'settings', label: 'Configuration', icon: Settings },
  ];

  // Handlers
  const handleSaveReq = async () => {
    if (!selectedReq) return;
    try {
      await adminUpdateRequest(selectedReq.id, selectedReq, {
        status: reqStatusDraft,
        internalNotes: reqNotesDraft,
      });
      await loadData();
      setSelectedReq({ ...selectedReq, status: reqStatusDraft, internalNotes: reqNotesDraft });
      flash('ok', 'Demande mise à jour.');
    } catch {
      flash('err', 'Erreur lors de la mise à jour de la demande.');
    }
  };

  const handleProjectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveProject(
        {
          title: projForm.title,
          domain: projForm.domain,
          sector: projForm.sector,
          description: projForm.description,
          objectives: projForm.objectives,
          features: projForm.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
          technologies: projForm.technologiesText.split(',').map((s) => s.trim()).filter(Boolean),
          results: projForm.results,
          visualKey: projForm.visualKey,
          screenshotUrl: projForm.screenshotUrl,
          demoUrl: projForm.demoUrl,
          detectedDemoUrl: projForm.detectedDemoUrl,
          homepageUrl: projForm.homepageUrl,
          githubUrl: projForm.githubUrl,
          githubFullName: projForm.githubFullName,
          source: projForm.source,
          githubRepoId: projForm.githubRepoId,
          readmeExcerpt: projForm.readmeExcerpt,
          languages: projForm.languages,
          topics: projForm.topics,
          stars: projForm.stars,
          forks: projForm.forks,
          githubCreatedAt: projForm.githubCreatedAt,
          githubUpdatedAt: projForm.githubUpdatedAt,
          lastSyncedAt: projForm.lastSyncedAt,
          status: projForm.productionConfirmed ? 'En production' : projForm.status,
          productionConfirmed: projForm.productionConfirmed,
          featured: projForm.featured,
          customEditorialLocked: projForm.customEditorialLocked,
          githubDeletedOrPrivate: projForm.githubDeletedOrPrivate,
          isDemo: projForm.isDemo,
          published: projForm.published,
        },
        editingProjId,
      );
      setEditingProjId(undefined);
      setProjForm({ ...EMPTY_PROJ_FORM });
      await loadData();
      onCatalogChanged();
      flash('ok', 'Projet enregistré.');
    } catch {
      flash('err', 'Erreur lors de la sauvegarde du projet.');
    }
  };

  const handleQuickProjectUpdate = async (
    project: ProjectItem,
    patch: Partial<ProjectItem>,
    okMessage: string,
  ) => {
    try {
      await adminSaveProject({ ...project, ...patch }, project.id);
      await loadData();
      onCatalogChanged();
      flash('ok', okMessage);
    } catch {
      flash('err', 'Erreur lors de la mise à jour rapide du projet.');
    }
  };

  const handleServiceSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveService(
        {
          slug: svcForm.slug || svcForm.title,
          order: Number(svcForm.order) || 1,
          title: svcForm.title,
          shortTitle: svcForm.shortTitle || svcForm.title,
          category: svcForm.category || 'Consulting',
          summary: svcForm.summary,
          description: svcForm.description,
          prestations: svcForm.prestationsText.split('\n').map((s) => s.trim()).filter(Boolean),
          technologies: svcForm.technologiesText.split(',').map((s) => s.trim()).filter(Boolean),
          outcomes: svcForm.outcomesText.split('\n').map((s) => s.trim()).filter(Boolean),
          imageKey: svcForm.imageKey,
        },
        editingSvcId,
      );
      setEditingSvcId(undefined);
      setSvcForm({
        slug: '',
        order: services.length + 1,
        title: '',
        shortTitle: '',
        category: '',
        summary: '',
        description: '',
        prestationsText: '',
        technologiesText: '',
        outcomesText: '',
        imageKey: 'dataAnalytics',
      });
      await loadData();
      onCatalogChanged();
      flash('ok', 'Service enregistré.');
    } catch {
      flash('err', 'Erreur lors de la sauvegarde du service.');
    }
  };

  const handleSolutionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveSolution(
        {
          name: solForm.name,
          category: solForm.category,
          description: solForm.description,
          problemSolved: solForm.problemSolved,
          features: solForm.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
          technologies: solForm.technologiesText.split(',').map((s) => s.trim()).filter(Boolean),
          visualKey: solForm.visualKey,
          published: solForm.published,
        },
        editingSolId,
      );
      setEditingSolId(undefined);
      setSolForm({
        name: '',
        category: '',
        description: '',
        problemSolved: '',
        featuresText: '',
        technologiesText: '',
        visualKey: 'portfolioSaas',
        published: true,
      });
      await loadData();
      onCatalogChanged();
      flash('ok', 'Solution enregistrée.');
    } catch {
      flash('err', 'Erreur lors de la sauvegarde de la solution.');
    }
  };

  const handleArticleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveArticle(artForm, editingArtId);
      setEditingArtId(undefined);
      setArtForm({
        slug: '',
        title: '',
        excerpt: '',
        content: '',
        category: BLOG_CATEGORIES[0],
        author: 'Équipe StrongTechConsulting',
        readTime: '5 min de lecture',
        visualKey: 'blogStrategy',
        status: 'published',
        publishedDate: new Date().toISOString().slice(0, 10),
        seoTitle: '',
        seoDescription: '',
      });
      await loadData();
      onCatalogChanged();
      flash('ok', 'Article enregistré.');
    } catch {
      flash('err', "Erreur lors de la sauvegarde de l'article.");
    }
  };

  const handleSettingsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveSiteSettings(settings);
      onCatalogChanged();
      flash('ok', 'Paramètres du site sauvegardés.');
    } catch {
      flash('err', 'Erreur lors de la sauvegarde des paramètres.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F7FA]">
      {/* Sidebar */}
      <aside className="w-full lg:w-[260px] shrink-0 bg-[#060B16] text-white flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <button type="button" onClick={() => navigate('/')} className="cursor-pointer">
            <BrandMark tone="dark" />
          </button>
          <p className="mt-2 text-[12px] text-slate-400">Console d’administration</p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-x-auto flex lg:flex-col">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'bg-[#0066FF] text-white' : 'text-slate-300 hover:bg-[#111C33] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <p className="text-[12px] text-slate-400 truncate">{user.email}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 py-2 text-[12px] text-slate-300 border border-slate-700 hover:border-slate-500 cursor-pointer"
            >
              Voir le site
            </button>
            <button
              type="button"
              onClick={() => logOut()}
              className="inline-flex items-center justify-center p-2 text-slate-300 border border-slate-700 hover:border-red-400 hover:text-red-300 cursor-pointer"
              aria-label="Déconnexion"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[64px] bg-white border-b border-slate-200 px-6 lg:px-8 flex items-center justify-between gap-4">
          <h1 className="font-display text-[18px] font-bold text-[#0B1221] truncate">
            {navItems.find((n) => n.id === activeTab)?.label}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            {projects.length === 0 && services.length === 0 && (
              <button
                type="button"
                onClick={handleSeed}
                className="px-3.5 py-1.5 text-[12px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer whitespace-nowrap"
              >
                Initialiser le catalogue
              </button>
            )}
            <button
              type="button"
              onClick={loadData}
              className="px-3.5 py-1.5 text-[12px] font-medium text-slate-700 border border-slate-300 hover:border-[#0B1221] cursor-pointer whitespace-nowrap"
            >
              Actualiser
            </button>
          </div>
        </header>

        {feedback && (
          <div
            className={`mx-6 lg:mx-8 mt-4 px-4 py-3 text-[13px] border ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <main className="flex-1 p-6 lg:p-8 space-y-6">
          {loading && (
            <div className="flex items-center gap-2 text-[13px] text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#0066FF]" />
              Synchronisation avec Firestore...
            </div>
          )}

          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Demandes de consulting', value: requests.length },
                  { label: 'Demandes en attente', value: pendingRequestsCount },
                  { label: 'Solutions en production', value: confirmedLiveCount },
                  { label: 'Projets publiés', value: publishedProjectsCount },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-slate-200 p-5">
                    <p className="text-[12px] text-slate-500">{kpi.label}</p>
                    <p className="mt-2 font-mono text-[28px] font-semibold text-[#0B1221] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-slate-200 p-6">
                  <h2 className="font-display text-[16px] font-bold text-[#0B1221]">
                    Répartition des demandes par domaine
                  </h2>
                  {domainChartData.length === 0 ? (
                    <div className="h-64 flex items-center justify-center text-[14px] text-slate-500">
                      Aucune demande enregistrée pour le moment.
                    </div>
                  ) : (
                    <div className="mt-4 h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={domainChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                          <Tooltip />
                          <Bar dataKey="total" fill="#0066FF" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 bg-white border border-slate-200 p-6">
                  <h2 className="font-display text-[16px] font-bold text-[#0B1221]">
                    Dernières demandes reçues
                  </h2>
                  {requests.length === 0 ? (
                    <p className="mt-6 text-[14px] text-slate-500">Aucune demande reçue.</p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                      {requests.slice(0, 5).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setSelectedReq(r);
                            setReqStatusDraft(r.status);
                            setReqNotesDraft(r.internalNotes || '');
                            setActiveTab('requests');
                          }}
                          className="w-full py-3 text-left flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-[14px] font-semibold text-[#0B1221] truncate">{r.company}</p>
                            <p className="text-[12px] text-slate-500 truncate">{r.domain} · {r.fullName}</p>
                          </div>
                          <span className="text-[12px] text-[#0066FF] whitespace-nowrap shrink-0">
                            {r.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-[16px] font-bold text-[#0B1221]">
                      Synchronisation GitHub ({settings.githubUsername || 'wills77'})
                    </h2>
                    <p className="mt-1 text-[13px] text-slate-600 tabular-nums">
                      {githubProjectsCount} dépôt(s) synchronisé(s) · {publishedArticlesCount} article(s) publié(s).
                    </p>
                    <p className="mt-1 text-[12px] text-slate-500 tabular-nums">
                      Dernière synchro : {formatSyncDate(settings.githubLastSyncAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={syncingGithub}
                    onClick={() => handleSyncGithub(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className={`h-4 w-4 ${syncingGithub ? 'animate-spin' : ''}`} />
                    {syncingGithub ? 'Synchronisation...' : 'Synchroniser'}
                  </button>
                </div>

                <div className="bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-[16px] font-bold text-[#0B1221]">
                      Initialisation du catalogue Firestore
                    </h2>
                    <p className="mt-1 text-[13px] text-slate-600">
                      Enregistre les 6 services, 6 solutions, 6 projets de démonstration et 4 articles par défaut.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeed}
                    className="px-4 py-2 text-[13px] font-semibold text-[#0B1221] border border-slate-300 hover:border-[#0066FF] hover:text-[#0066FF] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Initialiser / Réinitialiser
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: REQUESTS */}
          {activeTab === 'requests' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-slate-200 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[12px] text-slate-500">
                      <th className="py-3 px-4 font-semibold">Entreprise</th>
                      <th className="py-3 px-4 font-semibold">Domaine</th>
                      <th className="py-3 px-4 font-semibold">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[13px]">
                    {requests.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-10 text-center text-slate-500">
                          Aucune demande de consulting enregistrée.
                        </td>
                      </tr>
                    ) : (
                      requests.map((req) => (
                        <tr
                          key={req.id}
                          onClick={() => {
                            setSelectedReq(req);
                            setReqStatusDraft(req.status);
                            setReqNotesDraft(req.internalNotes || '');
                          }}
                          className={`cursor-pointer hover:bg-slate-50 ${
                            selectedReq?.id === req.id ? 'bg-blue-50/50' : ''
                          }`}
                        >
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#0B1221]">{req.company}</p>
                            <p className="text-[12px] text-slate-500">{req.fullName}</p>
                          </td>
                          <td className="py-3 px-4 text-slate-700">{req.domain}</td>
                          <td className="py-3 px-4 text-[#0066FF] font-medium whitespace-nowrap">
                            {req.status}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 p-6">
                {!selectedReq ? (
                  <p className="text-[14px] text-slate-500">
                    Sélectionnez une demande dans le tableau pour consulter le détail, modifier son statut et ajouter des notes internes.
                  </p>
                ) : (
                  <div className="space-y-4 text-[14px]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-[19px] font-bold text-[#0B1221]">
                          {selectedReq.company}
                        </h2>
                        <p className="text-[13px] text-slate-500">
                          {selectedReq.fullName} · {selectedReq.sector}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteRequest(selectedReq.id);
                          setSelectedReq(null);
                          await loadData();
                          flash('ok', 'Demande supprimée.');
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Supprimer la demande"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 border-y border-slate-200 py-3 text-[13px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Email</span>
                        <a href={`mailto:${selectedReq.email}`} className="text-[#0066FF] inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" /> {selectedReq.email}
                        </a>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Téléphone</span>
                        <span className="font-mono tabular-nums">{selectedReq.phone}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Budget</span>
                        <span>{selectedReq.budget}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Délai</span>
                        <span>{selectedReq.timeline}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold text-slate-500">Description du besoin</p>
                      <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-slate-700">
                        {selectedReq.description}
                      </p>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold text-slate-700">Statut commercial</label>
                      <select
                        value={reqStatusDraft}
                        onChange={(e) => setReqStatusDraft(e.target.value as RequestStatus)}
                        className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-[13px]"
                      >
                        {REQUEST_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold text-slate-700">Notes internes</label>
                      <textarea
                        rows={4}
                        maxLength={2000}
                        value={reqNotesDraft}
                        onChange={(e) => setReqNotesDraft(e.target.value)}
                        className="mt-1 w-full border border-slate-300 px-3 py-2 text-[13px]"
                        placeholder="Compte rendu d'appel, prochaines actions..."
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveReq}
                      className="w-full py-2.5 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer"
                    >
                      Enregistrer le suivi
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: MESSAGES */}
          {activeTab === 'messages' && (
            <div className="bg-white border border-slate-200 divide-y divide-slate-200">
              {messages.length === 0 ? (
                <p className="p-8 text-[14px] text-slate-500">Aucun message de contact reçu.</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="p-6 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-display text-[16px] font-bold text-[#0B1221]">{msg.subject}</p>
                        <p className="text-[12px] text-slate-500">
                          {msg.fullName} · {msg.email} {msg.phone ? `· ${msg.phone}` : ''}
                        </p>
                      </div>
                      <select
                        value={msg.status}
                        onChange={async (e) => {
                          await adminUpdateMessageStatus(msg.id, e.target.value as ContactStatus);
                          await loadData();
                          flash('ok', 'Statut du message mis à jour.');
                        }}
                        className="border border-slate-300 bg-white px-2.5 py-1.5 text-[12px]"
                      >
                        <option value="Nouveau">Nouveau</option>
                        <option value="Traité">Traité</option>
                        <option value="Archivé">Archivé</option>
                      </select>
                    </div>
                    <p className="text-[14px] text-slate-700 whitespace-pre-wrap">{msg.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              {/* GitHub Sync Header Bar */}
              <div className="bg-white border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1221]">
                      <Github className="h-4 w-4" />
                      github.com/{settings.githubUsername || 'wills77'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{githubProjectsCount} dépôt(s) GitHub</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-emerald-700 font-medium">
                      {confirmedLiveCount} en production confirmé(s)
                    </span>
                  </div>
                  <p className="text-[12px] text-slate-500 tabular-nums">
                    Top 8 derniers projets en ligne · Dernière synchro : {formatSyncDate(settings.githubLastSyncAt)}
                    {settings.githubAutoSync ? ' · Synchronisation auto active (30 min)' : ' · Synchronisation manuelle'}
                  </p>
                  {syncSummary && (
                    <p className="text-[12px] text-[#0066FF] tabular-nums">
                      Résultat : +{syncSummary.added} ajouté(s), {syncSummary.updated} actualisé(s), {syncSummary.missing} masqué(s) hors top 8
                      {syncSummary.rateLimitRemaining !== null ? ` · Quota API restant : ${syncSummary.rateLimitRemaining}` : ''}
                      {syncSummary.warning ? ` · ${syncSummary.warning}` : ''}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={syncingGithub}
                    onClick={() => handleSyncGithub(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className={`h-4 w-4 ${syncingGithub ? 'animate-spin' : ''}`} />
                    {syncingGithub ? 'Synchronisation...' : 'Synchroniser avec GitHub'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleProjectSubmit} className="lg:col-span-5 bg-white border border-slate-200 p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-[17px] font-bold text-[#0B1221] flex items-center gap-2">
                      <Plus className="h-4 w-4 text-[#0066FF]" />
                      {editingProjId ? 'Éditer le projet' : 'Ajouter un projet'}
                    </h2>
                    {editingProjId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProjId(undefined);
                          setProjForm({ ...EMPTY_PROJ_FORM });
                        }}
                        className="text-[12px] text-slate-500 hover:text-[#0B1221] cursor-pointer"
                      >
                        Annuler
                      </button>
                    )}
                  </div>

                  {projForm.source === 'github' && (
                    <div className="border border-slate-200 bg-slate-50 px-3 py-2 text-[12px] text-slate-600 space-y-1">
                      <p className="font-medium text-[#0B1221]">
                        Source GitHub : {projForm.githubFullName || 'Dépôt synchronisé'}
                      </p>
                      <p>
                        Les modifications du titre, de la catégorie ou de la description verrouillent automatiquement les textes éditoriaux pour éviter leur écrasement lors des prochaines synchronisations.
                      </p>
                    </div>
                  )}

                  <input
                    required
                    placeholder="Nom du projet"
                    value={projForm.title}
                    onChange={(e) =>
                      setProjForm({
                        ...projForm,
                        title: e.target.value,
                        customEditorialLocked:
                          projForm.source === 'github' ? true : projForm.customEditorialLocked,
                      })
                    }
                    className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={projForm.domain}
                      onChange={(e) =>
                        setProjForm({
                          ...projForm,
                          domain: e.target.value as ProjectDomain,
                          customEditorialLocked:
                            projForm.source === 'github' ? true : projForm.customEditorialLocked,
                        })
                      }
                      className="border border-slate-300 bg-white px-3 py-2 text-[13px]"
                    >
                      {!PROJECT_DOMAINS.includes(projForm.domain as (typeof PROJECT_DOMAINS)[number]) && (
                        <option value={projForm.domain}>{projForm.domain} (ancien)</option>
                      )}
                      {PROJECT_DOMAINS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <select
                      value={projForm.productionConfirmed ? 'En production' : projForm.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as ProjectStatus;
                        setProjForm({
                          ...projForm,
                          status: nextStatus,
                          productionConfirmed:
                            nextStatus === 'En production' ? projForm.productionConfirmed : false,
                        });
                      }}
                      className="border border-slate-300 bg-white px-3 py-2 text-[13px]"
                    >
                      {PROJECT_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <input
                    placeholder="Secteur (optionnel)"
                    value={projForm.sector}
                    onChange={(e) => setProjForm({ ...projForm, sector: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                  />

                  <textarea
                    required
                    rows={3}
                    placeholder="Description"
                    value={projForm.description}
                    onChange={(e) =>
                      setProjForm({
                        ...projForm,
                        description: e.target.value,
                        customEditorialLocked:
                          projForm.source === 'github' ? true : projForm.customEditorialLocked,
                      })
                    }
                    className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                  />

                  <textarea
                    rows={2}
                    placeholder="Objectifs du projet (optionnel pour les dépôts GitHub)"
                    value={projForm.objectives}
                    onChange={(e) => setProjForm({ ...projForm, objectives: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                  />

                  <textarea
                    rows={2}
                    placeholder="Fonctionnalités (une par ligne)"
                    value={projForm.featuresText}
                    onChange={(e) => setProjForm({ ...projForm, featuresText: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                  />

                  <input
                    placeholder="Technologies (séparées par virgule)"
                    value={projForm.technologiesText}
                    onChange={(e) => setProjForm({ ...projForm, technologiesText: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                  />

                  <input
                    placeholder="Résultats documentés (laisser vide si non applicable)"
                    value={projForm.results}
                    onChange={(e) => setProjForm({ ...projForm, results: e.target.value })}
                    className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                  />

                  <div className="space-y-2 border-t border-slate-200 pt-3">
                    <label className="block text-[12px] font-semibold text-slate-700">
                      URL de démonstration / production
                    </label>
                    <input
                      type="url"
                      placeholder="https://mon-application.com"
                      value={projForm.demoUrl}
                      onChange={(e) => setProjForm({ ...projForm, demoUrl: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                    />
                    {(safeExternalUrl(projForm.detectedDemoUrl) || safeExternalUrl(projForm.homepageUrl)) && (
                      <div className="flex flex-wrap gap-2 text-[11px]">
                        {safeExternalUrl(projForm.homepageUrl) && (
                          <button
                            type="button"
                            onClick={() => setProjForm({ ...projForm, demoUrl: projForm.homepageUrl })}
                            className="text-[#0066FF] hover:underline cursor-pointer"
                          >
                            Utiliser homepage détectée
                          </button>
                        )}
                        {safeExternalUrl(projForm.detectedDemoUrl) &&
                          projForm.detectedDemoUrl !== projForm.homepageUrl && (
                            <button
                              type="button"
                              onClick={() => setProjForm({ ...projForm, demoUrl: projForm.detectedDemoUrl })}
                              className="text-[#0066FF] hover:underline cursor-pointer"
                            >
                              Utiliser URL README détectée
                            </button>
                          )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[12px] font-semibold text-slate-700">
                      Capture d’écran personnalisée (URL https://...)
                    </label>
                    <input
                      type="url"
                      placeholder="https://.../screenshot.png (optionnel)"
                      value={projForm.screenshotUrl}
                      onChange={(e) => setProjForm({ ...projForm, screenshotUrl: e.target.value })}
                      className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                    />
                  </div>

                  <select
                    value={projForm.visualKey}
                    onChange={(e) => setProjForm({ ...projForm, visualKey: e.target.value })}
                    className="w-full border border-slate-300 bg-white px-3 py-2 text-[13px]"
                  >
                    {VISUAL_KEYS.map((v) => (
                      <option key={v.value} value={v.value}>{v.label}</option>
                    ))}
                  </select>

                  <div className="space-y-2.5 border-t border-slate-200 pt-3 text-[13px]">
                    <label className="flex items-center gap-2 font-medium text-emerald-800">
                      <input
                        type="checkbox"
                        checked={projForm.productionConfirmed}
                        onChange={(e) =>
                          setProjForm({
                            ...projForm,
                            productionConfirmed: e.target.checked,
                            status: e.target.checked ? 'En production' : 'En développement',
                          })
                        }
                      />
                      Confirmer en production (LIVE PROJECTS)
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={projForm.featured}
                        onChange={(e) => setProjForm({ ...projForm, featured: e.target.checked })}
                      />
                      Mettre en avant sur la page d’accueil
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={projForm.customEditorialLocked}
                        onChange={(e) =>
                          setProjForm({ ...projForm, customEditorialLocked: e.target.checked })
                        }
                      />
                      Verrouiller les textes éditoriaux lors de la synchro
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={projForm.published}
                        onChange={(e) => setProjForm({ ...projForm, published: e.target.checked })}
                      />
                      Afficher dans le portfolio public
                    </label>
                    <label className="flex items-center gap-2 text-slate-600">
                      <input
                        type="checkbox"
                        checked={projForm.isDemo}
                        onChange={(e) => setProjForm({ ...projForm, isDemo: e.target.checked })}
                      />
                      Projet de démonstration
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer"
                  >
                    {editingProjId ? 'Mettre à jour le projet' : 'Enregistrer le projet'}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-4">
                  {/* List Filters */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'all', label: `Tous (${projects.length})` },
                        { id: 'github', label: `GitHub (${githubProjectsCount})` },
                        { id: 'live', label: `En production (${confirmedLiveCount})` },
                        { id: 'hidden', label: `Masqués (${projects.length - publishedProjectsCount})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setProjFilter(tab.id)}
                        className={`px-3 py-1.5 text-[12px] font-medium border transition-colors cursor-pointer tabular-nums ${
                          projFilter === tab.id
                            ? 'bg-[#0B1221] text-white border-[#0B1221]'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-[#0066FF]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="bg-white border border-slate-200 divide-y divide-slate-200">
                    {filteredAdminProjects.length === 0 ? (
                      <p className="p-8 text-[14px] text-slate-500">
                        Aucun projet dans cette vue.
                      </p>
                    ) : (
                      filteredAdminProjects.map((p) => {
                        const demoHref = safeExternalUrl(p.demoUrl || p.detectedDemoUrl || p.homepageUrl);
                        const repoHref = safeExternalUrl(p.githubUrl);

                        return (
                          <div key={p.id} className="p-5 space-y-2.5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-500">
                                  <span>{p.source === 'github' ? 'GitHub' : 'Manuel'}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{p.domain}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className={p.productionConfirmed ? 'font-semibold text-emerald-700' : ''}>
                                    {p.productionConfirmed ? 'En production' : p.status || 'En développement'}
                                  </span>
                                  {!p.published && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-amber-700 font-medium">Masqué</span>
                                    </>
                                  )}
                                  {p.featured && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-[#0066FF] font-medium">À la une</span>
                                    </>
                                  )}
                                  {p.customEditorialLocked && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-1 text-slate-600">
                                        <Lock className="h-3 w-3" /> Éditorial verrouillé
                                      </span>
                                    </>
                                  )}
                                </div>
                                <h3 className="mt-1 font-display text-[16px] font-semibold text-[#0B1221]">
                                  {p.title}
                                </h3>
                                {p.githubDeletedOrPrivate && (
                                  <p className="mt-1 text-[12px] text-red-700 font-medium">
                                    Dépôt supprimé ou devenu privé sur GitHub (conservé pour validation manuelle).
                                  </p>
                                )}
                                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-500 tabular-nums">
                                  {p.source === 'github' && (
                                    <span>
                                      {p.stars ?? 0} star(s) · {p.forks ?? 0} fork(s)
                                    </span>
                                  )}
                                  {demoHref && (
                                    <a
                                      href={demoHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[#0066FF] hover:underline"
                                    >
                                      <ExternalLink className="h-3 w-3" />
                                      {p.productionConfirmed ? 'En ligne' : 'URL détectée'}
                                    </a>
                                  )}
                                  {repoHref && (
                                    <a
                                      href={repoHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-slate-600 hover:text-[#0B1221]"
                                    >
                                      <Github className="h-3 w-3" />
                                      Dépôt
                                    </a>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0 text-[12px]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuickProjectUpdate(
                                      p,
                                      { published: !p.published },
                                      p.published ? 'Projet masqué.' : 'Projet publié.',
                                    )
                                  }
                                  className="p-1.5 text-slate-500 border border-slate-300 hover:border-[#0066FF] hover:text-[#0066FF] cursor-pointer"
                                  title={p.published ? 'Masquer du portfolio' : 'Afficher dans le portfolio'}
                                  aria-label={p.published ? 'Masquer' : 'Publier'}
                                >
                                  {p.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuickProjectUpdate(
                                      p,
                                      { featured: !p.featured },
                                      p.featured ? 'Retiré de la page d’accueil.' : 'Mis en avant sur l’accueil.',
                                    )
                                  }
                                  className={`p-1.5 border cursor-pointer ${
                                    p.featured
                                      ? 'text-[#0066FF] border-[#0066FF] bg-blue-50'
                                      : 'text-slate-500 border-slate-300 hover:border-[#0066FF] hover:text-[#0066FF]'
                                  }`}
                                  title={p.featured ? 'Retirer de l’accueil' : 'Mettre en avant sur l’accueil'}
                                  aria-label="Mettre en avant"
                                >
                                  <Star className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProjId(p.id);
                                    setProjForm({
                                      title: p.title,
                                      domain: p.domain,
                                      sector: p.sector || '',
                                      description: p.description,
                                      objectives: p.objectives || '',
                                      featuresText: (p.features || []).join('\n'),
                                      technologiesText: (p.technologies || []).join(', '),
                                      results: p.results || '',
                                      visualKey: p.visualKey || 'portfolioSaas',
                                      screenshotUrl: p.screenshotUrl || '',
                                      demoUrl: p.demoUrl || '',
                                      detectedDemoUrl: p.detectedDemoUrl || '',
                                      homepageUrl: p.homepageUrl || '',
                                      githubUrl: p.githubUrl || '',
                                      githubFullName: p.githubFullName || '',
                                      source: p.source || 'manual',
                                      githubRepoId: p.githubRepoId,
                                      readmeExcerpt: p.readmeExcerpt || '',
                                      languages: p.languages || [],
                                      topics: p.topics || [],
                                      stars: p.stars,
                                      forks: p.forks,
                                      githubCreatedAt: p.githubCreatedAt || '',
                                      githubUpdatedAt: p.githubUpdatedAt || '',
                                      lastSyncedAt: p.lastSyncedAt || '',
                                      status: p.productionConfirmed
                                        ? 'En production'
                                        : p.status || 'En développement',
                                      productionConfirmed: Boolean(p.productionConfirmed),
                                      featured: Boolean(p.featured),
                                      customEditorialLocked: Boolean(p.customEditorialLocked),
                                      githubDeletedOrPrivate: Boolean(p.githubDeletedOrPrivate),
                                      isDemo: Boolean(p.isDemo),
                                      published: Boolean(p.published),
                                    });
                                  }}
                                  className="px-2.5 py-1 border border-slate-300 hover:border-[#0066FF] cursor-pointer"
                                >
                                  Modifier
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminDeleteProject(p.id);
                                    await loadData();
                                    onCatalogChanged();
                                    flash('ok', 'Projet supprimé.');
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                                  aria-label="Supprimer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SERVICES */}
          {activeTab === 'services' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleServiceSubmit} className="lg:col-span-5 bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="font-display text-[17px] font-bold text-[#0B1221]">
                  {editingSvcId ? 'Modifier le service' : 'Ajouter un service'}
                </h2>
                <input
                  required
                  placeholder="Titre du service"
                  value={svcForm.title}
                  onChange={(e) => setSvcForm({ ...svcForm, title: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Catégorie"
                    value={svcForm.category}
                    onChange={(e) => setSvcForm({ ...svcForm, category: e.target.value })}
                    className="border border-slate-300 px-3 py-2 text-[13px]"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Ordre"
                    value={svcForm.order}
                    onChange={(e) => setSvcForm({ ...svcForm, order: Number(e.target.value) })}
                    className="border border-slate-300 px-3 py-2 text-[13px]"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Résumé court"
                  value={svcForm.summary}
                  onChange={(e) => setSvcForm({ ...svcForm, summary: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Description détaillée"
                  value={svcForm.description}
                  onChange={(e) => setSvcForm({ ...svcForm, description: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <textarea
                  rows={3}
                  placeholder="Prestations (une par ligne)"
                  value={svcForm.prestationsText}
                  onChange={(e) => setSvcForm({ ...svcForm, prestationsText: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <input
                  placeholder="Technologies (séparées par virgule)"
                  value={svcForm.technologiesText}
                  onChange={(e) => setSvcForm({ ...svcForm, technologiesText: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer"
                >
                  {editingSvcId ? 'Mettre à jour' : 'Enregistrer le service'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-slate-200 divide-y divide-slate-200">
                {services.map((s) => (
                  <div key={s.id} className="p-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[12px] text-slate-500 font-mono">0{s.order} · {s.category}</p>
                      <h3 className="font-display text-[16px] font-semibold text-[#0B1221]">{s.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSvcId(s.id);
                          setSvcForm({
                            slug: s.slug,
                            order: s.order,
                            title: s.title,
                            shortTitle: s.shortTitle,
                            category: s.category,
                            summary: s.summary,
                            description: s.description,
                            prestationsText: s.prestations.join('\n'),
                            technologiesText: s.technologies.join(', '),
                            outcomesText: (s.outcomes || []).join('\n'),
                            imageKey: s.imageKey || 'dataAnalytics',
                          });
                        }}
                        className="px-2.5 py-1 border border-slate-300 hover:border-[#0066FF] cursor-pointer"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteService(s.id);
                          await loadData();
                          onCatalogChanged();
                          flash('ok', 'Service supprimé.');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SOLUTIONS */}
          {activeTab === 'solutions' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleSolutionSubmit} className="lg:col-span-5 bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="font-display text-[17px] font-bold text-[#0B1221]">
                  {editingSolId ? 'Modifier la solution' : 'Ajouter un produit / solution'}
                </h2>
                <input
                  required
                  placeholder="Nom de la solution"
                  value={solForm.name}
                  onChange={(e) => setSolForm({ ...solForm, name: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <input
                  required
                  placeholder="Catégorie"
                  value={solForm.category}
                  onChange={(e) => setSolForm({ ...solForm, category: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Description"
                  value={solForm.description}
                  onChange={(e) => setSolForm({ ...solForm, description: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Problème résolu"
                  value={solForm.problemSolved}
                  onChange={(e) => setSolForm({ ...solForm, problemSolved: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <textarea
                  rows={3}
                  placeholder="Fonctionnalités (une par ligne)"
                  value={solForm.featuresText}
                  onChange={(e) => setSolForm({ ...solForm, featuresText: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <input
                  placeholder="Technologies (séparées par virgule)"
                  value={solForm.technologiesText}
                  onChange={(e) => setSolForm({ ...solForm, technologiesText: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <select
                  value={solForm.visualKey}
                  onChange={(e) => setSolForm({ ...solForm, visualKey: e.target.value })}
                  className="w-full border border-slate-300 bg-white px-3 py-2 text-[13px]"
                >
                  {VISUAL_KEYS.map((v) => (
                    <option key={v.value} value={v.value}>{v.label}</option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-[13px]">
                  <input
                    type="checkbox"
                    checked={solForm.published}
                    onChange={(e) => setSolForm({ ...solForm, published: e.target.checked })}
                  />
                  Publié sur le site
                </label>
                <button
                  type="submit"
                  className="w-full py-2.5 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer"
                >
                  {editingSolId ? 'Mettre à jour' : 'Enregistrer la solution'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-slate-200 divide-y divide-slate-200">
                {solutions.map((s) => (
                  <div key={s.id} className="p-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[12px] text-slate-500">{s.category} · {s.published ? 'Publié' : 'Masqué'}</p>
                      <h3 className="font-display text-[16px] font-semibold text-[#0B1221]">{s.name}</h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSolId(s.id);
                          setSolForm({
                            name: s.name,
                            category: s.category,
                            description: s.description,
                            problemSolved: s.problemSolved,
                            featuresText: s.features.join('\n'),
                            technologiesText: s.technologies.join(', '),
                            visualKey: s.visualKey || 'portfolioSaas',
                            published: s.published,
                          });
                        }}
                        className="px-2.5 py-1 border border-slate-300 hover:border-[#0066FF] cursor-pointer"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteSolution(s.id);
                          await loadData();
                          onCatalogChanged();
                          flash('ok', 'Solution supprimée.');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: ARTICLES */}
          {activeTab === 'articles' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleArticleSubmit} className="lg:col-span-5 bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="font-display text-[17px] font-bold text-[#0B1221]">
                  {editingArtId ? "Modifier l'article" : 'Rédiger un article'}
                </h2>
                <input
                  required
                  placeholder="Titre de l’article"
                  value={artForm.title}
                  onChange={(e) => setArtForm({ ...artForm, title: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={artForm.category}
                    onChange={(e) => setArtForm({ ...artForm, category: e.target.value })}
                    className="border border-slate-300 bg-white px-3 py-2 text-[13px]"
                  >
                    {BLOG_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={artForm.status}
                    onChange={(e) => setArtForm({ ...artForm, status: e.target.value as ArticleStatus })}
                    className="border border-slate-300 bg-white px-3 py-2 text-[13px]"
                  >
                    <option value="published">Publié</option>
                    <option value="draft">Brouillon</option>
                    <option value="scheduled">Programmé</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Auteur"
                    value={artForm.author}
                    onChange={(e) => setArtForm({ ...artForm, author: e.target.value })}
                    className="border border-slate-300 px-3 py-2 text-[13px]"
                  />
                  <input
                    type="date"
                    value={artForm.publishedDate}
                    onChange={(e) => setArtForm({ ...artForm, publishedDate: e.target.value })}
                    className="border border-slate-300 px-3 py-2 text-[13px]"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Extrait / chapô"
                  value={artForm.excerpt}
                  onChange={(e) => setArtForm({ ...artForm, excerpt: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <textarea
                  required
                  rows={6}
                  placeholder="Contenu complet de l'article (séparez les paragraphes par une ligne vide)"
                  value={artForm.content}
                  onChange={(e) => setArtForm({ ...artForm, content: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <input
                  placeholder="Titre SEO (optionnel)"
                  value={artForm.seoTitle}
                  onChange={(e) => setArtForm({ ...artForm, seoTitle: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-[13px]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer"
                >
                  {editingArtId ? 'Mettre à jour' : "Publier / Enregistrer l'article"}
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-slate-200 divide-y divide-slate-200">
                {articles.map((a) => (
                  <div key={a.id} className="p-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[12px] text-slate-500">
                        {a.category} · <span className="font-mono">{a.publishedDate}</span> · {a.status}
                      </p>
                      <h3 className="font-display text-[16px] font-semibold text-[#0B1221]">{a.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingArtId(a.id);
                          setArtForm({
                            slug: a.slug,
                            title: a.title,
                            excerpt: a.excerpt,
                            content: a.content,
                            category: a.category,
                            author: a.author,
                            readTime: a.readTime || '5 min de lecture',
                            visualKey: a.visualKey || 'blogStrategy',
                            status: a.status,
                            publishedDate: a.publishedDate,
                            seoTitle: a.seoTitle || '',
                            seoDescription: a.seoDescription || '',
                          });
                        }}
                        className="px-2.5 py-1 border border-slate-300 hover:border-[#0066FF] cursor-pointer"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteArticle(a.id);
                          await loadData();
                          onCatalogChanged();
                          flash('ok', 'Article supprimé.');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSettingsSubmit} className="max-w-2xl bg-white border border-slate-200 p-7 space-y-5">
              <h2 className="font-display text-[18px] font-bold text-[#0B1221]">
                Paramètres de contact, réseaux sociaux &amp; GitHub
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Site web</label>
                  <input
                    value={settings.website}
                    onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Email de contact</label>
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Téléphone</label>
                  <input
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Numéro WhatsApp (chiffres)</label>
                  <input
                    value={settings.whatsappNumber || ''}
                    onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                    placeholder="212664162077"
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Lien LinkedIn</label>
                  <input
                    value={settings.linkedinUrl || ''}
                    onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/company/..."
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Lien profil GitHub</label>
                  <input
                    value={settings.githubUrl || ''}
                    onChange={(e) => setSettings({ ...settings, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">
                    Nom d’utilisateur GitHub (affiche automatiquement les dépôts dans le Portfolio)
                  </label>
                  <input
                    value={settings.githubUsername || ''}
                    onChange={(e) => setSettings({ ...settings, githubUsername: e.target.value })}
                    placeholder="ex: wills77"
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px]"
                  />
                </div>
                <label className="flex items-center gap-2 text-[13px] text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.githubAutoSync)}
                    onChange={(e) => setSettings({ ...settings, githubAutoSync: e.target.checked })}
                  />
                  Synchronisation automatique périodique (toutes les 30 min)
                </label>
                <p className="text-[12px] text-slate-500 tabular-nums">
                  Dernière synchronisation GitHub : {formatSyncDate(settings.githubLastSyncAt)}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Ville / Adresse</label>
                  <input
                    value={settings.locationLabel || ''}
                    onChange={(e) => setSettings({ ...settings, locationLabel: e.target.value })}
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Latitude carte</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settings.mapLat ?? 33.5731}
                    onChange={(e) => setSettings({ ...settings, mapLat: Number(e.target.value) })}
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700">Longitude carte</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settings.mapLng ?? -7.5898}
                    onChange={(e) => setSettings({ ...settings, mapLng: Number(e.target.value) })}
                    className="mt-1 w-full border border-slate-300 px-3 py-2 text-[14px] font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer"
              >
                Enregistrer la configuration
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
