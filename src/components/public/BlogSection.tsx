import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { BlogPost } from '../../types';
import { SafeImage } from '../SafeImage';
import { AdSlot } from './AdSlot';

export function BlogSection() {
  const { state } = useCMS();
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [readingPost, setReadingPost] = useState<BlogPost | null>(null);

  const publishedPosts = useMemo(
    () => state.posts.filter((p) => p.published),
    [state.posts]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedPosts.map((p) => p.category)));
    return ['Todas', ...unique];
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    return publishedPosts.filter((p) => {
      const matchesCat = selectedCategory === 'Todas' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [publishedPosts, selectedCategory, searchQuery]);

  const featuredPost =
    filteredPosts.find((p) => p.featured) ?? filteredPosts[0] ?? null;
  const secondaryPosts = featuredPost
    ? filteredPosts.filter((p) => p.id !== featuredPost.id)
    : [];

  return (
    <section id="blog" className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold" style={{ color: 'var(--brand-primary)' }}>
              Blog & Notícias da Rádio
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 mt-1.5 tracking-tight text-balance">
              Bastidores, cultura sertaneja e destaques do agro em Uberaba
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar matérias..."
                className="w-full sm:w-56 pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="py-16 text-center border border-slate-200 rounded-xl mt-8 bg-slate-50">
            <p className="font-display font-semibold text-slate-900">
              Nenhuma publicação encontrada
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Tente alterar o filtro de categoria ou buscar por outro termo.
            </p>
          </div>
        ) : (
          <>
            {/* Featured Lead Story + Contextual Sponsor Sidebar */}
            {featuredPost && (
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <article
                  onClick={() => setReadingPost(featuredPost)}
                  className={`${
                    state.modules.ads ? 'lg:col-span-8' : 'lg:col-span-12'
                  } group rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col cursor-pointer hover:border-slate-300 transition-colors`}
                >
                  <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                    <SafeImage
                      src={featuredPost.imageUrl}
                      alt={featuredPost.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      fallbackTitle={featuredPost.title}
                    />
                  </div>
                  <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold" style={{ color: 'var(--brand-primary)' }}>
                          {featuredPost.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{featuredPost.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{featuredPost.readTime}</span>
                      </div>
                      <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-900 mt-2.5 leading-snug text-balance">
                        {featuredPost.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                        {featuredPost.excerpt}
                      </p>
                    </div>
                    <div
                      className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold"
                      style={{ color: 'var(--brand-primary)' }}
                    >
                      <span>Ler matéria completa</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </article>

                {state.modules.ads && (
                  <div className="lg:col-span-4">
                    <AdSlot placement="sidebar" />
                  </div>
                )}
              </div>
            )}

            {/* Secondary Stories Grid */}
            {secondaryPosts.length > 0 && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {secondaryPosts.map((post) => (
                  <article
                    key={post.id}
                    onClick={() => setReadingPost(post)}
                    className="group rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col cursor-pointer hover:border-slate-300 transition-colors"
                  >
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      <SafeImage
                        src={post.imageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        fallbackTitle={post.title}
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold" style={{ color: 'var(--brand-primary)' }}>
                            {post.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{post.date}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readTime}</span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-slate-900 mt-2 leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                          {post.excerpt}
                        </p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span>Por {post.author}</span>
                        <span className="font-semibold" style={{ color: 'var(--brand-primary)' }}>
                          Ler mais
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Article Reader Modal */}
      {readingPost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setReadingPost(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[88vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
                <span className="font-semibold" style={{ color: 'var(--brand-primary)' }}>
                  {readingPost.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{readingPost.date}</span>
                <span aria-hidden="true">·</span>
                <span>{readingPost.readTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setReadingPost(null)}
                aria-label="Fechar artigo"
                className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-50 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/9] bg-slate-100">
              <SafeImage
                src={readingPost.imageUrl}
                alt={readingPost.title}
                className="w-full h-full object-cover"
                fallbackTitle={readingPost.title}
              />
            </div>

            <div className="p-6 sm:p-8">
              <h2
                id="article-modal-title"
                className="font-display font-bold text-2xl sm:text-3xl text-slate-900 leading-tight text-balance"
              >
                {readingPost.title}
              </h2>
              <p className="text-sm text-slate-500 mt-3">
                Por <span className="font-medium text-slate-700">{readingPost.author}</span>
              </p>

              <div className="mt-6 space-y-4 text-base text-slate-700 leading-relaxed max-w-[68ch]">
                {readingPost.content
                  .split('\n\n')
                  .filter(Boolean)
                  .map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
