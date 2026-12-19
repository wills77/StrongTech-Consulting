import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { VisualAsset } from '../components/VisualAsset';
import type { ConsultingDomain, RoutePath, ServiceItem } from '../types';

interface ExpertisesPageProps {
  services: ServiceItem[];
  selectedSlug?: string;
  navigate: (path: RoutePath) => void;
  onStartProject: (domain: ConsultingDomain) => void;
}

const SLUG_TO_DOMAIN: Record<string, ConsultingDomain> = {
  'data-analytics': 'Data Analytics',
  'ai-solutions': 'Intelligence artificielle',
  'digital-transformation': 'Transformation digitale',
  automation: 'Automatisation',
  'web-software': 'Développement web',
  'it-cybersecurity': 'Consulting informatique',
};

export function ExpertisesPage({
  services,
  selectedSlug,
  navigate,
  onStartProject,
}: ExpertisesPageProps) {
  const activeService = selectedSlug
    ? services.find((s) => s.slug === selectedSlug)
    : undefined;

  if (activeService) {
    const mappedDomain = SLUG_TO_DOMAIN[activeService.slug] || 'Autre';
    return (
      <div className="bg-white">
        {/* Dark Editorial Header */}
        <section className="bg-[#060B16] text-white py-16 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <button
              type="button"
              onClick={() => navigate('/expertises')}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Toutes les expertises
            </button>

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-2 text-[13px] text-[#38BDF8]">
                  <span className="font-mono tabular-nums">0{activeService.order}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeService.category}</span>
                </div>
                <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.03em]">
                  {activeService.title}
                </h1>
                <p className="mt-5 text-[16px] leading-[1.7] text-slate-300 max-w-2xl">
                  {activeService.summary}
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => onStartProject(mappedDomain)}
                    className="inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer"
                  >
                    Solliciter ce service
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/ai-consultant')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold text-white border border-slate-600 hover:border-white transition-colors cursor-pointer"
                  >
                    Tester avec l’AI Consultant
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5">
                <VisualAsset
                  visualKey={activeService.imageKey}
                  alt={activeService.title}
                  aspectClass="aspect-[4/3] w-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Breakdown */}
        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-12">
                <div>
                  <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                    Approche du cabinet
                  </h2>
                  <p className="mt-4 text-[15px] leading-[1.75] text-slate-600">
                    {activeService.description}
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                    Prestations incluses
                  </h2>
                  <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                    {activeService.prestations.map((item) => (
                      <li key={item} className="flex items-start gap-3 py-4 text-[15px] text-slate-700">
                        <Check className="h-4 w-4 text-[#0066FF] shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-10">
                <div className="border border-slate-200 bg-[#F5F7FA] p-7">
                  <h3 className="font-display text-[17px] font-semibold text-[#0B1221]">
                    Technologies &amp; outils
                  </h3>
                  <p className="mt-4 text-[14px] leading-[1.8] text-slate-700 font-mono">
                    {activeService.technologies.join(' · ')}
                  </p>
                </div>

                {activeService.outcomes && activeService.outcomes.length > 0 && (
                  <div className="border border-slate-200 p-7">
                    <h3 className="font-display text-[17px] font-semibold text-[#0B1221]">
                      Bénéfices visés
                    </h3>
                    <ul className="mt-4 space-y-3 text-[14px] leading-[1.6] text-slate-600">
                      {activeService.outcomes.map((out) => (
                        <li key={out} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                          {out}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="border border-slate-200 p-7 bg-[#0B1221] text-white">
                  <h3 className="font-display text-[18px] font-semibold">
                    Parler de votre projet
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-300">
                    Obtenez une proposition de cadrage adaptée à vos objectifs et contraintes.
                  </p>
                  <button
                    type="button"
                    onClick={() => onStartProject(mappedDomain)}
                    className="mt-5 w-full py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer"
                  >
                    Faire une demande de consulting
                  </button>
                </div>
              </div>
            </div>

            {/* Other Services */}
            <div className="mt-20 pt-12 border-t border-slate-200">
              <h2 className="font-display text-[20px] font-bold text-[#0B1221]">
                Autres domaines d’expertise
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {services
                  .filter((s) => s.slug !== activeService.slug)
                  .slice(0, 3)
                  .map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => navigate(`/expertises/${s.slug}`)}
                      className="group text-left border border-slate-200 p-6 hover:border-[#0066FF] transition-colors cursor-pointer"
                    >
                      <p className="font-mono text-[12px] text-slate-400 tabular-nums">0{s.order}</p>
                      <h3 className="mt-2 font-display text-[17px] font-semibold text-[#0B1221] group-hover:text-[#0066FF] transition-colors">
                        {s.title}
                      </h3>
                      <p className="mt-2 text-[13px] text-slate-600 line-clamp-2">{s.summary}</p>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="bg-[#060B16] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p className="text-[13px] font-semibold text-[#38BDF8]">Nos domaines d’expertise</p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.03em]">
            Des compétences technologiques intégrées, du conseil au déploiement
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-[1.65] text-slate-300">
            Explorez nos six pôles d’intervention couvrant la Data, l’intelligence artificielle, la transformation digitale, l’automatisation, le développement logiciel et la cybersécurité.
          </p>
        </div>
      </section>

      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10 space-y-12">
          {services.map((service) => (
            <div
              key={service.id}
              className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 bg-white overflow-hidden"
            >
              <div className="lg:col-span-4">
                <VisualAsset
                  visualKey={service.imageKey}
                  alt={service.title}
                  aspectClass="h-full min-h-[240px] w-full"
                />
              </div>
              <div className="lg:col-span-8 p-7 lg:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[12px] text-slate-500">
                    <span className="font-mono tabular-nums">0{service.order}</span>
                    <span aria-hidden="true">·</span>
                    <span>{service.category}</span>
                  </div>
                  <h2 className="mt-2 font-display text-[24px] font-bold tracking-[-0.02em] text-[#0B1221]">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-[15px] leading-[1.65] text-slate-600">
                    {service.summary}
                  </p>
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px] text-slate-700">
                    {service.prestations.slice(0, 6).map((p) => (
                      <div key={p} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#0066FF] shrink-0" />
                        <span className="truncate">{p}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-[12px] font-mono text-slate-500">
                    {service.technologies.join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/expertises/${service.slug}`)}
                    className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#0066FF] hover:text-[#0052CC] transition-colors cursor-pointer"
                  >
                    Voir la page détaillée
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
