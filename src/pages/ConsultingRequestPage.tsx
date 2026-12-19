import { useEffect, useState, type FormEvent } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { BUDGET_OPTIONS, CONSULTING_DOMAINS, TIMELINE_OPTIONS } from '../data/catalog';
import { submitConsultingRequest } from '../lib/firestoreApi';
import type { ConsultingDomain, RoutePath } from '../types';

interface ConsultingRequestPageProps {
  prefillDomain?: ConsultingDomain;
  prefillDescription?: string;
  prefillSource?: string;
  navigate: (path: RoutePath) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ConsultingRequestPage({
  prefillDomain,
  prefillDescription,
  prefillSource,
  navigate,
}: ConsultingRequestPageProps) {
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState('');
  const [domain, setDomain] = useState<ConsultingDomain>(prefillDomain || 'Data Analytics');
  const [description, setDescription] = useState(prefillDescription || '');
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [timeline, setTimeline] = useState(TIMELINE_OPTIONS[1]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    if (prefillDomain) setDomain(prefillDomain);
    if (prefillDescription) setDescription(prefillDescription);
  }, [prefillDomain, prefillDescription]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Veuillez indiquer votre nom et prénom.');
      return;
    }
    if (company.trim().length < 2) {
      setError('Veuillez indiquer le nom de votre entreprise.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Veuillez saisir une adresse email valide.');
      return;
    }
    if (phone.trim().length < 5) {
      setError('Veuillez indiquer un numéro de téléphone valide.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Veuillez décrire votre besoin en au moins 15 caractères.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitConsultingRequest({
        fullName,
        company,
        email,
        phone,
        sector: sector.trim() || 'Non précisé',
        domain,
        description,
        budget,
        timeline,
        source: prefillSource || 'Espace Client',
      });
      setReferenceId(id);
    } catch {
      setError("L'enregistrement de votre demande a échoué. Veuillez vérifier vos informations et réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (referenceId) {
    return (
      <div className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-xl px-6">
          <div className="border border-slate-200 p-8 lg:p-12">
            <div className="inline-flex h-11 w-11 items-center justify-center bg-[#0066FF] text-white">
              <Check className="h-6 w-6" />
            </div>
            <h1 className="mt-6 font-display text-[26px] font-bold tracking-[-0.02em] text-[#0B1221]">
              Demande de consulting enregistrée
            </h1>
            <p className="mt-3 text-[15px] leading-[1.65] text-slate-600">
              Merci {fullName}. Votre demande pour <strong>{company}</strong> a bien été transmise à l’équipe StrongTechConsulting. Elle est désormais suivie sous la référence ci-dessous.
            </p>
            <div className="mt-6 bg-[#F5F7FA] border border-slate-200 px-4 py-3 font-mono text-[13px] text-[#0B1221] tabular-nums">
              Référence : {referenceId}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-5 py-2.5 text-[14px] font-semibold text-white bg-[#0B1221] hover:bg-[#111C33] transition-colors cursor-pointer"
              >
                Retour à l’accueil
              </button>
              <button
                type="button"
                onClick={() => {
                  setReferenceId(null);
                  setDescription('');
                }}
                className="px-5 py-2.5 text-[14px] font-semibold text-[#0B1221] border border-slate-300 hover:border-[#0B1221] transition-colors cursor-pointer"
              >
                Nouvelle demande
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="bg-[#060B16] text-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p className="text-[13px] font-semibold text-[#38BDF8]">Espace Client</p>
          <h1 className="mt-3 max-w-2xl font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em]">
            Solliciter une prestation de conseil
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.65] text-slate-300">
            Décrivez votre contexte et vos objectifs. Un consultant analysera votre demande et reviendra vers vous avec une proposition d’échange structurée.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-8 border border-slate-200 p-7 lg:p-10 space-y-6 bg-white"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="req-name" className="block text-[13px] font-semibold text-[#0B1221]">
                    Nom et prénom *
                  </label>
                  <input
                    id="req-name"
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="req-company" className="block text-[13px] font-semibold text-[#0B1221]">
                    Nom de l’entreprise *
                  </label>
                  <input
                    id="req-company"
                    type="text"
                    required
                    maxLength={140}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="req-email" className="block text-[13px] font-semibold text-[#0B1221]">
                    Adresse email *
                  </label>
                  <input
                    id="req-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="req-phone" className="block text-[13px] font-semibold text-[#0B1221]">
                    Téléphone *
                  </label>
                  <input
                    id="req-phone"
                    type="tel"
                    required
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+212 6 XX XX XX XX"
                    className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="req-sector" className="block text-[13px] font-semibold text-[#0B1221]">
                    Secteur d’activité *
                  </label>
                  <input
                    id="req-sector"
                    type="text"
                    required
                    maxLength={120}
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    placeholder="Ex. : Commerce, Industrie, Services, Santé..."
                    className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="req-domain" className="block text-[13px] font-semibold text-[#0B1221]">
                    Domaine de consulting recherché *
                  </label>
                  <select
                    id="req-domain"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value as ConsultingDomain)}
                    className="mt-1.5 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                  >
                    {CONSULTING_DOMAINS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="req-desc" className="block text-[13px] font-semibold text-[#0B1221]">
                  Description du besoin *
                </label>
                <textarea
                  id="req-desc"
                  required
                  rows={6}
                  maxLength={3000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Précisez vos enjeux, outils actuels, volumes ou objectifs attendus..."
                  className="mt-1.5 w-full border border-slate-300 px-3.5 py-3 text-[14px] focus:border-[#0066FF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="req-budget" className="block text-[13px] font-semibold text-[#0B1221]">
                    Budget estimatif *
                  </label>
                  <select
                    id="req-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="mt-1.5 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                  >
                    {BUDGET_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="req-timeline" className="block text-[13px] font-semibold text-[#0B1221]">
                    Délai souhaité *
                  </label>
                  <select
                    id="req-timeline"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="mt-1.5 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                  >
                    {TIMELINE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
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
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  'Transmettre ma demande'
                )}
              </button>
            </form>

            <aside className="lg:col-span-4 space-y-6">
              <div className="border border-slate-200 bg-[#F5F7FA] p-7">
                <h2 className="font-display text-[17px] font-bold text-[#0B1221]">
                  Déroulement après soumission
                </h2>
                <ol className="mt-4 space-y-4 text-[14px] text-slate-600">
                  <li className="flex gap-3">
                    <span className="font-mono text-[12px] text-[#0066FF] mt-0.5 tabular-nums">01</span>
                    <span>Enregistrement sécurisé de votre dossier dans notre espace de suivi.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-[12px] text-[#0066FF] mt-0.5 tabular-nums">02</span>
                    <span>Revue initiale de votre besoin et qualification des leviers techniques.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-[12px] text-[#0066FF] mt-0.5 tabular-nums">03</span>
                    <span>Proposition d’un appel de cadrage (Discovery) et d’une feuille de route.</span>
                  </li>
                </ol>
              </div>

              <div className="border border-slate-200 p-7">
                <h2 className="font-display text-[16px] font-bold text-[#0B1221]">
                  Pas encore certain de votre scope ?
                </h2>
                <p className="mt-2 text-[14px] text-slate-600">
                  Utilisez l’AI Business Consultant pour clarifier vos objectifs avant de soumettre votre demande.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/ai-consultant')}
                  className="mt-4 text-[13px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                >
                  Ouvrir l’AI Business Consultant
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
