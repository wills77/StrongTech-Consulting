import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, GitFork, Github, Loader2, Star } from 'lucide-react';
import { PROJECT_DOMAINS, PROJECT_STATUSES } from '../data/catalog';
import { VisualAsset } from '../components/VisualAsset';
import { GSAP_EASE, gsap } from '../lib/gsap';
import type {
  GitHubSyncedRepo,
  ProjectItem,
  ProjectStatus,
  RoutePath,
  SiteSettings,
} from '../types';

interface PortfolioPageProps {
  projects: ProjectItem[];
  settings: SiteSettings;
  navigate: (path: RoutePath) => void;
  onLiveReposLoaded?: (items: ProjectItem[]) => void;
}

function normalizeCategory(domain: ProjectItem['domain']): string {
  switch (domain) {
    case 'Data Analytics':
      return 'Data Analytics & BI';
    case 'Intelligence artificielle':
      return 'Artificial Intelligence';
    case 'Développement web':
      return 'Web Development';
    case 'Applications SaaS':
      return 'SaaS Applications';
    case 'Automatisation':
      return 'Business Automation';
    case 'Digitalisation':
      return 'Digital Solutions';
    default:
      return domain;
  }
}

function repoToProjectItem(repo: GitHubSyncedRepo): ProjectItem {
  return {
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
  };
}

