import { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { VisualAsset } from '../components/VisualAsset';
import type { ConsultingDomain, SolutionItem } from '../types';

interface SolutionsPageProps {
  solutions: SolutionItem[];
  onRequestSolution: (domain: ConsultingDomain, prefill: string) => void;
}

const mapCategoryToDomain = (cat: string): ConsultingDomain => {
  const lower = cat.toLowerCase();
  if (lower.includes('business') || lower.includes('bi') || lower.includes('data')) return 'Data Analytics';
  if (lower.includes('ia') || lower.includes('artificielle')) return 'Intelligence artificielle';
  if (lower.includes('auto')) return 'Automatisation';
  if (lower.includes('rh') || lower.includes('logistique')) return 'Transformation digitale';
  return 'Développement web';
};

export function SolutionsPage({ solutions, onRequestSolution }: SolutionsPageProps) {
  const [selected, setSelected] = useState<SolutionItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('Toutes');

  const categories = ['Toutes', ...Array.from(new Set(solutions.map((s) => s.category)))];
  const filtered =
    categoryFilter === 'Toutes'
      ? solutions
      : solutions.filter((s) => s.category === categoryFilter);

  return (
    <div className="bg-white">
      <section className="bg-[#060B16] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p className="text-[13px] font-semibold text-[#38BDF8]">Solutions &amp; Produits</p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.03em]">
            Des accélérateurs numériques conçus pour les enjeux d’entreprise
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-[1.65] text-slate-300">
            Découvrez nos solutions modulaires prêtes à être adaptées à vos processus : gestion d’entreprise, Business Intelligence, stocks, RH, assistants IA et automatisation.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-6">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#0B1221] text-white'
                    : 'bg-[#F5F7FA] text-slate-600 hover:text-[#0B1221]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((sol) => (
              <article
                key={sol.id}
                className="group flex flex-col border border-slate-200 bg-white overflow-hidden"
              >
                <VisualAsset
                  visualKey={sol.visualKey}
                  alt={sol.name}
                  aspectClass="aspect-[16/10] w-full"
                />
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[12px] text-slate-500">{sol.category}</p>
                  <h2 className="mt-1.5 font-display text-[20px] font-bold tracking-[-0.02em] text-[#0B1221]">
                    {sol.name}
                  </h2>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-slate-600">
                    {sol.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-slate-100 text-[13px] text-slate-600 flex-1">
                    <span className="font-semibold text-[#0B1221]">Problème résolu : </span>
                    {sol.problemSolved}
                  </div>
                  <div className="mt-5 text-[12px] font-mono text-slate-500">
                    {sol.technologies.join(' · ')}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(sol)}
                    className="mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 text-[13px] font-semibold text-[#0066FF] border border-[#0066FF]/30 hover:bg-[#0066FF] hover:text-white transition-colors cursor-pointer"
                  >
                    Découvrir la solution
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B16]/70 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center bg-white/95 text-[#0B1221] border border-slate-200 hover:border-[#0B1221] cursor-pointer"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
            <VisualAsset
              visualKey={selected.visualKey}
              alt={selected.name}
              aspectClass="aspect-[21/9] w-full"
            />
            <div className="p-7 lg:p-9">
              <p className="text-[12px] text-[#0066FF] font-semibold">{selected.category}</p>
              <h2 className="mt-1.5 font-display text-[26px] font-bold tracking-[-0.02em] text-[#0B1221]">
                {selected.name}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.7] text-slate-600">{selected.description}</p>

              <div className="mt-6 bg-[#F5F7FA] border border-slate-200 p-5">
                <h3 className="text-[13px] font-semibold text-[#0B1221]">Problème résolu</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  {selected.problemSolved}
                </p>
              </div>

              <div className="mt-6">
                <h3 className="text-[14px] font-semibold text-[#0B1221]">Fonctionnalités clés</h3>
                <ul className="mt-3 space-y-2.5 text-[14px] text-slate-700">
                  {selected.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#0066FF] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-[12px] font-mono text-slate-500">
                  {selected.technologies.join(' · ')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const sol = selected;
                    setSelected(null);
                    onRequestSolution(
                      mapCategoryToDomain(sol.category),
                      `Je souhaite en savoir plus sur la solution « ${sol.name} » (${sol.category}) et évaluer son adaptation à mon entreprise.`,
                    );
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Demander une démonstration
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
