import React, { useMemo, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { AdBanner, AdPlacement } from '../../types';
import { GENERATED_IMAGES } from '../../data/defaultData';
import { formatDateBR, readFileAsDataUrl } from '../../utils/helpers';
import { SafeImage } from '../SafeImage';

const PLACEMENT_LABELS: Record<AdPlacement, string> = {
  leaderboard: 'Topo / Leaderboard',
  midpage: 'Destaque Meio de Página',
  partner_card: 'Card Empresa Parceira',
  sidebar: 'Lateral do Blog',
};

const EMPTY_AD: Omit<AdBanner, 'id' | 'clicks' | 'views'> = {
  companyName: '',
  segment: '',
  headline: '',
  description: '',
  placement: 'partner_card',
  imageUrl: '',
  targetUrl: '',
  whatsapp: '',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '2027-06-30',
  active: true,
};

export function AdminAds() {
  const { state, addAdBanner, updateAdBanner, deleteAdBanner } = useCMS();
  const [filterPlacement, setFilterPlacement] = useState<'all' | AdPlacement>('all');
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<AdBanner, 'id' | 'clicks' | 'views'>>(EMPTY_AD);

  const filteredAds = useMemo(() => {
    return state.ads.filter((ad) => {
      const matchesPlace = filterPlacement === 'all' || ad.placement === filterPlacement;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ad.companyName.toLowerCase().includes(q) ||
        ad.segment.toLowerCase().includes(q) ||
        ad.headline.toLowerCase().includes(q);
      return matchesPlace && matchesSearch;
    });
  }, [state.ads, filterPlacement, search]);

  const openNew = () => {
    setEditingId(null);
    setDraft(EMPTY_AD);
    setIsModalOpen(true);
  };

  const openEdit = (ad: AdBanner) => {
    setEditingId(ad.id);
    setDraft({
      companyName: ad.companyName,
      segment: ad.segment,
      headline: ad.headline,
      description: ad.description,
      placement: ad.placement,
      imageUrl: ad.imageUrl,
      targetUrl: ad.targetUrl,
      whatsapp: ad.whatsapp,
      startDate: ad.startDate,
      endDate: ad.endDate,
      active: ad.active,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
    if (!draft.companyName.trim() || !draft.headline.trim()) return;
    if (editingId) {
      updateAdBanner(editingId, draft);
    } else {
      addAdBanner(draft);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            Gestão de Publicidade & Anunciantes
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Cadastre empresas contratadas, escolha a posição do banner no site, defina vigência e
            acompanhe os cliques em tempo real.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="w-4 h-4" />
          Cadastrar Anunciante
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto">
          {(['all', 'leaderboard', 'midpage', 'partner_card', 'sidebar'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterPlacement(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterPlacement === key
                  ? 'text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
              style={
                filterPlacement === key ? { backgroundColor: 'var(--brand-primary)' } : undefined
              }
            >
              {key === 'all' ? 'Todas as Posições' : PLACEMENT_LABELS[key]}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar empresa ou segmento..."
            className="w-full lg:w-64 pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      </div>

      {/* Ads Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filteredAds.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display font-semibold text-slate-900">
              Nenhum banner publicitário encontrado
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Cadastre um anunciante ou limpe o filtro selecionado.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Empresa / Campanha</th>
                  <th className="py-3 px-4">Posição</th>
                  <th className="py-3 px-4">Vigência</th>
                  <th className="py-3 px-4 text-right">Cliques</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAds.map((ad) => (
                  <tr key={ad.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3.5">
                        <div className="w-16 h-10 rounded-md overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <SafeImage
                            src={ad.imageUrl}
                            alt={ad.companyName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <p className="font-semibold text-slate-900 truncate">{ad.companyName}</p>
                          <p className="text-xs text-slate-500 truncate">{ad.headline}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {PLACEMENT_LABELS[ad.placement]}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono-tabular text-slate-600 whitespace-nowrap">
                      {formatDateBR(ad.startDate)} — {formatDateBR(ad.endDate)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-slate-900">
                      {ad.clicks.toLocaleString('pt-BR')}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          ad.active ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {ad.active ? 'Em exibição' : 'Pausado'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateAdBanner(ad.id, { active: !ad.active })}
                          title={ad.active ? 'Pausar exibição' : 'Ativar exibição'}
                          className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          {ad.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(ad)}
                          title="Editar anunciante"
                          className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAdBanner(ad.id)}
                          title="Excluir anunciante"
                          className="w-8 h-8 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Ad Modal */}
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
                {editingId ? 'Editar Banner Publicitário' : 'Novo Anunciante / Banner'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nome da Empresa Contratante *
                </label>
                <input
                  type="text"
                  required
                  value={draft.companyName}
                  onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                  placeholder="Ex.: Agropecuária Triângulo"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Segmento</label>
                <input
                  type="text"
                  value={draft.segment}
                  onChange={(e) => setDraft({ ...draft, segment: e.target.value })}
                  placeholder="Ex.: Insumos & Máquinas"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Posição no Portal
                </label>
                <select
                  value={draft.placement}
                  onChange={(e) =>
                    setDraft({ ...draft, placement: e.target.value as AdPlacement })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="leaderboard">Topo / Leaderboard (Abaixo do Carrossel)</option>
                  <option value="midpage">Destaque Meio de Página (Patrocinador)</option>
                  <option value="partner_card">Card na Vitrine de Parceiros</option>
                  <option value="sidebar">Lateral da Seção de Blog</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Início</label>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                    className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Término</label>
                  <input
                    type="date"
                    value={draft.endDate}
                    onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
                    className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Título / Chamada Publicitária *
              </label>
              <input
                type="text"
                required
                value={draft.headline}
                onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Descrição da Oferta
              </label>
              <textarea
                rows={2}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  WhatsApp do Anunciante (com DDD)
                </label>
                <input
                  type="text"
                  value={draft.whatsapp}
                  onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
                  placeholder="(34) 99999-0000"
                  className="w-full px-3.5 py-2 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Site / Link de Destino
                </label>
                <input
                  type="url"
                  value={draft.targetUrl}
                  onChange={(e) => setDraft({ ...draft, targetUrl: e.target.value })}
                  placeholder="https://empresa.com.br"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Arte / Imagem do Banner (opcional para Cards Parceiros)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Enviar Arte do Banner
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, imageUrl: GENERATED_IMAGES.adAgro }))}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  Usar Foto Agro
                </button>
                {draft.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, imageUrl: '' }))}
                    className="px-2.5 py-1.5 text-xs font-medium text-red-600 border border-slate-200 rounded-md hover:bg-red-50 cursor-pointer"
                  >
                    Remover Imagem
                  </button>
                )}
              </div>
              <input
                type="text"
                value={draft.imageUrl}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                placeholder="Ou cole a URL da imagem do banner"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300"
              />
              Ativar exibição imediatamente no site
            </label>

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
                Salvar Anúncio
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
