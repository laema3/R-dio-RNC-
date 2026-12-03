import React, { useMemo, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Search, Star, Trash2, Upload, X } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { BlogPost } from '../../types';
import { GENERATED_IMAGES } from '../../data/defaultData';
import { readFileAsDataUrl } from '../../utils/helpers';
import { SafeImage } from '../SafeImage';

const EMPTY_POST: Omit<BlogPost, 'id'> = {
  title: '',
  category: 'Agronegócio',
  author: 'Redação RNC',
  date: '03 Dez 2026',
  readTime: '4 min de leitura',
  excerpt: '',
  content: '',
  imageUrl: GENERATED_IMAGES.blogFeira,
  featured: false,
  published: true,
};

export function AdminBlog() {
  const { state, addBlogPost, updateBlogPost, deleteBlogPost } = useCMS();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<BlogPost, 'id'>>(EMPTY_POST);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.posts;
    return state.posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q)
    );
  }, [state.posts, search]);

  const openNew = () => {
    setEditingId(null);
    setDraft(EMPTY_POST);
    setIsModalOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setDraft({
      title: post.title,
      category: post.category,
      author: post.author,
      date: post.date,
      readTime: post.readTime,
      excerpt: post.excerpt,
      content: post.content,
      imageUrl: post.imageUrl,
      featured: post.featured,
      published: post.published,
    });
    setIsModalOpen(true);
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setDraft((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch {
      // ignore
    }
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    if (editingId) {
      updateBlogPost(editingId, draft);
    } else {
      addBlogPost(draft);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            Blog & Notícias Integradas
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Escreva notícias de Uberaba, novidades do agronegócio e bastidores da programação
            sertaneja.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="w-4 h-4" />
          Nova Matéria
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar matérias por título ou categoria..."
          className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filteredPosts.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display font-semibold text-slate-900">
              Nenhuma matéria cadastrada
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Publique artigos para fortalecer o conteúdo local e a audiência do portal.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 hover:bg-slate-50/70"
              >
                <div className="w-full sm:w-32 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  <SafeImage
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className={post.published ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                      {post.published ? 'Publicado' : 'Rascunho'}
                    </span>
                    {post.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: 'var(--brand-primary)' }} className="font-semibold">
                          Destaque Principal
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 mt-1">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{post.excerpt}</p>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateBlogPost(post.id, { featured: !post.featured })}
                    title="Destacar na capa do blog"
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer ${
                      post.featured
                        ? 'border-amber-300 bg-amber-50 text-amber-600'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${post.featured ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBlogPost(post.id, { published: !post.published })}
                    title={post.published ? 'Mover para rascunho' : 'Publicar no site'}
                    className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                  >
                    {post.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(post)}
                    title="Editar matéria"
                    className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBlogPost(post.id)}
                    title="Excluir matéria"
                    className="w-9 h-9 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Article Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="font-display font-bold text-lg text-slate-900">
                {editingId ? 'Editar Matéria do Blog' : 'Nova Matéria do Blog'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Título da Matéria *
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Categoria</label>
                <input
                  type="text"
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Autor</label>
                <input
                  type="text"
                  value={draft.author}
                  onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tempo de Leitura
                </label>
                <input
                  type="text"
                  value={draft.readTime}
                  onChange={(e) => setDraft({ ...draft, readTime: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">Foto de Capa</label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Enviar Imagem
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadCover}
                    className="hidden"
                  />
                </label>
                {[
                  { label: 'Feira Agro', url: GENERATED_IMAGES.blogFeira },
                  { label: 'Viola Raiz', url: GENERATED_IMAGES.blogViola },
                  { label: 'Estúdio', url: GENERATED_IMAGES.heroStudio },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, imageUrl: opt.url }))}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={draft.imageUrl}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Resumo</label>
              <textarea
                rows={2}
                value={draft.excerpt}
                onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Texto Completo (separe parágrafos com uma linha em branco)
              </label>
              <textarea
                rows={6}
                value={draft.content}
                onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.published}
                  onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300"
                />
                Publicar imediatamente
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300"
                />
                Marcar como destaque principal
              </label>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                Salvar Matéria
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
