import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { gsap, ScrollTrigger } from '../lib/gsap';
import type { RoutePath, SiteSettings } from '../types';

interface LayoutProps {
  currentPath: string;
  navigate: (path: RoutePath) => void;
  settings: SiteSettings;
  children: ReactNode;
}

const NAV_LINKS: Array<{ label: string; path: RoutePath }> = [
  { label: 'Expertises', path: '/expertises' },
  { label: 'Solutions', path: '/solutions' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Insights', path: '/blog' },
  { label: 'Contact', path: '/contact' },
];

export function Layout({ currentPath, navigate, settings, children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const isActive = (path: RoutePath) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const handleNav = (path: RoutePath) => {
    setMobileOpen(false);
    navigate(path);
  };

  const isAdminRoute = currentPath === '/admin';

  useEffect(() => {
    if (isAdminRoute || !progressRef.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(progressRef.current, { scaleX: 0 });
      gsap.to(progressRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.15,
        },
      });
    });

    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => {
      window.clearTimeout(timer);
      mm.revert();
    };
  }, [currentPath, isAdminRoute]);

  if (isAdminRoute) {
    return <div className="min-h-screen bg-[#F5F7FA] text-[#0B1221]">{children}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1221]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066FF] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="StrongTechConsulting Accueil"
          >
            <BrandMark tone="light" />
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Navigation principale">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleNav(link.path)}
                  className={`relative py-1 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#0066FF]' : 'text-slate-600 hover:text-[#0B1221]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[22px] h-[2px] bg-[#0066FF]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('/demande-consulting')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Démarrer un projet
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center text-[#0B1221] border border-slate-200 cursor-pointer"
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-6 py-5 space-y-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => handleNav(link.path)}
                className={`block w-full text-left py-2.5 text-[15px] font-medium border-b border-slate-100 ${
                  isActive(link.path) ? 'text-[#0066FF]' : 'text-slate-700'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('/ai-consultant')}
              className="block w-full text-left py-2.5 text-[15px] font-medium border-b border-slate-100 text-slate-700"
            >
              AI Business Consultant
            </button>
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className="block w-full text-left py-2.5 text-[15px] font-medium text-slate-500"
            >
              Espace administrateur
            </button>
            <button
              type="button"
              onClick={() => handleNav('/demande-consulting')}
              className="mt-4 w-full py-3 text-[14px] font-semibold text-white bg-[#0066FF]"
            >
              Démarrer un projet
            </button>
          </div>
        )}
        <div
          ref={progressRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-[#0066FF]"
        />
      </header>

      <main className="flex-1">{children}</main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-800 bg-[#060B16] text-slate-300">
        <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
            <div className="md:col-span-4 space-y-4">
              <button type="button" onClick={() => handleNav('/')} className="cursor-pointer">
                <BrandMark tone="dark" />
              </button>
              <p className="max-w-xs text-[14px] leading-relaxed text-slate-400">
                Accélérez votre transformation. Exploitez le potentiel de la technologie, de la Data et de l’intelligence artificielle.
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-[13px] font-semibold text-white">Cabinet</h3>
              <ul className="space-y-2.5 text-[14px] text-slate-400">
                <li>
                  <button type="button" onClick={() => handleNav('/expertises')} className="hover:text-white transition-colors cursor-pointer">
                    Nos expertises
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/solutions')} className="hover:text-white transition-colors cursor-pointer">
                    Solutions &amp; produits
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/portfolio')} className="hover:text-white transition-colors cursor-pointer">
                    Portfolio &amp; démonstrations
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/blog')} className="hover:text-white transition-colors cursor-pointer">
                    Insights &amp; Technology
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-[13px] font-semibold text-white">Plateforme</h3>
              <ul className="space-y-2.5 text-[14px] text-slate-400">
                <li>
                  <button type="button" onClick={() => handleNav('/ai-consultant')} className="hover:text-white transition-colors cursor-pointer">
                    AI Business Consultant
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/demande-consulting')} className="hover:text-white transition-colors cursor-pointer">
                    Demande de consulting
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/contact')} className="hover:text-white transition-colors cursor-pointer">
                    Contact
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('/admin')} className="hover:text-white transition-colors cursor-pointer">
                    Espace administrateur
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-[13px] font-semibold text-white">Contact direct</h3>
              <ul className="space-y-2 text-[14px] text-slate-400">
                <li>{settings.website}</li>
                <li>
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-white transition-colors">
                    {settings.contactEmail}
                  </a>
                </li>
                <li className="font-mono tabular-nums text-[13px]">{settings.phone}</li>
                {settings.locationLabel && <li>{settings.locationLabel}</li>}
              </ul>
              <div className="flex items-center gap-4 pt-2 text-[13px] text-slate-400">
                {settings.linkedinUrl && (
                  <a
                    href={settings.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#38BDF8] transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
                {settings.githubUrl && (
                  <a
                    href={settings.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#38BDF8] transition-colors"
                  >
                    GitHub
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[13px] text-slate-500">
            <p>© {new Date().getFullYear()} StrongTechConsulting. Tous droits réservés.</p>
            <p>Digital · Data Analytics · Intelligence Artificielle</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