function safeHref(url?: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export function PortfolioPage({
  projects,
  settings,
  navigate,
  onLiveReposLoaded,
}: PortfolioPageProps) {
  const [activeCategory, setActiveCategory] = useState<string>('Tous');
  const [activeStatus, setActiveStatus] = useState<string>('Tous');
  const [liveGithubRepos, setLiveGithubRepos] = useState<ProjectItem[]>([]);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<string>('');
  const pageRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const githubUsername = (settings.githubUsername || 'wills77').trim();

  // Check whether admin has already synced GitHub repos into Firestore
  const hasSyncedGithubInDb = useMemo(
    () => projects.some((p) => p.source === 'github'),
    [projects],
  );

  // Fetch the 8 latest live public GitHub repos automatically
  useEffect(() => {
    if (!githubUsername) return;
    let cancelled = false;
    setGithubLoading(true);
    setGithubError(null);

    fetch(`/api/github/repos?username=${encodeURIComponent(githubUsername)}&onlyLive=true&limit=8`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erreur lors du chargement GitHub.');
        if (cancelled) return;
        const mapped = Array.isArray(data.repos)
          ? (data.repos as GitHubSyncedRepo[]).map(repoToProjectItem)
          : [];
        setLiveGithubRepos(mapped);
        setLastFetchedAt(data.fetchedAt || '');
        if (onLiveReposLoaded && mapped.length > 0) {
          onLiveReposLoaded(mapped);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setGithubError(err instanceof Error ? err.message : 'Erreur de connexion à GitHub.');
        }
      })
      .finally(() => {
        if (!cancelled) setGithubLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [githubUsername, onLiveReposLoaded]);

  // Keep only the 8 latest GitHub projects in production (with live URL or admin confirmation)
  const mergedProjects = useMemo(() => {
    if (hasSyncedGithubInDb) {
      const ghLatest = projects
        .filter(
          (p) =>
            p.source === 'github' &&
            p.published &&
            !p.githubDeletedOrPrivate &&
            Boolean(p.productionConfirmed || safeHref(p.demoUrl || p.detectedDemoUrl || p.homepageUrl)),
        )
        .sort((a, b) => (b.githubUpdatedAt || '').localeCompare(a.githubUpdatedAt || ''))
        .slice(0, 8);
      const uniqueManual = projects.filter(
        (p) => p.source !== 'github' && !p.isDemo && p.published,
      );
      return [...uniqueManual, ...ghLatest];
    }

    if (liveGithubRepos.length > 0) {
      const nonDemoCustom = projects.filter((p) => !p.isDemo && p.published);
      const liveIds = new Set(liveGithubRepos.map((r) => r.id));
      const uniqueCustom = nonDemoCustom.filter((c) => !liveIds.has(c.id));
      return [...uniqueCustom, ...liveGithubRepos.slice(0, 8)];
    }

    // Fallback to existing published projects (clearly labeled if demo) if GitHub API is unreachable
    return projects.filter((p) => p.published);
  }, [projects, liveGithubRepos, hasSyncedGithubInDb]);

  const confirmedProductionCount = useMemo(
    () =>
      mergedProjects.filter(
        (p) => p.productionConfirmed === true && p.status === 'En production',
      ).length,
    [mergedProjects],
  );

  const filteredProjects = useMemo(() => {
    return mergedProjects.filter((p) => {
      const cat = normalizeCategory(p.domain);
      const matchesCat = activeCategory === 'Tous' || cat === activeCategory;
      const status: ProjectStatus = p.productionConfirmed
        ? 'En production'
        : p.status || 'En développement';
      const matchesStatus = activeStatus === 'Tous' || status === activeStatus;
      return matchesCat && matchesStatus;
    });
  }, [mergedProjects, activeCategory, activeStatus]);

  const syncTimestamp = settings.githubLastSyncAt || lastFetchedAt;

  // GSAP Hero entrance on mount
  useEffect(() => {
    if (!pageRef.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-portfolio-hero="item"]', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: GSAP_EASE,
        clearProps: 'transform,opacity',
      });
    });
    return () => mm.revert();
  }, []);

  // GSAP Staggered card animation when filtered projects update
  useEffect(() => {
    if (!gridRef.current || filteredProjects.length === 0) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = gridRef.current?.querySelectorAll('[data-project-card]');
      if (!cards || cards.length === 0) return;
      gsap.fromTo(
        cards,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: GSAP_EASE,
          clearProps: 'transform,opacity',
        },
      );
    });
    return () => mm.revert();
  }, [filteredProjects, activeCategory, activeStatus]);

  return (
    <div ref={pageRef} className="bg-white">
      {/* HERO: OUR WORK — TECHNOLOGY IN ACTION */}
      <section className="bg-[#060B16] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl">
              <p data-portfolio-hero="item" className="text-[13px] font-semibold text-[#38BDF8]">
                Our Work — Technology in Action
              </p>
              <h1
                data-portfolio-hero="item"
                className="mt-3 font-display text-[clamp(2rem,3.8vw,3.3rem)] font-bold leading-[1.08] tracking-[-0.03em]"
              >
                Les projets réalisés
              </h1>
              <p
                data-portfolio-hero="item"
                className="mt-5 max-w-2xl text-[16px] leading-[1.65] text-slate-300"
              >
                Sélection de nos applications les plus récemment mises à jour et déployées en ligne depuis{' '}
                <a
                  href={`https://github.com/${encodeURIComponent(githubUsername)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline decoration-[#38BDF8]/60 underline-offset-4 hover:text-[#38BDF8]"
                >
                  github.com/{githubUsername}
                </a>
                .
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
              <a
                href={`https://github.com/${encodeURIComponent(githubUsername)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold text-white border border-slate-600 hover:border-white transition-colors whitespace-nowrap"
              >
                <Github className="h-4 w-4" />
                Profil GitHub
              </a>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-8 gap-y-2 text-[13px] text-slate-400">
            <span className="font-mono tabular-nums text-white">
              {mergedProjects.length} projets sélectionnés
            </span>
            <span className="font-mono tabular-nums">
              {confirmedProductionCount} confirmé(s) dans l’admin
            </span>
            {syncTimestamp && (
              <span>
                Actualisé le{' '}
                {new Date(syncTimestamp).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* UNIFIED GALLERY: LIVE PROJECTS — NOS SOLUTIONS EN PRODUCTION */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[13px] font-semibold text-[#0066FF]">
                Live Projects — Nos solutions en production
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] font-bold tracking-[-0.02em] text-[#0B1221]">
                Applications accessibles en ligne
              </h2>
            </div>
            {confirmedProductionCount === 0 && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="text-[13px] font-medium text-[#0066FF] hover:underline whitespace-nowrap cursor-pointer"
              >
                Confirmer les statuts dans l’administration
              </button>
            )}
          </div>

          {githubError && !hasSyncedGithubInDb && (
            <div className="mb-8 border border-amber-200 bg-amber-50 px-5 py-4 text-[14px] text-amber-900">
              {githubError}
            </div>
          )}

          {/* Filter Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-center gap-2">
              {['Tous', ...PROJECT_DOMAINS].map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCategory === category
                      ? 'bg-[#0066FF] text-white'
                      : 'bg-[#F5F7FA] text-slate-600 hover:text-[#0B1221]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <label htmlFor="status-filter" className="text-[12px] text-slate-500 whitespace-nowrap">
                Statut
              </label>
              <select
                id="status-filter"
                value={activeStatus}
                onChange={(e) => setActiveStatus(e.target.value)}
                className="border border-slate-300 bg-white px-3 py-2 text-[13px] text-[#0B1221] focus:border-[#0066FF] focus:outline-none"
              >
                <option value="Tous">Tous les statuts</option>
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {githubLoading && liveGithubRepos.length === 0 && !hasSyncedGithubInDb ? (
            <div className="mt-16 flex flex-col items-center justify-center text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-[#0066FF]" />
              <p className="mt-3 text-[14px]">
                Récupération des projets en ligne depuis github.com/{githubUsername}...
              </p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="mt-12 border border-slate-200 p-12 text-center text-slate-600">
              Aucun projet ne correspond aux filtres sélectionnés.
            </div>
          ) : (
            <div ref={gridRef} className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => {
                const statusLabel: ProjectStatus = project.productionConfirmed
                  ? 'En production'
                  : project.status || 'En développement';
                const liveUrl = safeHref(
                  project.productionConfirmed
                    ? project.demoUrl || project.detectedDemoUrl || project.homepageUrl
                    : project.demoUrl || project.detectedDemoUrl || project.homepageUrl,
                );
                const repoUrl = safeHref(project.githubUrl);

                return (
                  <article
                    key={project.id}
                    data-project-card
                    className={`group flex flex-col border bg-white overflow-hidden transition-colors ${
                      project.productionConfirmed
                        ? 'border-emerald-400 hover:border-emerald-600'
                        : 'border-slate-200 hover:border-[#0066FF]'
                    }`}
                  >
                    <div
                      onClick={() => navigate(`/portfolio/${project.id}`)}
                      className="cursor-pointer"
                    >
                      <VisualAsset
                        visualKey={project.visualKey}
                        screenshotUrl={project.screenshotUrl}
                        alt={project.title}
                        aspectClass="aspect-[16/10] w-full"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-500">
                        <span className="text-[#0B1221] font-medium">
                          {normalizeCategory(project.domain)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            project.productionConfirmed
                              ? 'text-emerald-700 font-semibold'
                              : liveUrl
                                ? 'text-[#0066FF] font-medium'
                                : statusLabel === 'Archivé'
                                  ? 'text-slate-400'
                                  : 'text-slate-600'
                          }
                        >
                          {project.productionConfirmed
                            ? 'En production'
                            : liveUrl
                              ? 'Déployé en ligne'
                              : statusLabel}
                        </span>
                        {project.githubUpdatedAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {new Date(project.githubUpdatedAt).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-[19px] font-bold leading-snug tracking-[-0.015em] text-[#0B1221]">
                        <button
                          type="button"
                          onClick={() => navigate(`/portfolio/${project.id}`)}
                          className="text-left group-hover:text-[#0066FF] transition-colors cursor-pointer"
                        >
                          {project.title.replace(' (Projet de démonstration)', '')}
                        </button>
                      </h3>

                      <p className="mt-2.5 text-[14px] leading-[1.6] text-slate-600 flex-1 line-clamp-3">
                        {project.description || 'Description disponible sur le dépôt GitHub.'}
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-2 text-[12px] font-mono text-slate-500">
                        <span className="truncate">
                          {project.technologies.length > 0
                            ? project.technologies.slice(0, 3).join(' · ')
                            : 'Technologies non précisées'}
                        </span>
                        {project.source === 'github' && (
                          <span className="inline-flex items-center gap-2.5 shrink-0 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3.5 w-3.5" />
                              {project.stars ?? 0}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <GitFork className="h-3.5 w-3.5" />
                              {project.forks ?? 0}
                            </span>
                          </span>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                        {liveUrl ? (
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors whitespace-nowrap"
                          >
                            Ouvrir le site
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigate(`/portfolio/${project.id}`)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-[13px] font-semibold text-white bg-[#0B1221] hover:bg-[#0066FF] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Voir le projet
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/portfolio/${project.id}`)}
                          className="inline-flex items-center justify-center px-3 py-2 text-[13px] font-medium text-[#0B1221] border border-slate-300 hover:border-[#0B1221] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Détails
                        </button>
                        {repoUrl && (
                          <a
                            href={repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-2.5 py-2 text-[13px] font-medium text-[#0B1221] border border-slate-300 hover:border-[#0B1221] transition-colors whitespace-nowrap"
                            aria-label="Code source GitHub"
                          >
                            <Github className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
