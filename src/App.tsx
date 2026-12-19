import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ExpertisesPage } from './pages/ExpertisesPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { AiConsultantPage } from './pages/AiConsultantPage';
import { BlogPage } from './pages/BlogPage';
import { ConsultingRequestPage } from './pages/ConsultingRequestPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import {
  DEFAULT_ARTICLES,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SOLUTIONS,
} from './data/catalog';
import {
  fetchPublicArticles,
  fetchPublicProjects,
  fetchPublicServices,
  fetchPublicSolutions,
  fetchSiteSettings,
} from './lib/firestoreApi';
import type {
  ArticleItem,
  ConsultingDomain,
  GitHubSyncedRepo,
  ProjectItem,
  RoutePath,
  ServiceItem,
  SiteSettings,
  SolutionItem,
} from './types';

function readInitialPath(): string {
  const path = window.location.pathname || '/';
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(readInitialPath);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [solutions, setSolutions] = useState<SolutionItem[]>(DEFAULT_SOLUTIONS);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [liveGithubProjects, setLiveGithubProjects] = useState<ProjectItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>(DEFAULT_ARTICLES);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const [prefill, setPrefill] = useState<{
    domain?: ConsultingDomain;
    description?: string;
    source?: string;
  }>({});

  const loadPublicCatalog = useCallback(async () => {
    const [svc, sol, proj, art, cfg] = await Promise.all([
      fetchPublicServices(),
      fetchPublicSolutions(),
      fetchPublicProjects(),
      fetchPublicArticles(),
      fetchSiteSettings(),
    ]);
    setServices(svc);
    setSolutions(sol);
    setProjects(proj);
    setArticles(art);
    setSettings(cfg);
  }, []);

  useEffect(() => {
    loadPublicCatalog();
  }, [loadPublicCatalog]);

  // Also preload the 8 latest live public GitHub repos when landing directly on /portfolio/:id or /
  useEffect(() => {
    const username = (settings.githubUsername || 'wills77').trim();
    if (!username || liveGithubProjects.length > 0) return;
    fetch(`/api/github/repos?username=${encodeURIComponent(username)}&onlyLive=true&limit=8`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.repos)) return;
        const mapped: ProjectItem[] = (data.repos as GitHubSyncedRepo[]).map((repo) => ({
          id: `gh-${repo.id}`,
          title: repo.name,
          domain: repo.suggestedCategory,
          description: repo.description || `Dépôt public GitHub (${repo.fullName}).`,
          objectives: '',
          readmeExcerpt: repo.readmeExcerpt,
          features: [],
          technologies: repo.technologies,
          languages: repo.languages,
          topics: repo.topics,
          visualKey: repo.suggestedVisualKey,
          source: 'github',
          githubRepoId: repo.id,
          githubFullName: repo.fullName,
          githubUrl: repo.url,
          homepageUrl: repo.homepageUrl,
          detectedDemoUrl: repo.detectedDemoUrl,
          stars: repo.stars,
          forks: repo.forks,
          githubCreatedAt: repo.createdAt,
          githubUpdatedAt: repo.updatedAt,
          status: repo.suggestedStatus,
          productionConfirmed: false,
          featured: false,
          isDemo: false,
          published: true,
        }));
        setLiveGithubProjects(mapped);
      })
      .catch(() => {});
  }, [settings.githubUsername, liveGithubProjects.length]);

  const combinedProjects = useMemo(() => {
    const hasSynced = projects.some((p) => p.source === 'github');
    if (hasSynced) {
      const ghLive = projects
        .filter(
          (p) =>
            p.source === 'github' &&
            p.published &&
            !p.githubDeletedOrPrivate &&
            Boolean(p.productionConfirmed || p.demoUrl || p.detectedDemoUrl || p.homepageUrl),
        )
        .sort((a, b) => (b.githubUpdatedAt || '').localeCompare(a.githubUpdatedAt || ''))
        .slice(0, 8);
      const manual = projects.filter((p) => p.source !== 'github' && p.published && !p.isDemo);
      return [...manual, ...ghLive];
    }
    if (liveGithubProjects.length > 0) {
      const nonDemo = projects.filter((p) => !p.isDemo && p.published);
      const ids = new Set(liveGithubProjects.map((r) => r.id));
      return [...nonDemo.filter((p) => !ids.has(p.id)), ...liveGithubProjects.slice(0, 8)];
    }
    return projects.filter((p) => p.published);
  }, [projects, liveGithubProjects]);

  useEffect(() => {
    const onPopState = () => setCurrentPath(readInitialPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: RoutePath) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startProjectWithPrefill = useCallback(
    (domain: ConsultingDomain, description?: string, source?: string) => {
      setPrefill({ domain, description, source });
      navigate('/demande-consulting');
    },
    [navigate],
  );

  // Dynamic page titles for SEO
  useEffect(() => {
    if (currentPath.startsWith('/blog/') || currentPath.startsWith('/portfolio/')) return;
    const titles: Record<string, string> = {
      '/': 'StrongTechConsulting – Digital, Data & AI Consulting',
      '/expertises': 'Nos Expertises – StrongTechConsulting',
      '/solutions': 'Solutions & Produits – StrongTechConsulting',
      '/portfolio': 'Our Work & Live Projects – StrongTechConsulting',
      '/ai-consultant': 'AI Business Consultant – StrongTechConsulting',
      '/blog': 'Insights & Technology – StrongTechConsulting',
      '/demande-consulting': 'Demande de Consulting – StrongTechConsulting',
      '/contact': 'Contact – StrongTechConsulting',
      '/admin': 'Administration – StrongTechConsulting',
    };
    document.title = titles[currentPath] || 'StrongTechConsulting – Digital, Data & AI Consulting';
  }, [currentPath]);

  const renderPage = () => {
    if (currentPath === '/admin') {
      return <AdminPage navigate={navigate} onCatalogChanged={loadPublicCatalog} />;
    }
    if (currentPath === '/expertises') {
      return (
        <ExpertisesPage
          services={services}
          navigate={navigate}
          onStartProject={(d) => startProjectWithPrefill(d, undefined, 'Page Expertises')}
        />
      );
    }
    if (currentPath.startsWith('/expertises/')) {
      const slug = currentPath.slice('/expertises/'.length);
      return (
        <ExpertisesPage
          services={services}
          selectedSlug={slug}
          navigate={navigate}
          onStartProject={(d) => startProjectWithPrefill(d, undefined, `Expertise: ${slug}`)}
        />
      );
    }
    if (currentPath === '/solutions') {
      return (
        <SolutionsPage
          solutions={solutions}
          onRequestSolution={(d, desc) => startProjectWithPrefill(d, desc, 'Catalogue Solutions')}
        />
      );
    }
    if (currentPath === '/portfolio') {
      return (
        <PortfolioPage
          projects={projects}
          settings={settings}
          navigate={navigate}
          onLiveReposLoaded={(items) => setLiveGithubProjects(items)}
        />
      );
    }
    if (currentPath.startsWith('/portfolio/')) {
      const projectId = currentPath.slice('/portfolio/'.length);
      const found =
        projects.find((p) => p.id === projectId) ||
        combinedProjects.find((p) => p.id === projectId);
      return (
        <ProjectDetailPage
          project={found}
          allProjects={combinedProjects}
          navigate={navigate}
          onStartProject={(d, desc) => startProjectWithPrefill(d, desc, `Projet: ${projectId}`)}
        />
      );
    }
    if (currentPath === '/ai-consultant') {
      return (
        <AiConsultantPage
          navigate={navigate}
          onForwardToRequest={(d, desc) =>
            startProjectWithPrefill(d, desc, 'AI Business Consultant')
          }
        />
      );
    }
    if (currentPath === '/blog') {
      return <BlogPage articles={articles} navigate={navigate} />;
    }
    if (currentPath.startsWith('/blog/')) {
      const slug = currentPath.slice('/blog/'.length);
      return <BlogPage articles={articles} selectedSlug={slug} navigate={navigate} />;
    }
    if (currentPath === '/demande-consulting') {
      return (
        <ConsultingRequestPage
          prefillDomain={prefill.domain}
          prefillDescription={prefill.description}
          prefillSource={prefill.source}
          navigate={navigate}
        />
      );
    }
    if (currentPath === '/contact') {
      return <ContactPage settings={settings} />;
    }
    return (
      <HomePage
        services={services}
        solutions={solutions}
        projects={combinedProjects}
        articles={articles}
        navigate={navigate}
      />
    );
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <Layout currentPath={currentPath} navigate={navigate} settings={settings}>
          {renderPage()}
        </Layout>
      </MotionConfig>
    </ErrorBoundary>
  );
}
