import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { BLOG_CATEGORIES } from '../data/catalog';
import { VisualAsset } from '../components/VisualAsset';
import type { ArticleItem, RoutePath } from '../types';

interface BlogPageProps {
  articles: ArticleItem[];
  selectedSlug?: string;
  navigate: (path: RoutePath) => void;
}

export function BlogPage({ articles, selectedSlug, navigate }: BlogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Toutes');

  const activeArticle = selectedSlug
    ? articles.find((a) => a.slug === selectedSlug)
    : undefined;

  useEffect(() => {
    if (activeArticle) {
      document.title = activeArticle.seoTitle || `${activeArticle.title} | StrongTechConsulting`;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute('content', activeArticle.seoDescription || activeArticle.excerpt);
      }
    } else {
      document.title = 'Insights & Technology – Blog | StrongTechConsulting';
    }
  }, [activeArticle]);

  if (activeArticle) {
    const similar = articles
      .filter((a) => a.slug !== activeArticle.slug)
      .sort((a, b) => Number(b.category === activeArticle.category) - Number(a.category === activeArticle.category))
      .slice(0, 3);

    return (
      <div className="bg-white">
        <article className="mx-auto max-w-[820px] px-6 py-16 lg:py-24">
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-600 hover:text-[#0066FF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour aux articles
          </button>

          <header className="mt-8">
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
              <span className="text-[#0066FF] font-semibold">{activeArticle.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeArticle.publishedDate}</span>
              {activeArticle.readTime && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.readTime}</span>
                </>
              )}
            </div>
            <h1 className="mt-4 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#0B1221]">
              {activeArticle.title}
            </h1>
            <p className="mt-4 text-[17px] leading-[1.6] text-slate-600">{activeArticle.excerpt}</p>
            <p className="mt-4 text-[13px] text-slate-500">Par {activeArticle.author}</p>
          </header>

          <div className="mt-10 overflow-hidden border border-slate-200">
            <VisualAsset
              visualKey={activeArticle.visualKey}
              alt={activeArticle.title}
              aspectClass="aspect-[16/9] w-full"
            />
          </div>

          <div className="mt-12 space-y-6 text-[16px] leading-[1.85] text-slate-700">
            {activeArticle.content.split(/\n\n+/).map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-14 border border-slate-200 bg-[#F5F7FA] p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[18px] font-bold text-[#0B1221]">
                Un sujet similaire dans votre entreprise ?
              </h2>
              <p className="mt-1 text-[14px] text-slate-600">
                Échangez avec StrongTechConsulting pour évaluer les options techniques.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/demande-consulting')}
              className="px-5 py-2.5 text-[13px] font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Demander un conseil
            </button>
          </div>
        </article>

        {similar.length > 0 && (
          <section className="border-t border-slate-200 bg-[#F5F7FA] py-16">
            <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
              <h2 className="font-display text-[22px] font-bold text-[#0B1221]">Articles similaires</h2>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {similar.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => navigate(`/blog/${art.slug}`)}
                    className="group text-left bg-white border border-slate-200 p-6 hover:border-[#0066FF] transition-colors cursor-pointer"
                  >
                    <p className="text-[12px] text-slate-500">
                      {art.category} · <span className="font-mono">{art.publishedDate}</span>
                    </p>
                    <h3 className="mt-2 font-display text-[17px] font-semibold text-[#0B1221] group-hover:text-[#0066FF] transition-colors">
                      {art.title}
                    </h3>
                    <p className="mt-2 text-[13px] text-slate-600 line-clamp-2">{art.excerpt}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  const availableCategories = ['Toutes', ...Array.from(new Set([...articles.map((a) => a.category), ...BLOG_CATEGORIES.slice(0, 4)]))];

  const filtered = articles.filter((a) => {
    const matchesCat = activeCategory === 'Toutes' || a.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.excerpt.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="bg-white">
      <section className="bg-[#060B16] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p className="text-[13px] font-semibold text-[#38BDF8]">Insights &amp; Technology</p>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.03em]">
            Analyses et guides pratiques autour de la Data, de l’IA et du digital
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-[1.65] text-slate-300">
            Décryptages stratégiques, bonnes pratiques d’architecture et retours méthodologiques pour les dirigeants et équipes techniques.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-center gap-2">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-[#0B1221] text-white'
                      : 'bg-[#F5F7FA] text-slate-600 hover:text-[#0B1221]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un article..."
                className="w-full border border-slate-300 bg-white pl-9 pr-3 py-2 text-[14px] text-[#0B1221] focus:border-[#0066FF] focus:outline-none"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-12 border border-slate-200 p-12 text-center text-slate-600">
              Aucun article ne correspond à votre recherche.
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
              {filtered.map((art) => (
                <article
                  key={art.id}
                  onClick={() => navigate(`/blog/${art.slug}`)}
                  className="group flex flex-col border border-slate-200 bg-white overflow-hidden hover:border-[#0066FF] transition-colors cursor-pointer"
                >
                  <VisualAsset
                    visualKey={art.visualKey}
                    alt={art.title}
                    aspectClass="aspect-[16/9] w-full"
                  />
                  <div className="flex flex-1 flex-col p-7">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-500">
                      <span className="text-[#0066FF] font-semibold">{art.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{art.publishedDate}</span>
                      {art.readTime && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{art.readTime}</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-2.5 font-display text-[22px] font-bold leading-snug tracking-[-0.02em] text-[#0B1221] group-hover:text-[#0066FF] transition-colors">
                      {art.title}
                    </h2>
                    <p className="mt-3 text-[14px] leading-[1.65] text-slate-600 flex-1">
                      {art.excerpt}
                    </p>
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[13px]">
                      <span className="text-slate-500">{art.author}</span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0066FF]">
                        Lire l’article
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
