import React, { useMemo, useState } from 'react';
import { Check, MessageCircle, Plus, Search, Trash2, X } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { BookingStatus } from '../../types';
import { formatDateBR, formatWhatsappLink } from '../../utils/helpers';

export function AdminBookings() {
  const {
    state,
    updateBookingStatus,
    deleteBooking,
    toggleServiceActive,
    addService,
    deleteService,
  } = useCMS();

  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [search, setSearch] = useState('');

  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('30 min');
  const [newServiceDesc, setNewServiceDesc] = useState('');

  const filteredBookings = useMemo(() => {
    return state.bookings.filter((b) => {
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        b.clientName.toLowerCase().includes(q) ||
        b.company.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [state.bookings, statusFilter, search]);

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    addService({
      name: newServiceName.trim(),
      duration: newServiceDuration.trim() || '30 min',
      description: newServiceDesc.trim() || 'Atendimento agendado via portal.',
      active: true,
    });
    setNewServiceName('');
    setNewServiceDesc('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
          Sistema de Agendamento Online
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Acompanhe horários reservados pelo site, confirme entrevistas ou reuniões comerciais e
          configure os tipos de atendimento.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'pendente', label: 'Pendentes' },
              { id: 'confirmado', label: 'Confirmados' },
              { id: 'concluido', label: 'Concluídos' },
              { id: 'cancelado', label: 'Cancelados' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === tab.id ? 'text-white' : 'text-slate-600 hover:text-slate-950'
              }`}
              style={
                statusFilter === tab.id ? { backgroundColor: 'var(--brand-primary)' } : undefined
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente, telefone ou serviço..."
            className="w-full lg:w-64 pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      </div>

      {/* Bookings Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display font-semibold text-slate-900">
              Nenhum agendamento neste filtro
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Novas reservas feitas pelos visitantes no site aparecerão aqui automaticamente.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Cliente & Contato</th>
                  <th className="py-3 px-4">Serviço / Assunto</th>
                  <th className="py-3 px-4">Data e Hora</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredBookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{bk.clientName}</p>
                      <p className="text-xs text-slate-500">{bk.company}</p>
                      <p className="text-xs font-mono-tabular text-slate-600 mt-0.5">{bk.phone}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-medium text-slate-900">{bk.serviceName}</p>
                      {bk.notes && (
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{bk.notes}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular text-slate-800 whitespace-nowrap">
                      <p className="font-semibold">{formatDateBR(bk.date)}</p>
                      <p className="text-xs text-slate-500">{bk.time}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          bk.status === 'confirmado'
                            ? 'text-emerald-700'
                            : bk.status === 'pendente'
                            ? 'text-amber-700'
                            : bk.status === 'cancelado'
                            ? 'text-red-700'
                            : 'text-slate-600'
                        }`}
                      >
                        {bk.status === 'confirmado'
                          ? 'Confirmado'
                          : bk.status === 'pendente'
                          ? 'Pendente'
                          : bk.status === 'concluido'
                          ? 'Concluído'
                          : 'Cancelado'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={formatWhatsappLink(
                            bk.phone,
                            `Olá ${bk.clientName}, aqui é da ${state.settings.name}! Sobre seu agendamento de ${bk.serviceName} em ${formatDateBR(bk.date)} às ${bk.time}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Chamar no WhatsApp"
                          className="w-8 h-8 rounded-lg border border-slate-200 text-emerald-700 hover:bg-emerald-50 flex items-center justify-center"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        {bk.status !== 'confirmado' && (
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(bk.id, 'confirmado')}
                            title="Confirmar agendamento"
                            className="w-8 h-8 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        {bk.status !== 'cancelado' && (
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(bk.id, 'cancelado')}
                            title="Cancelar agendamento"
                            className="w-8 h-8 rounded-lg border border-slate-200 text-amber-700 hover:bg-amber-50 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteBooking(bk.id)}
                          title="Excluir registro"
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

      {/* Manage Booking Services */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-display font-semibold text-base text-slate-900">
              Tipos de Atendimento Disponíveis no Site
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {state.services.map((srv) => (
              <div key={srv.id} className="p-4 sm:px-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-slate-900">{srv.name}</p>
                    <span className="text-xs font-mono-tabular text-slate-500">
                      ({srv.duration})
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{srv.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleServiceActive(srv.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      srv.active
                        ? 'text-emerald-700 border-emerald-200 bg-emerald-50'
                        : 'text-slate-500 border-slate-200 bg-slate-50'
                    }`}
                  >
                    {srv.active ? 'Ativo' : 'Oculto'}
                  </button>
                  {state.services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteService(srv.id)}
                      aria-label="Excluir serviço"
                      className="w-8 h-8 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleAddService}
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3.5"
        >
          <h3 className="font-display font-semibold text-base text-slate-900">
            Adicionar Novo Tipo de Agendamento
          </h3>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nome do Atendimento *
            </label>
            <input
              type="text"
              required
              value={newServiceName}
              onChange={(e) => setNewServiceName(e.target.value)}
              placeholder="Ex.: Gravação de Podcast Agro"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Duração Estimada
            </label>
            <input
              type="text"
              value={newServiceDuration}
              onChange={(e) => setNewServiceDuration(e.target.value)}
              placeholder="Ex.: 45 min"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Descrição</label>
            <textarea
              rows={2}
              value={newServiceDesc}
              onChange={(e) => setNewServiceDesc(e.target.value)}
              placeholder="Explique o que o visitante agenda nesta opção..."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 resize-none"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <Plus className="w-4 h-4" />
            Adicionar Serviço
          </button>
        </form>
      </div>
    </div>
  );
}
