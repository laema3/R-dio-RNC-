import React, { useState } from 'react';
import { Edit3, ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { TopHeaderButton } from '../../types/customButtons';

const EMPTY_BTN: Omit<TopHeaderButton, 'id' | 'order'> = {
  label: 'NOVO BOTÃO',
  url: 'https://radiorncuberaba.com.br',
  variant: 'green-whatsapp',
  active: true,
};

export function AdminTopButtons() {
  const { state, addTopButton, updateTopButton, deleteTopButton } = useCMS();
  const sorted = [...state.topButtons].sort((a, b) => a.order - b.order);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<TopHeaderButton, 'id' | 'order'>>(EMPTY_BTN);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const openNew = () => {
    setEditingId(null);
    setDraft(EMPTY_BTN);
    setIsModalOpen(true);
  };

  const openEdit = (btn: TopHeaderButton) => {
    setEditingId(btn.id);
    setDraft({
      label: btn.label,
      url: btn.url,
      variant: btn.variant,
      active: btn.active,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.label.trim()) return;
    if (editingId) {
      updateTopButton(editingId, draft);
    } else {
      addTopButton(draft);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            Botões do Topo (Próximo ao Título)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gerencie os botões especiais ao lado do título do site (como Play Store, Live Ao Vivo e
            WhatsApp Verde).
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="w-4 h-4" />
          Adicionar Botão no Topo
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {sorted.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display font-semibold text-slate-900">Nenhum botão cadastrado</p>
            <p className="text-sm text-slate-500 mt-1">Adicione botões para o topo da rádio.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {sorted.map((btn) => (
              <div
                key={btn.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-slate-700">
                      Estilo: {btn.variant}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={btn.active ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                      {btn.active ? 'Ativo no topo' : 'Oculto'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 mt-0.5">
                    {btn.label}
                  </h3>
                  <a
                    href={btn.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-slate-500 hover:underline truncate inline-flex items-center gap-1 mt-0.5"
                  >
                    {btn.url}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(btn)}
                    title="Editar botão"
                    className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {deleteConfirmId === btn.id ? (
                    <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg border border-red-200">
                      <button
                        type="button"
                        onClick={() => {
                          deleteTopButton(btn.id);
                          setDeleteConfirmId(null);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 rounded hover:bg-red-700 cursor-pointer"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        Não
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(btn.id)}
                      title="Excluir botão"
                      className="w-9 h-9 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="font-display font-bold text-lg text-slate-900">
                {editingId ? 'Editar Botão do Topo' : 'Novo Botão do Topo'}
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
                Texto do Botão (Rótulo) *
              </label>
              <input
                type="text"
                required
                value={draft.label}
                onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                placeholder="Ex.: BAIXAR APP NA PLAY STORE"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Link (URL)</label>
              <input
                type="url"
                required
                value={draft.url}
                onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Estilo / Cor</label>
              <select
                value={draft.variant}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    variant: e.target.value as TopHeaderButton['variant'],
                  })
                }
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              >
                <option value="green-whatsapp">Verde WhatsApp (Mande seu WhatsApp Agora)</option>
                <option value="live-badge">Live Ao Vivo (Segunda a Sexta 12h)</option>
                <option value="playstore">Play Store (Baixar Aplicativo)</option>
                <option value="outline">Contorno Neutro</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300"
              />
              Ativo no topo do site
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
                Salvar Botão
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
