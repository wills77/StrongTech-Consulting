import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
  GitFork,
  Github,
  Star,
} from 'lucide-react';
import { VisualAsset } from '../components/VisualAsset';
import type { ConsultingDomain, ProjectItem, RoutePath } from '../types';

interface ProjectDetailPageProps {
  project: ProjectItem | undefined;
  allProjects: ProjectItem[];
  navigate: (path: RoutePath) => void;
  onStartProject: (domain: ConsultingDomain, prefill?: string) => void;
}

function mapCategoryToConsulting(domain: ProjectItem['domain']): ConsultingDomain {
  const d = domain.toLowerCase();
  if (d.includes('data') || d.includes('bi')) return 'Data Analytics';
  if (d.includes('ai') || d.includes('intelligence') || d.includes('artific')) {
    return 'Intelligence artificielle';
  }
  if (d.includes('auto')) return 'Automatisation';
  if (d.includes('digital')) return 'Transformation digitale';
  if (d.includes('web') || d.includes('saas')) return 'Développement web';
  return 'Autre';
}

function formatDate(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' });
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

export function ProjectDetailPage({
  project,
  allProjects,
  navigate,
  onStartProject,
}: ProjectDetailPageProps) {
  useEffect(() => {
    if (project) {
      document.title = `${project.title} – Portfolio | StrongTechConsulting`;
      const meta = document.querySelector('meta[name="description"]');
      if (meta && project.description) {
        meta.setAttribute('content', project.description.slice(0, 160));
      }
    }
  }, [project]);

  if (!project) {
    return (
      <div className="bg-white py-24">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h1 className="font-display text-[26px] font-bold text-[#0B1221]">
            Projet introuvable
          </h1>
          <p className="mt-3 text-[15px] text-slate-600">
            Ce projet n’est plus publié ou son identifiant est invalide.
          </p>
          <button
            type="button"
            onClick={() => navigate('/portfolio')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au portfolio
          </button>
        </div>
      </div>
    );
  }

  const liveUrl = safeHref(project.productionConfirmed ? project.demoUrl || project.detectedDemoUrl : project.demoUrl);
  const candidateUrl = safeHref(!project.productionConfirmed ? project.detectedDemoUrl || project.homepageUrl : '');
  const githubUrl = safeHref(project.githubUrl);
  const statusLabel = project.productionConfirmed
    ? 'En production'
    : project.status || 'En développement';

  const related = allProjects
    .filter((p) => p.id !== project.id)
    .sort((a, b) => Number(b.domain === project.domain) - Number(a.domain === project.domain))
    .slice(0, 3);

  return (
    <div className="bg-white">
      {/* Dark Editorial Header */}
      <section className="bg-[#060B16] text-white py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <button
            type="button"
            onClick={() => navigate('/portfolio')}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au portfolio
          </button>

          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-300">
                <span className="text-[#38BDF8] font-semibold">{project.domain}</span>
                <span aria-hidden="true">·</span>
                <span className={statusLabel === 'En production' ? 'text-emerald-300 font-medium' : 'text-slate-300'}>
                  {statusLabel}
                </span>
                {project.source === 'github' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Dépôt GitHub</span>
                  </>
                )}
                {project.isDemo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Projet de démonstration</span>
                  </>
                )}
              </div>

              <h1 className="mt-3 font-display text-[clamp(2rem,3.8vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.03em]">
                {project.title}
              </h1>

              {project.description && (
                <p className="mt-5 text-[16px] leading-[1.7] text-slate-300 max-w-2xl">
                  {project.description}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors"
                  >
                    Accéder au projet en ligne
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold text-white border border-slate-600 hover:border-white transition-colors"
                  >
                    <Github className="h-4 w-4" />
                    Code source GitHub
                  </a>
                )}
                {!liveUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onStartProject(
                        mapCategoryToConsulting(project.domain),
                        `Je souhaite échanger autour du projet « ${project.title} » (${project.domain}).`,
                      )
                    }
                    className="inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer"
                  >
                    Discuter d’un projet similaire
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {candidateUrl && !project.productionConfirmed && (
                <p className="mt-4 text-[13px] text-slate-400">
                  URL de démonstration détectée (statut de production en attente de confirmation) :{' '}
                  <a
                    href={candidateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#38BDF8] hover:underline break-all"
                  >
                    {candidateUrl}
                  </a>
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="border border-slate-700/80 overflow-hidden bg-[#0B1221]">
                <VisualAsset
                  visualKey={project.visualKey}
                  screenshotUrl={project.screenshotUrl}
                  alt={project.title}
                  aspectClass="aspect-[4/3] w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Details */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-10">
              {project.readmeExcerpt && (
                <div>
                  <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                    Présentation technique (extrait README)
                  </h2>
                  <div className="mt-4 space-y-4 text-[15px] leading-[1.75] text-slate-700 whitespace-pre-wrap">
                    {project.readmeExcerpt}
                  </div>
                </div>
              )}

              {project.objectives && (
                <div className={project.readmeExcerpt ? 'pt-8 border-t border-slate-200' : ''}>
                  <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                    Objectifs &amp; valeur ajoutée
                  </h2>
                  <p className="mt-4 text-[15px] leading-[1.75] text-slate-600">
                    {project.objectives}
                  </p>
                </div>
              )}

              {project.features && project.features.length > 0 && (
                <div className="pt-8 border-t border-slate-200">
                  <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                    Fonctionnalités identifiées
                  </h2>
                  <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                    {project.features.map((feat) => (
                      <li key={feat} className="py-3.5 text-[15px] text-slate-700">
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.results && (
                <div className="border border-slate-200 bg-[#F5F7FA] p-6">
                  <h3 className="text-[13px] font-semibold text-[#0B1221]">
                    Notes &amp; résultats documentés
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                    {project.results}
                  </p>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="border border-slate-200 bg-[#F5F7FA] p-6 space-y-5">
                <h2 className="font-display text-[17px] font-bold text-[#0B1221]">
                  Métadonnées du projet
                </h2>

                <div className="space-y-3 text-[13px]">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                    <span className="text-slate-500">Statut</span>
                    <span className="font-semibold text-[#0B1221]">{statusLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                    <span className="text-slate-500">Catégorie</span>
                    <span className="font-medium text-[#0B1221]">{project.domain}</span>
                  </div>
                  {project.githubFullName && (
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                      <span className="text-slate-500">Dépôt</span>
                      <span className="font-mono text-[12px] text-[#0B1221] truncate max-w-[180px]">
                        {project.githubFullName}
                      </span>
                    </div>
                  )}
                  {(typeof project.stars === 'number' || typeof project.forks === 'number') && (
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                      <span className="text-slate-500">Communauté GitHub</span>
                      <span className="inline-flex items-center gap-3 font-mono tabular-nums text-[#0B1221]">
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-slate-500" />
                          {project.stars ?? 0}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="h-3.5 w-3.5 text-slate-500" />
                          {project.forks ?? 0}
                        </span>
                      </span>
                    </div>
                  )}
                  {project.githubCreatedAt && (
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                      <span className="text-slate-500 inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> Créé le
                      </span>
                      <span className="text-[#0B1221] tabular-nums">
                        {formatDate(project.githubCreatedAt)}
                      </span>
                    </div>
                  )}
                  {project.githubUpdatedAt && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Dernière mise à jour</span>
                      <span className="text-[#0B1221] tabular-nums">
                        {formatDate(project.githubUpdatedAt)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {project.languages && project.languages.length > 0 && (
                <div className="border border-slate-200 p-6">
                  <h3 className="font-display text-[15px] font-bold text-[#0B1221]">
                    Langages détectés
                  </h3>
                  <p className="mt-3 font-mono text-[13px] leading-relaxed text-slate-700">
                    {project.languages.join(' · ')}
                  </p>
                </div>
              )}

              {project.technologies && project.technologies.length > 0 && (
                <div className="border border-slate-200 p-6">
                  <h3 className="font-display text-[15px] font-bold text-[#0B1221]">
                    Technologies &amp; topics
                  </h3>
                  <p className="mt-3 font-mono text-[13px] leading-relaxed text-slate-700">
                    {project.technologies.join(' · ')}
                  </p>
                </div>
              )}

              <div className="bg-[#0B1221] text-white p-6">
                <h3 className="font-display text-[17px] font-bold">
                  Un besoin similaire ?
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
                  Sollicitez StrongTechConsulting pour étudier l’adaptation de cette architecture à vos processus.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onStartProject(
                      mapCategoryToConsulting(project.domain),
                      `Je souhaite discuter d’une solution inspirée du projet « ${project.title} ».`,
                    )
                  }
                  className="mt-4 w-full py-2.5 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer"
                >
                  Démarrer un projet
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-[#F5F7FA] py-16">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <h2 className="font-display text-[22px] font-bold text-[#0B1221]">Autres projets</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate(`/portfolio/${p.id}`)}
                  className="group text-left bg-white border border-slate-200 p-6 hover:border-[#0066FF] transition-colors cursor-pointer"
                >
                  <p className="text-[12px] text-slate-500">
                    {p.domain} · {p.productionConfirmed ? 'En production' : p.status || 'En développement'}
                  </p>
                  <h3 className="mt-2 font-display text-[17px] font-semibold text-[#0B1221] group-hover:text-[#0066FF] transition-colors">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-[13px] text-slate-600 line-clamp-2">{p.description}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
