import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, Eye, EyeOff, Edit3, X } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { HeroSlide } from '../../types';
import { GENERATED_IMAGES } from '../../data/defaultData';
import { readFileAsDataUrl } from '../../utils/helpers';
import { SafeImage } from '../SafeImage';

const EMPTY_SLIDE: Omit<HeroSlide, 'id' | 'order'> = {
  kicker: 'Rádio RNC Uberaba · Novidade',
  title: '',
  subtitle: '',
  ctaLabel: 'Ouvir Ao Vivo',
  ctaAction: 'play',
  ctaUrl: '',
  imageUrl: GENERATED_IMAGES.heroStudio,
  active: true,
};

export function AdminCarousel() {
  const { state, addHeroSlide, updateHeroSlide, deleteHeroSlide, reorderHeroSlide } = useCMS();
  const sortedSlides = [...state.heroSlides].sort((a, b) => a.order - b.order);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<HeroSlide, 'id' | 'order'>>(EMPTY_SLIDE);

  const openNew = () => {
    setEditingSlideId(null);
    setDraft(EMPTY_SLIDE);
    setIsModalOpen(true);
  };

  const openEdit = (slide: HeroSlide) => {
    setEditingSlideId(slide.id);
    setDraft({
      kicker: slide.kicker,
      title: slide.title,
      subtitle: slide.subtitle,
      ctaLabel: slide.ctaLabel,
      ctaAction: slide.ctaAction,
      ctaUrl: slide.ctaUrl ?? '',
      imageUrl: slide.imageUrl,
      active: slide.active,
    });
    setIsModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
    if (editingSlideId) {
      updateHeroSlide(editingSlideId, draft);
    } else {
      addHeroSlide(draft);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            Carrossel do Banner Inicial
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gerencie as imagens, títulos, ordem de exibição e botões de ação exibidos no topo da
            página inicial.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="w-4 h-4" />
          Novo Slide no Carrossel
        </button>
      </div>

      {sortedSlides.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="font-display font-semibold text-slate-900">
            Nenhum banner cadastrado no carrossel
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Adicione o primeiro banner para destacar sua programação ou campanhas na capa.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="mt-4 px-4 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Criar Primeiro Banner
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedSlides.map((slide, index) => (
            <div
              key={slide.id}
              className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center gap-5"
            >
              <div className="w-full md:w-56 aspect-[16/9] rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                <SafeImage
                  src={slide.imageUrl}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-700">
                    Ordem #{index + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className={slide.active ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                    {slide.active ? 'Visível no site' : 'Oculto'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Botão: {slide.ctaLabel}</span>
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 mt-1">
                  {slide.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1 line-clamp-2">{slide.subtitle}</p>
              </div>

              <div className="flex flex-wrap md:flex-col items-center justify-end gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => reorderHeroSlide(slide.id, 'up')}
                    aria-label="Mover para cima"
                    className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === sortedSlides.length - 1}
                    onClick={() => reorderHeroSlide(slide.id, 'down')}
                    aria-label="Mover para baixo"
                    className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateHeroSlide(slide.id, { active: !slide.active })}
                    title={slide.active ? 'Ocultar slide' : 'Ativar slide'}
                    className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                  >
                    {slide.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(slide)}
                    title="Editar slide"
                    className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHeroSlide(slide.id)}
                    title="Excluir slide"
                    className="w-9 h-9 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Slide Modal */}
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
                {editingSlideId ? 'Editar Slide do Carrossel' : 'Novo Slide do Carrossel'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <SafeImage src={draft.imageUrl} alt="Prévia" className="w-full h-full object-cover" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Enviar Foto do Computador
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadImage}
                  className="hidden"
                />
              </label>
              <span className="text-xs text-slate-500">ou escolha uma foto do estúdio:</span>
              {[
                { label: 'Estúdio', url: GENERATED_IMAGES.heroStudio },
                { label: 'Agro', url: GENERATED_IMAGES.heroAgro },
                { label: 'Viola', url: GENERATED_IMAGES.heroSertanejo },
              ].map((img) => (
                <button
                  key={img.label}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, imageUrl: img.url }))}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  {img.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                URL da Imagem (opcional)
              </label>
              <input
                type="text"
                value={draft.imageUrl}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Linha Superior (Subtítulo curto)
              </label>
              <input
                type="text"
                value={draft.kicker}
                onChange={(e) => setDraft({ ...draft, kicker: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Título Principal *
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Descrição</label>
              <textarea
                rows={2}
                value={draft.subtitle}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Texto do Botão
                </label>
                <input
                  type="text"
                  value={draft.ctaLabel}
                  onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ação ao Clicar
                </label>
                <select
                  value={draft.ctaAction}
                  onChange={(e) =>
                    setDraft({ ...draft, ctaAction: e.target.value as HeroSlide['ctaAction'] })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="play">Tocar Rádio Ao Vivo</option>
                  <option value="schedule">Ir para Agendamento Online</option>
                  <option value="blog">Ir para o Blog</option>
                  <option value="ads">Ir para Anunciantes</option>
                  <option value="external">Abrir Link Externo</option>
                </select>
              </div>
            </div>

            {draft.ctaAction === 'external' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  URL de Destino
                </label>
                <input
                  type="url"
                  value={draft.ctaUrl}
                  onChange={(e) => setDraft({ ...draft, ctaUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            )}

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
                Salvar Banner
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
