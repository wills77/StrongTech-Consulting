import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { AGENCY_VALUES, GENERATED_IMAGES, METHODOLOGY_STEPS } from '../data/catalog';
import { VisualAsset } from '../components/VisualAsset';
import { GSAP_EASE, gsap, ScrollTrigger } from '../lib/gsap';
import type { ArticleItem, ProjectItem, RoutePath, ServiceItem, SolutionItem } from '../types';

interface HomePageProps {
  services: ServiceItem[];
  solutions: SolutionItem[];
  projects: ProjectItem[];
  articles: ArticleItem[];
  navigate: (path: RoutePath) => void;
}

export function HomePage({ services, solutions, projects, articles, navigate }: HomePageProps) {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const currentStep = METHODOLOGY_STEPS[activeStepIndex];
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stepPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Hero entrance timeline
      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE } });
      tl.from('[data-hero="item"]', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        clearProps: 'transform,opacity',
      }).from(
        '[data-hero="pillar"]',
        {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        '-=0.35',
      );

      // Subtle scroll-linked parallax on hero visual
      const heroBg = rootRef.current?.querySelector('[data-hero="bg"]');
      const heroSection = rootRef.current?.querySelector('[data-hero="section"]');
      if (heroBg && heroSection) {
        gsap.to(heroBg, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Staggered ScrollTrigger reveals across sections
      const groups = gsap.utils.toArray<HTMLElement>('[data-gsap-group]');
      groups.forEach((group) => {
        const items = group.querySelectorAll('[data-gsap-item]');
        if (items.length === 0) return;
        gsap.from(items, {
          y: 24,
          opacity: 0,
          duration: 0.62,
          stagger: 0.07,
          ease: GSAP_EASE,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 84%',
            once: true,
          },
        });
      });

      ScrollTrigger.refresh();
    });

    return () => mm.revert();
  }, [projects.length, services.length]);

  // Smooth GSAP transition when switching methodology steps
  useEffect(() => {
    if (!stepPanelRef.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        stepPanelRef.current,
        { y: 12, opacity: 0.15 },
        { y: 0, opacity: 1, duration: 0.36, ease: 'power2.out', clearProps: 'transform,opacity' },
      );
    });
    return () => mm.revert();
  }, [activeStepIndex]);

  return (
    <div ref={rootRef}>
      {/* HERO SECTION — Midnight Navy + Architectural Network Visual */}
      <section data-hero="section" className="relative overflow-hidden bg-[#060B16] text-white">
        <div className="absolute inset-0">
          <img
            data-hero="bg"
            src={GENERATED_IMAGES.hero}
            alt="Architecture visuelle représentant l’interconnexion entre données, intelligence artificielle et systèmes d’entreprise"
            referrerPolicy="no-referrer"
            className="h-[115%] w-full -mt-[4%] object-cover opacity-45 will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060B16] via-[#060B16]/88 to-[#060B16]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060B16] via-transparent to-[#060B16]/40" />
        </div>

        <div className="relative mx-auto max-w-[1280px] px-6 py-24 lg:px-10 lg:py-32">
          <div className="max-w-3xl">
            <p data-hero="item" className="text-[13px] font-medium tracking-[0.02em] text-[#38BDF8]">
              Digital, Data &amp; AI Consulting
            </p>
            <h1
              data-hero="item"
              className="mt-5 font-display text-[clamp(2.25rem,4.5vw,3.9rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white"
            >
              Transformez vos données en décisions. Votre technologie en avantage concurrentiel.
            </h1>
            <p
              data-hero="item"
              className="mt-6 max-w-2xl text-[16px] lg:text-[18px] leading-[1.65] text-slate-300"
            >
              StrongTechConsulting accompagne les entreprises dans leur transformation digitale grâce à la Data, l’intelligence artificielle, l’automatisation et des solutions technologiques innovantes.
            </p>

            <div data-hero="item" className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/expertises')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer whitespace-nowrap"
              >
                Découvrir nos expertises
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/demande-consulting')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-[14px] font-semibold text-white border border-slate-500/70 hover:border-white hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                Démarrer un projet
              </button>
            </div>
          </div>

          {/* Clean Full-Width Architectural Pillars Row */}
          <div className="mt-20 grid grid-cols-1 gap-8 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Domaines d’expertise', value: '06 Pôles' },
              { label: 'Méthodologie structurée', value: '05 Étapes' },
              { label: 'Diagnostic assisté', value: 'AI Consultant' },
              { label: 'Accompagnement', value: 'Stratégie → Déploiement' },
            ].map((item) => (
              <div key={item.label} data-hero="pillar">
                <p className="text-[12px] text-slate-400">{item.label}</p>
                <p className="mt-1 font-display text-[17px] font-semibold text-white tracking-[-0.01em] tabular-nums">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUI SOMMES-NOUS — Editorial Split */}
      <section className="bg-white py-24 lg:py-28">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p className="text-[13px] font-semibold text-[#0066FF]">Qui sommes-nous ?</p>
              <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#0B1221]">
                Un partenaire technologique orienté impact opérationnel
              </h2>
              <p className="mt-5 text-[15px] leading-[1.7] text-slate-600">
                StrongTechConsulting est un cabinet de conseil technologique qui aide les entreprises, PME, startups et organisations à résoudre leurs enjeux opérationnels et stratégiques grâce à la Data, à l’intelligence artificielle et au développement numérique.
              </p>
              <p className="mt-4 text-[15px] leading-[1.7] text-slate-600">
                Notre vision : accompagner durablement l’évolution vers des modèles de fonctionnement plus performants, automatisés et intelligents, sans complexité superflue.
              </p>
              <button
                type="button"
                onClick={() => navigate('/ai-consultant')}
                className="mt-8 inline-flex items-center gap-2 text-[14px] font-semibold text-[#0066FF] hover:text-[#0052CC] transition-colors cursor-pointer"
              >
                Évaluer votre besoin avec l’AI Business Consultant
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div data-gsap-group className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10 border-t border-slate-200 pt-8 lg:border-t-0 lg:pt-2">
              {[
                {
                  num: '01',
                  title: 'Une approche orientée résultats',
                  text: 'Chaque initiative est cadrée autour d’objectifs concrets : fiabilité de la donnée, gain de temps sur les processus ou clarté décisionnelle.',
                },
                {
                  num: '02',
                  title: 'Des solutions adaptées aux besoins réels',
                  text: 'Pas de sur-ingénierie : nous choisissons la pile technologique proportionnée à votre taille, votre maturité et votre budget.',
                },
                {
                  num: '03',
                  title: 'Une expertise multidisciplinaire',
                  text: 'Alliance entre Data Analytics, intelligence artificielle, automatisation, ingénierie logicielle et cybersécurité opérationnelle.',
                },
                {
                  num: '04',
                  title: 'De la stratégie à la mise en œuvre',
                  text: 'Nous ne nous arrêtons pas à l’audit : nous concevons, intégrons, déployons et formons vos équipes pour une adoption pérenne.',
                },
              ].map((pillar) => (
                <div key={pillar.num} data-gsap-item className="border-t border-slate-200 pt-5">
                  <span className="font-mono text-[12px] font-medium text-slate-400 tabular-nums">
                    {pillar.num}
                  </span>
                  <h3 className="mt-2 font-display text-[17px] font-semibold text-[#0B1221]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.65] text-slate-600">{pillar.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Valeurs */}
          <div data-gsap-group className="mt-20 border-t border-slate-200 pt-10">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-3 lg:grid-cols-6">
              {AGENCY_VALUES.map((val) => (
                <div key={val.index} data-gsap-item>
                  <p className="font-mono text-[11px] text-slate-400 tabular-nums">{val.index}</p>
                  <p className="mt-1 font-display text-[15px] font-semibold text-[#0B1221]">
                    {val.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NOS EXPERTISES — Asymmetric Interactive Grid */}
      <section className="bg-[#F5F7FA] py-24 lg:py-28 border-y border-slate-200">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-[#0066FF]">Nos expertises</p>
              <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#0B1221]">
                Six pôles complémentaires pour accélérer votre transformation
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/expertises')}
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#0B1221] hover:text-[#0066FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Voir le détail des prestations
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div data-gsap-group className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, idx) => (
              <button
                key={service.id}
                data-gsap-item
                type="button"
                onClick={() => navigate(`/expertises/${service.slug}`)}
                className={`group flex flex-col text-left bg-white border border-slate-200 hover:border-[#0066FF] transition-colors overflow-hidden cursor-pointer ${
                  idx === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className={`w-full overflow-hidden ${idx === 0 ? 'aspect-[21/9]' : 'aspect-[16/9]'}`}>
                  <VisualAsset
                    visualKey={service.imageKey}
                    alt={service.title}
                    aspectClass="h-full w-full"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 lg:p-7">
                  <div className="flex items-center gap-2 text-[12px] text-slate-500">
                    <span className="font-mono tabular-nums">0{service.order}</span>
                    <span aria-hidden="true">·</span>
                    <span>{service.category}</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-[20px] font-bold tracking-[-0.02em] text-[#0B1221] group-hover:text-[#0066FF] transition-colors">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.65] text-slate-600 flex-1">
                    {service.summary}
                  </p>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-[12px] text-slate-500 truncate">
                      {service.technologies.slice(0, 4).join(' · ')}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#0066FF] shrink-0 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MÉTHODOLOGIE INTERACTIVE EN 5 ÉTAPES */}
      <section className="bg-[#0B1221] text-white py-24 lg:py-28">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold text-[#38BDF8]">Notre méthodologie</p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.025em]">
              Un processus rigoureux en cinq étapes
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-slate-300">
              Sélectionnez chaque phase pour explorer la démarche d’accompagnement de StrongTechConsulting.
            </p>
          </div>

          {/* Interactive Stepper Bar */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-5 border border-slate-700/80 divide-y sm:divide-y-0 sm:divide-x divide-slate-700/80">
            {METHODOLOGY_STEPS.map((step, idx) => {
              const active = idx === activeStepIndex;
              return (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`p-5 text-left transition-colors cursor-pointer ${
                    active ? 'bg-[#0066FF] text-white' : 'bg-[#0B1221] text-slate-300 hover:bg-[#111C33]'
                  }`}
                >
                  <span
                    className={`font-mono text-[12px] tabular-nums ${
                      active ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {step.number}
                  </span>
                  <p className="mt-1.5 font-display text-[16px] font-semibold whitespace-nowrap">
                    {step.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Step Detail Panel */}
          <div
            ref={stepPanelRef}
            className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 border border-slate-800 bg-[#060B16] p-8 lg:p-10"
          >
            <div className="lg:col-span-7">
              <div className="text-[12px] font-mono text-[#38BDF8] tabular-nums">
                Étape {currentStep.number} sur 05
              </div>
              <h3 className="mt-2 font-display text-[26px] font-bold tracking-[-0.02em] text-white">
                {currentStep.number}. {currentStep.title} — {currentStep.subtitle}
              </h3>
              <p className="mt-4 text-[15px] leading-[1.7] text-slate-300">
                {currentStep.description}
              </p>
            </div>
            <div className="lg:col-span-5 lg:border-l lg:border-slate-800 lg:pl-8 flex flex-col justify-between">
              <div>
                <h4 className="text-[13px] font-semibold text-white">Livrables principaux</h4>
                <ul className="mt-4 space-y-3 text-[14px] text-slate-300">
                  {currentStep.deliverables.map((del) => (
                    <li key={del} className="pb-2.5 border-b border-slate-800/80 last:border-b-0">
                      {del}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROJETS MIS EN AVANT — Our Work */}
      {projects.length > 0 && (() => {
        const rankedProjects = [...projects]
          .sort((a, b) => {
            const score = (p: ProjectItem) =>
              (p.featured ? 4 : 0) + (p.productionConfirmed ? 2 : 0) + (p.source === 'github' ? 1 : 0);
            const diff = score(b) - score(a);
            if (diff !== 0) return diff;
            return (b.githubUpdatedAt || '').localeCompare(a.githubUpdatedAt || '');
          })
          .slice(0, 3);

        return (
          <section className="bg-[#F5F7FA] py-24 lg:py-28 border-b border-slate-200">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-[13px] font-semibold text-[#0066FF]">Our Work</p>
                  <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#0B1221]">
                    Solutions déployées et projets techniques en action
                  </h2>
                  <p className="mt-3 text-[15px] leading-[1.65] text-slate-600">
                    Une sélection issue de notre portfolio et de nos dépôts techniques publics, distinguant clairement les solutions confirmées en production.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/portfolio')}
                  className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#0B1221] hover:text-[#0066FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Voir tout le portfolio
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div data-gsap-group className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rankedProjects.map((project) => {
                  const statusText = project.productionConfirmed
                    ? 'En production'
                    : project.status || (project.isDemo ? 'Projet de démonstration' : 'En développement');
                  const techList =
                    project.technologies.length > 0
                      ? project.technologies.slice(0, 3)
                      : (project.languages || []).slice(0, 3);

                  return (
                    <button
                      key={project.id}
                      data-gsap-item
                      type="button"
                      onClick={() => navigate(`/portfolio/${project.id}`)}
                      className={`group flex flex-col text-left bg-white border transition-colors overflow-hidden cursor-pointer ${
                        project.productionConfirmed
                          ? 'border-emerald-300/80 hover:border-emerald-600'
                          : 'border-slate-200 hover:border-[#0066FF]'
                      }`}
                    >
                      <div className="w-full aspect-[16/9] overflow-hidden bg-slate-100">
                        <VisualAsset
                          visualKey={project.visualKey}
                          screenshotUrl={project.screenshotUrl}
                          alt={project.title}
                          aspectClass="h-full w-full"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-500">
                          <span>{project.domain}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              project.productionConfirmed
                                ? 'font-semibold text-emerald-700'
                                : 'text-slate-600'
                            }
                          >
                            {statusText}
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-display text-[19px] font-bold tracking-[-0.02em] text-[#0B1221] group-hover:text-[#0066FF] transition-colors">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-[14px] leading-[1.6] text-slate-600 line-clamp-2 flex-1">
                          {project.description}
                        </p>
                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                          <span className="text-[12px] text-slate-500 truncate">
                            {techList.length > 0 ? techList.join(' · ') : project.source === 'github' ? 'GitHub' : 'StrongTechConsulting'}
                          </span>
                          <ArrowRight className="h-4 w-4 text-[#0066FF] shrink-0 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })()}

      {/* AI BUSINESS CONSULTANT SPOTLIGHT */}
      <section className="bg-white py-24 lg:py-28">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div data-gsap-group className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center border border-slate-200 bg-[#F5F7FA]">
            <div data-gsap-item className="lg:col-span-7 p-8 lg:p-14">
              <p className="text-[13px] font-semibold text-[#0066FF]">AI Business Consultant</p>
              <h2 className="mt-3 font-display text-[clamp(1.65rem,2.8vw,2.35rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#0B1221]">
                Décrivez votre enjeu métier, obtenez une première orientation technologique structurée
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-slate-600 max-w-xl">
                Notre assistant intelligent analyse votre problématique (facturation, analyse des ventes, support client, gestion des stocks), identifie le domaine concerné, propose une approche réaliste et prépare la transmission vers nos consultants.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/ai-consultant')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer"
                >
                  Lancer le diagnostic
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div data-gsap-item className="lg:col-span-5 h-full">
              <VisualAsset
                visualKey="aiSolutions"
                alt="Illustration d’un réseau intelligent pour l’AI Business Consultant"
                aspectClass="h-full min-h-[280px] w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* APERÇU SOLUTIONS & INSIGHTS */}
      <section className="bg-white pb-24 lg:pb-28">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex items-end justify-between border-b border-slate-200 pb-4">
                <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                  Solutions phares
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/solutions')}
                  className="text-[13px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                >
                  Tout voir
                </button>
              </div>
              <div className="divide-y divide-slate-200">
                {solutions.slice(0, 4).map((sol) => (
                  <button
                    key={sol.id}
                    type="button"
                    onClick={() => navigate('/solutions')}
                    className="group w-full py-5 text-left flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <p className="text-[12px] text-slate-500">{sol.category}</p>
                      <h3 className="mt-1 font-display text-[17px] font-semibold text-[#0B1221] group-hover:text-[#0066FF] transition-colors">
                        {sol.name}
                      </h3>
                      <p className="mt-1 text-[14px] text-slate-600 line-clamp-2">{sol.description}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#0066FF] shrink-0 mt-5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="flex items-end justify-between border-b border-slate-200 pb-4">
                <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                  Derniers articles
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/blog')}
                  className="text-[13px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                >
                  Explorer le blog
                </button>
              </div>
              <div className="divide-y divide-slate-200">
                {articles.slice(0, 3).map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => navigate(`/blog/${art.slug}`)}
                    className="group w-full py-5 text-left flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[12px] text-slate-500">
                        <span>{art.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{art.publishedDate}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-[17px] font-semibold leading-snug text-[#0B1221] group-hover:text-[#0066FF] transition-colors">
                        {art.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] text-slate-600 line-clamp-2">{art.excerpt}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#0066FF] shrink-0 mt-5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
