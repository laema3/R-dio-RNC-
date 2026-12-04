import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { Booking } from '../../types';
import { formatDateBR, formatWhatsappLink, getUpcomingDates } from '../../utils/helpers';

export function OnlineBookingSection() {
  const { state, bookedSlots, addBooking } = useCMS();
  const activeServices = state.services.filter((s) => s.active);
  const upcomingDates = useMemo(() => getUpcomingDates(8), []);

  const [selectedServiceId, setSelectedServiceId] = useState(activeServices[0]?.id ?? '');
  const [selectedDate, setSelectedDate] = useState(upcomingDates[0]?.iso ?? '');
  const [selectedTime, setSelectedTime] = useState('');

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');

  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const occupiedTimesForDate = useMemo(() => {
    const times = new Set<string>();
    for (const s of bookedSlots) {
      if (s.date === selectedDate && s.active) {
        times.add(s.time);
      }
    }
    for (const b of state.bookings) {
      if (b.date === selectedDate && b.status !== 'cancelado') {
        times.add(b.time);
      }
    }
    return times;
  }, [bookedSlots, state.bookings, selectedDate]);

  const selectedService =
    activeServices.find((s) => s.id === selectedServiceId) ?? activeServices[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedService) {
      setError('Selecione um tipo de atendimento.');
      return;
    }
    if (!selectedDate || !selectedTime) {
      setError('Escolha a data e o horário disponível para continuar.');
      return;
    }
    if (clientName.trim().length < 3) {
      setError('Informe seu nome completo.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Informe um número de WhatsApp ou telefone válido com DDD.');
      return;
    }
    if (!email.includes('@')) {
      setError('Informe um e-mail válido.');
      return;
    }

    const created = addBooking({
      clientName: clientName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      company: company.trim() || 'Pessoa Física / Ouvinte',
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      date: selectedDate,
      time: selectedTime,
      notes: notes.trim(),
    });

    setConfirmedBooking(created);
    setSelectedTime('');
    setClientName('');
    setPhone('');
    setEmail('');
    setCompany('');
    setNotes('');
  };

  return (
    <section id="agendamento" className="py-16 sm:py-20 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-semibold" style={{ color: 'var(--brand-primary)' }}>
            Agendamento Online
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 mt-1.5 tracking-tight text-balance">
            Reserve seu horário no estúdio ou com nossa equipe comercial
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            Marque entrevistas, gravações de spots publicitários ou reuniões para anunciar sua
            empresa na {state.settings.name}. Confirmação registrada na hora no nosso painel.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Service, Date & Time Slot Selector */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div>
              <h3 className="font-display font-semibold text-base text-slate-900 mb-3">
                01. Escolha o tipo de atendimento
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeServices.map((service) => {
                  const isSelected = service.id === selectedService?.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => {
                        setSelectedServiceId(service.id);
                        setConfirmedBooking(null);
                      }}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white'
                          : 'bg-white/70 border-slate-200 hover:bg-white hover:border-slate-300'
                      }`}
                      style={
                        isSelected
                          ? {
                              borderColor: 'var(--brand-primary)',
                              backgroundColor: 'var(--brand-surface)',
                            }
                          : undefined
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-semibold text-sm text-slate-900">
                          {service.name}
                        </span>
                        <span className="font-mono-tabular text-xs text-slate-500 shrink-0">
                          {service.duration}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {service.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-display font-semibold text-base text-slate-900 mb-3">
                02. Selecione a data desejada
              </h3>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {upcomingDates.map((d) => {
                  const isSelected = d.iso === selectedDate;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => {
                        setSelectedDate(d.iso);
                        setSelectedTime('');
                        setConfirmedBooking(null);
                      }}
                      className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'text-white border-transparent'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                      style={
                        isSelected
                          ? { backgroundColor: 'var(--brand-primary)' }
                          : undefined
                      }
                    >
                      <span className={`text-[11px] ${isSelected ? 'text-white/85' : 'text-slate-500'}`}>
                        {d.weekday}
                      </span>
                      <span className="font-mono-tabular font-bold text-base leading-tight mt-0.5">
                        {d.day}
                      </span>
                      <span className={`text-[11px] ${isSelected ? 'text-white/85' : 'text-slate-500'}`}>
                        {d.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-semibold text-base text-slate-900">
                  03. Escolha um horário disponível
                </h3>
                <span className="text-xs text-slate-500">
                  Horário de Brasília ({formatDateBR(selectedDate)})
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {state.availableTimeSlots.map((slot) => {
                  const occupied = occupiedTimesForDate.has(slot);
                  const isSelected = selectedTime === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={occupied}
                      onClick={() => {
                        setSelectedTime(slot);
                        setConfirmedBooking(null);
                      }}
                      className={`py-2.5 px-3 rounded-lg border text-sm font-mono-tabular font-medium transition-colors ${
                        occupied
                          ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                          : isSelected
                          ? 'text-white border-transparent cursor-pointer'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-slate-400 cursor-pointer'
                      }`}
                      style={
                        isSelected && !occupied
                          ? { backgroundColor: 'var(--brand-primary)' }
                          : undefined
                      }
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Contact Details & Confirmation */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between">
            {confirmedBooking ? (
              <div className="py-4 flex flex-col justify-center h-full">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{
                    backgroundColor: 'var(--brand-surface)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900">
                  Solicitação registrada com sucesso
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Recebemos seu agendamento no sistema da {state.settings.name}. Nossa equipe
                  confirmará o horário em breve.
                </p>

                <dl className="mt-5 py-4 border-y border-slate-200 space-y-2.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Serviço</dt>
                    <dd className="font-medium text-slate-900 text-right">
                      {confirmedBooking.serviceName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Data e Hora</dt>
                    <dd className="font-mono-tabular font-semibold text-slate-900">
                      {formatDateBR(confirmedBooking.date)} às {confirmedBooking.time}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Responsável</dt>
                    <dd className="font-medium text-slate-900 text-right">
                      {confirmedBooking.clientName}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-col gap-2.5">
                  <a
                    href={formatWhatsappLink(
                      state.settings.whatsapp,
                      `Olá! Acabei de agendar "${confirmedBooking.serviceName}" para ${formatDateBR(
                        confirmedBooking.date
                      )} às ${confirmedBooking.time}. Meu nome é ${confirmedBooking.clientName}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    <MessageCircle className="w-4 h-4" />
                    Enviar Comprovante no WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-950 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Fazer Novo Agendamento
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <h3 className="font-display font-bold text-lg text-slate-900">
                    04. Seus dados para confirmação
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {selectedDate ? formatDateBR(selectedDate) : 'Escolha a data'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {selectedTime || 'Escolha o horário'}
                    </span>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                  >
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="bk-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Nome completo *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex.: Maria Aparecida Silva"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-phone" className="block text-xs font-medium text-slate-700 mb-1">
                      WhatsApp / Telefone *
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(34) 99999-0000"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-email" className="block text-xs font-medium text-slate-700 mb-1">
                      E-mail *
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@empresa.com.br"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-company" className="block text-xs font-medium text-slate-700 mb-1">
                    Empresa, Fazenda ou Nome Artístico
                  </label>
                  <input
                    id="bk-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Opcional"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label htmlFor="bk-notes" className="block text-xs font-medium text-slate-700 mb-1">
                    Assunto ou observações
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Conte brevemente sobre sua entrevista, anúncio ou gravação..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  Confirmar Agendamento Online
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
