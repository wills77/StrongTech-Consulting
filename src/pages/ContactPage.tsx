import { useState, type FormEvent } from 'react';
import { Check, ExternalLink, Globe, Loader2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { submitContactMessage } from '../lib/firestoreApi';
import type { SiteSettings } from '../types';

interface ContactPageProps {
  settings: SiteSettings;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage({ settings }: ContactPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Veuillez saisir une adresse email valide.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Votre message doit contenir au moins 10 caractères.');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage({ fullName, email, phone, subject, message });
      setSent(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setError("Impossible d'envoyer votre message pour le moment. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDigits = (settings.whatsappNumber || settings.phone || '').replace(/\D/g, '');
  const lat = Number.isFinite(settings.mapLat) ? settings.mapLat! : 33.5731;
  const lng = Number.isFinite(settings.mapLng) ? settings.mapLng! : -7.5898;
  const bbox = `${lng - 0.03},${lat - 0.02},${lng + 0.03},${lat + 0.02}`;
  const mapEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox,
  )}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div className="bg-white">
      <section className="bg-[#060B16] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p className="text-[13px] font-semibold text-[#38BDF8]">Contact</p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.03em]">
            Échangeons sur vos enjeux technologiques
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-[1.65] text-slate-300">
            Contactez directement StrongTechConsulting par email, téléphone, WhatsApp ou via le formulaire ci-dessous.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Direct Info Column */}
            <div className="lg:col-span-5 space-y-8">
              <div className="border border-slate-200 p-7 space-y-6">
                <h2 className="font-display text-[20px] font-bold text-[#0B1221]">
                  Coordonnées du cabinet
                </h2>

                <div className="space-y-4 text-[14px]">
                  <div className="flex items-start gap-3">
                    <Globe className="h-4 w-4 text-[#0066FF] shrink-0 mt-1" />
                    <div>
                      <p className="text-[12px] text-slate-500">Site web</p>
                      <p className="font-medium text-[#0B1221]">{settings.website}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-[#0066FF] shrink-0 mt-1" />
                    <div>
                      <p className="text-[12px] text-slate-500">Email</p>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="font-medium text-[#0B1221] hover:text-[#0066FF] transition-colors break-all"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-[#0066FF] shrink-0 mt-1" />
                    <div>
                      <p className="text-[12px] text-slate-500">Téléphone</p>
                      <a
                        href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                        className="font-mono font-medium text-[#0B1221] hover:text-[#0066FF] transition-colors tabular-nums"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                  {settings.locationLabel && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-[#0066FF] shrink-0 mt-1" />
                      <div>
                        <p className="text-[12px] text-slate-500">Localisation</p>
                        <p className="font-medium text-[#0B1221]">{settings.locationLabel}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-5 border-t border-slate-200 space-y-3">
                  {whatsappDigits && (
                    <a
                      href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                        'Bonjour StrongTechConsulting, je souhaite échanger au sujet d’un projet technologique.',
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[14px] font-semibold text-white bg-[#0B1221] hover:bg-[#111C33] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Contacter sur WhatsApp
                    </a>
                  )}

                  <div className="flex flex-wrap gap-4 pt-1 text-[13px]">
                    {settings.linkedinUrl ? (
                      <a
                        href={settings.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0066FF] hover:underline"
                      >
                        LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-slate-400">LinkedIn configurable en admin</span>
                    )}
                    {settings.githubUrl ? (
                      <a
                        href={settings.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0066FF] hover:underline"
                      >
                        GitHub <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-slate-400">GitHub configurable en admin</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Configurable Location Map */}
              <div className="border border-slate-200 overflow-hidden bg-[#F5F7FA]">
                <iframe
                  title="Carte de localisation StrongTechConsulting"
                  src={mapEmbedUrl}
                  className="h-60 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="px-4 py-3 text-[12px] text-slate-600 flex items-center justify-between">
                  <span>{settings.locationLabel || 'Localisation du cabinet'}</span>
                  <span className="font-mono tabular-nums">
                    {lat.toFixed(4)}, {lng.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="border border-slate-200 p-7 lg:p-10 bg-white">
                <h2 className="font-display text-[22px] font-bold text-[#0B1221]">
                  Envoyer un message
                </h2>
                <p className="mt-2 text-[14px] text-slate-600">
                  Pour un cadrage complet de projet, vous pouvez également utiliser le formulaire dédié de demande de consulting.
                </p>

                {sent ? (
                  <div className="mt-8 border border-slate-200 bg-[#F5F7FA] p-6">
                    <div className="inline-flex h-9 w-9 items-center justify-center bg-[#0066FF] text-white">
                      <Check className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-[18px] font-bold text-[#0B1221]">
                      Message bien envoyé
                    </h3>
                    <p className="mt-1.5 text-[14px] text-slate-600">
                      Merci pour votre prise de contact. Nous vous répondrons dans les meilleurs délais.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-4 text-[13px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                    >
                      Envoyer un autre message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="c-name" className="block text-[13px] font-semibold text-[#0B1221]">
                          Nom complet *
                        </label>
                        <input
                          id="c-name"
                          type="text"
                          required
                          maxLength={120}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="c-email" className="block text-[13px] font-semibold text-[#0B1221]">
                          Email *
                        </label>
                        <input
                          id="c-email"
                          type="email"
                          required
                          maxLength={160}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="c-phone" className="block text-[13px] font-semibold text-[#0B1221]">
                          Téléphone (optionnel)
                        </label>
                        <input
                          id="c-phone"
                          type="tel"
                          maxLength={40}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="c-subject" className="block text-[13px] font-semibold text-[#0B1221]">
                          Objet *
                        </label>
                        <input
                          id="c-subject"
                          type="text"
                          required
                          maxLength={160}
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          className="mt-1.5 w-full border border-slate-300 px-3.5 py-2.5 text-[14px] focus:border-[#0066FF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="c-msg" className="block text-[13px] font-semibold text-[#0B1221]">
                        Message *
                      </label>
                      <textarea
                        id="c-msg"
                        rows={6}
                        required
                        maxLength={2500}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="mt-1.5 w-full border border-slate-300 px-3.5 py-3 text-[14px] focus:border-[#0066FF] focus:outline-none"
                      />
                    </div>

                    {error && (
                      <div className="border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-[14px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Envoi...
                        </>
                      ) : (
                        'Envoyer le message'
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
