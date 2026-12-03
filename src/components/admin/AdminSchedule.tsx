import React, { useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { BroadcastProgram } from '../../types';

const EMPTY_PROGRAM: Omit<BroadcastProgram, 'id'> = {
  timeRange: '08:00 — 10:00',
  title: '',
  host: 'Locução RNC',
  days: 'Segunda a Sexta',
  channelId: 'rnc-sertanejo',
  description: '',
};

export function AdminSchedule() {
  const { state, addProgram, updateProgram, deleteProgram } = useCMS();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<BroadcastProgram, 'id'>>({
    ...EMPTY_PROGRAM,
    channelId: state.channels[0]?.id ?? 'rnc-sertanejo',
  });

  const openNew = () => {
    setEditingId(null);
    setDraft({
      ...EMPTY_PROGRAM,
      channelId: state.channels[0]?.id ?? 'rnc-sertanejo',
    });
    setIsModalOpen(true);
  };

  const openEdit = (prog: BroadcastProgram) => {
    setEditingId(prog.id);
    setDraft({
      timeRange: prog.timeRange,
      title: prog.title,
      host: prog.host,
      days: prog.days,
      channelId: prog.channelId,
      description: prog.description,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    if (editingId) {
      updateProgram(editingId, draft);
    } else {
      addProgram(draft);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            Grade Musical & Programação
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gerencie os programas e horários exibidos na seção de programação do site. Você pode
            habilitar ou desabilitar esta seção inteira pelo botão acima ou no menu lateral.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="w-4 h-4" />
          Novo Programa
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {state.programs.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display font-semibold text-slate-900">
              Nenhum programa cadastrado na grade
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Adicione horários musicais ou jornalísticos para exibir aos ouvintes.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {state.programs.map((prog) => {
              const ch = state.channels.find((c) => c.id === prog.channelId);
              return (
                <div
                  key={prog.id}
                  className="p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                    <div className="sm:w-36 shrink-0">
                      <p className="font-mono-tabular text-sm font-semibold text-slate-900">
                        {prog.timeRange}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{prog.days}</p>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{ch?.shortName ?? 'RNC'}</span>
                        <span aria-hidden="true">·</span>
                        <span>Apresentação: {prog.host}</span>
                      </div>
                      <h3 className="font-display font-bold text-base text-slate-900 mt-0.5">
                        {prog.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                        {prog.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(prog)}
                      title="Editar programa"
                      className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProgram(prog.id)}
                      title="Excluir programa"
                      className="w-9 h-9 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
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
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="font-display font-bold text-lg text-slate-900">
                {editingId ? 'Editar Programa da Grade' : 'Novo Programa na Grade'}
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
                Nome do Programa *
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Ex.: Hora da Viola Raiz"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Horário</label>
                <input
                  type="text"
                  value={draft.timeRange}
                  onChange={(e) => setDraft({ ...draft, timeRange: e.target.value })}
                  placeholder="Ex.: 18:00 — 21:00"
                  className="w-full px-3.5 py-2 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Dias da Semana
                </label>
                <input
                  type="text"
                  value={draft.days}
                  onChange={(e) => setDraft({ ...draft, days: e.target.value })}
                  placeholder="Ex.: Segunda a Sexta"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Apresentador / Locutor
                </label>
                <input
                  type="text"
                  value={draft.host}
                  onChange={(e) => setDraft({ ...draft, host: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Canal</label>
                <select
                  value={draft.channelId}
                  onChange={(e) => setDraft({ ...draft, channelId: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                >
                  {state.channels.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Descrição</label>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 resize-none"
              />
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
                Salvar Programa
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
