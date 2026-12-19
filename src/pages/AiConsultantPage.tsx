import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Loader2, Send } from 'lucide-react';
import type { AiAnalysis, ConsultingDomain, RoutePath } from '../types';

interface AiConsultantPageProps {
  navigate: (path: RoutePath) => void;
  onForwardToRequest: (domain: ConsultingDomain, description: string) => void;
}

const EXAMPLE_PROMPTS = [
  'Je souhaite automatiser la gestion de mes factures et relances clients.',
  'Je veux analyser les ventes de mon entreprise par région et par produit.',
  'Je souhaite créer un tableau de bord pour suivre mes performances opérationnelles.',
  'Je veux intégrer l’IA dans mon service client pour qualifier les demandes.',
  'Je souhaite digitaliser la gestion de mes stocks multi-entrepôts.',
];

export function AiConsultantPage({ navigate, onForwardToRequest }: AiConsultantPageProps) {
  const [problem, setProblem] = useState('');
  const [sector, setSector] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);

  const runAnalysis = async (e?: FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptText = (customPrompt ?? problem).trim();
    if (promptText.length < 10) {
      setError('Veuillez décrire votre besoin en au moins 10 caractères.');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const response = await fetch('/api/ai-consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: promptText, sector, companySize }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Impossible d'obtenir une analyse pour le moment.");
      }
      setAnalysis(data.analysis as AiAnalysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la consultation IA.');
    } finally {
      setLoading(false);
    }
  };

  const handleForward = () => {
    if (!analysis) return;
    const summaryText = [
      `Problématique initiale : ${problem.trim()}`,
      sector ? `Secteur : ${sector}` : '',
      `Orientation AI Consultant : ${analysis.summary}`,
      `Service recommandé : ${analysis.recommendedServiceTitle}`,
      `Approche envisagée : ${analysis.approach.join(' ; ')}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    onForwardToRequest(analysis.domain, summaryText);
  };

  return (
    <div className="bg-white">
      <section className="bg-[#060B16] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p className="text-[13px] font-semibold text-[#38BDF8]">AI Business Consultant</p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.03em]">
            Un premier diagnostic technologique structuré en quelques secondes
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-[1.65] text-slate-300">
            Décrivez un défi métier ou opérationnel. Notre assistant identifie le domaine concerné, propose une approche réaliste et prépare le cadrage pour nos consultants.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            {/* Input Panel */}
            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={runAnalysis} className="border border-slate-200 bg-[#F5F7FA] p-6 lg:p-8 space-y-5">
                <div>
                  <label htmlFor="ai-problem" className="block text-[14px] font-semibold text-[#0B1221]">
                    Décrivez votre problématique
                  </label>
                  <textarea
                    id="ai-problem"
                    rows={5}
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    placeholder="Ex. : Nous passons trop de temps chaque semaine à consolider nos ventes dans plusieurs fichiers Excel..."
                    className="mt-2 w-full border border-slate-300 bg-white px-3.5 py-3 text-[14px] text-[#0B1221] focus:border-[#0066FF] focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ai-sector" className="block text-[13px] font-medium text-slate-700">
                      Secteur (optionnel)
                    </label>
                    <input
                      id="ai-sector"
                      type="text"
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      placeholder="Ex. : Retail, Santé, BTP"
                      className="mt-1.5 w-full border border-slate-300 bg-white px-3 py-2 text-[14px] focus:border-[#0066FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ai-size" className="block text-[13px] font-medium text-slate-700">
                      Taille (optionnel)
                    </label>
                    <select
                      id="ai-size"
                      value={companySize}
                      onChange={(e) => setCompanySize(e.target.value)}
                      className="mt-1.5 w-full border border-slate-300 bg-white px-3 py-2 text-[14px] focus:border-[#0066FF] focus:outline-none"
                    >
                      <option value="">Non précisé</option>
                      <option value="Indépendant / Startup">Indépendant / Startup</option>
                      <option value="PME (10 à 50 collaborateurs)">PME (10 à 50)</option>
                      <option value="ETI (50 à 250 collaborateurs)">ETI (50 à 250)</option>
                      <option value="Grande entreprise (250+)">Grande entreprise (250+)</option>
                    </select>
                  </div>
                </div>

                {error && (
                  <div className="border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyse en cours...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Analyser ma problématique
                    </>
                  )}
                </button>

                <p className="text-[12px] leading-relaxed text-slate-500">
                  Cette pré-analyse est indicative. StrongTechConsulting ne garantit aucun résultat financier sans audit préalable et cadrage contractuel.
                </p>
              </form>

              <div>
                <h2 className="text-[13px] font-semibold text-[#0B1221]">Exemples de problématiques</h2>
                <div className="mt-3 divide-y divide-slate-200 border border-slate-200">
                  {EXAMPLE_PROMPTS.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => {
                        setProblem(example);
                        runAnalysis(undefined, example);
                      }}
                      className="w-full text-left px-4 py-3 text-[13px] text-slate-700 hover:bg-[#F5F7FA] hover:text-[#0066FF] transition-colors cursor-pointer"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Output Panel */}
            <div className="lg:col-span-7">
              {!analysis && !loading && (
                <div className="border border-slate-200 p-10 lg:p-14 text-left bg-white">
                  <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                    Ce que vous obtiendrez
                  </h2>
                  <ul className="mt-6 space-y-4 text-[15px] text-slate-600">
                    {[
                      'Identification précise du domaine technologique concerné',
                      'Proposition d’une approche méthodologique réaliste étape par étape',
                      'Recommandation d’outils adaptés et bénéfices opérationnels attendus',
                      'Questions de cadrage à préparer pour un atelier Discovery',
                      'Possibilité de transmettre directement cette analyse à notre équipe',
                    ].map((line, i) => (
                      <li key={line} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-b-0">
                        <span className="font-mono text-[12px] text-[#0066FF] mt-1 tabular-nums">
                          0{i + 1}
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {loading && (
                <div className="border border-slate-200 p-14 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-[#0066FF] mx-auto" />
                  <p className="mt-4 font-display text-[17px] font-semibold text-[#0B1221]">
                    Structuration de la recommandation...
                  </p>
                  <p className="mt-1 text-[14px] text-slate-500">
                    Identification du domaine, des outils pertinents et des étapes de mise en œuvre.
                  </p>
                </div>
              )}

              {analysis && (
                <div className="border border-slate-200 bg-white divide-y divide-slate-200">
                  <div className="p-7 lg:p-9 bg-[#0B1221] text-white">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#38BDF8]">
                      <span>Domaine identifié : {analysis.domain}</span>
                    </div>
                    <h2 className="mt-2 font-display text-[24px] font-bold tracking-[-0.02em]">
                      {analysis.recommendedServiceTitle}
                    </h2>
                    <p className="mt-3 text-[15px] leading-[1.65] text-slate-300">
                      {analysis.summary}
                    </p>
                  </div>

                  <div className="p-7 lg:p-9 space-y-8">
                    <div>
                      <h3 className="font-display text-[16px] font-bold text-[#0B1221]">
                        Approche technologique recommandée
                      </h3>
                      <ol className="mt-4 space-y-3 text-[14px] leading-[1.6] text-slate-700">
                        {analysis.approach.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <span className="font-mono text-[12px] text-[#0066FF] mt-0.5 tabular-nums">
                              0{idx + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-200">
                      <div>
                        <h3 className="font-display text-[15px] font-bold text-[#0B1221]">
                          Bénéfices attendus
                        </h3>
                        <ul className="mt-3 space-y-2 text-[14px] text-slate-600">
                          {analysis.expectedBenefits.map((b, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Check className="h-4 w-4 text-[#0066FF] shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-display text-[15px] font-bold text-[#0B1221]">
                          Informations à préciser en Discovery
                        </h3>
                        <ul className="mt-3 space-y-2 text-[14px] text-slate-600 list-disc pl-5">
                          {analysis.informationNeeded.map((info, idx) => (
                            <li key={idx}>{info}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-200">
                      <p className="text-[12px] font-semibold text-slate-500">Outils &amp; technologies envisagés</p>
                      <p className="mt-1.5 font-mono text-[13px] text-[#0B1221]">
                        {analysis.suggestedTools.join(' · ')}
                      </p>
                    </div>

                    <div className="bg-[#F5F7FA] border border-slate-200 p-5">
                      <p className="text-[13px] font-semibold text-[#0B1221]">Prochaine étape suggérée</p>
                      <p className="mt-1 text-[14px] text-slate-600">{analysis.nextStep}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={handleForward}
                        className="inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors cursor-pointer"
                      >
                        Transmettre ma demande à l’agence
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/expertises/${analysis.recommendedServiceSlug}`)}
                        className="inline-flex items-center gap-2 px-5 py-3 text-[14px] font-semibold text-[#0B1221] border border-slate-300 hover:border-[#0B1221] transition-colors cursor-pointer"
                      >
                        Consulter ce service
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
