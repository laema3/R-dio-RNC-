import React, { useState } from 'react';
import { Play, Pause, Radio } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { useAudioPlayer } from '../../context/AudioPlayerContext';

export function ScheduleProgramSection() {
  const { state } = useCMS();
  const { isPlaying, activeChannel, playChannel, togglePlay } = useAudioPlayer();
  const [selectedChannel, setSelectedChannel] = useState<string>('all');

  const filteredPrograms =
    selectedChannel === 'all'
      ? state.programs
      : state.programs.filter((p) => p.channelId === selectedChannel);

  return (
    <section id="programacao" className="py-16 sm:py-20 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold" style={{ color: 'var(--brand-primary)' }}>
              Grade Musical & Jornalismo
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 mt-1.5 tracking-tight text-balance">
              Programação 24 horas para acompanhar o seu dia
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Do amanhecer na fazenda ao fim de tarde na cidade, escolha seu canal e ouça direto no
              navegador sem interrupções.
            </p>
          </div>

          {/* Interactive Channel Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="Filtrar grade por canal"
            className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedChannel === 'all'}
              onClick={() => setSelectedChannel('all')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedChannel === 'all'
                  ? 'text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
              style={
                selectedChannel === 'all' ? { backgroundColor: 'var(--brand-primary)' } : undefined
              }
            >
              Todos os Canais
            </button>
            {state.channels
              .filter((c) => c.active)
              .map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedChannel === ch.id}
                  onClick={() => setSelectedChannel(ch.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedChannel === ch.id
                      ? 'text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                  style={
                    selectedChannel === ch.id
                      ? { backgroundColor: 'var(--brand-primary)' }
                      : undefined
                  }
                >
                  {ch.shortName}
                </button>
              ))}
          </div>
        </div>

        {/* Live Multi-Channel Quick Switcher */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.channels
            .filter((c) => c.active)
            .map((channel) => {
              const isCurrent = activeChannel.id === channel.id && isPlaying;
              return (
                <div
                  key={channel.id}
                  className="rounded-xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Radio className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-primary)' }} />
                      <span className="font-medium text-slate-700">{channel.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{channel.genre}</span>
                    </div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 mt-1.5 truncate">
                      {channel.currentShow}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 truncate">
                      {channel.currentTrack}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => (isCurrent ? togglePlay() : playChannel(channel.id))}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    style={
                      isCurrent
                        ? {
                            backgroundColor: 'var(--brand-surface)',
                            color: 'var(--brand-primary)',
                            border: '1px solid var(--brand-border)',
                          }
                        : { backgroundColor: 'var(--brand-primary)', color: '#ffffff' }
                    }
                  >
                    {isCurrent ? (
                      <>
                        <Pause className="w-4 h-4" />
                        No Ar
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        Ouvir
                      </>
                    )}
                  </button>
                </div>
              );
            })}
        </div>

        {/* Clean Editorial Schedule Table */}
        <div className="mt-8 rounded-xl bg-white border border-slate-200 overflow-hidden divide-y divide-slate-200">
          {filteredPrograms.map((program) => {
            const ch = state.channels.find((c) => c.id === program.channelId);
            return (
              <div
                key={program.id}
                className="p-5 sm:px-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-8 hover:bg-slate-50/70 transition-colors"
              >
                <div className="md:w-44 shrink-0">
                  <p className="font-mono-tabular text-sm font-semibold text-slate-900">
                    {program.timeRange}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{program.days}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-medium text-slate-700">{ch?.shortName ?? 'RNC'}</span>
                    <span aria-hidden="true">·</span>
                    <span>Apresentação: {program.host}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    {program.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">{program.description}</p>
                </div>
                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => playChannel(program.channelId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950 border border-slate-200 rounded-lg hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Sintonizar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
