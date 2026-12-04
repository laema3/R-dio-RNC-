import React from 'react';
import { Loader2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { useAudioPlayer } from '../../context/AudioPlayerContext';
import { formatDurationTimer } from '../../utils/helpers';

export function PersistentPlayerBar() {
  const { state } = useCMS();
  const {
    isPlaying,
    isLoading,
    isMuted,
    volume,
    elapsedSeconds,
    statusMessage,
    activeChannel,
    togglePlay,
    playChannel,
    setVolume,
    toggleMute,
  } = useAudioPlayer();

  const activeChannels = state.channels.filter((c) => c.active);

  return (
    <div
      role="region"
      aria-label="Player de rádio 24 horas"
      className="fixed bottom-0 inset-x-0 z-40 w-full overflow-x-clip bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-[64px] py-2 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Play / Pause & Channel Info */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar transmissão' : 'Ouvir rádio ao vivo'}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 hover:opacity-95 cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              {isPlaying && (
                <span className="inline-flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
                  <span
                    className="w-0.5 h-full rounded-full eq-bar"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  />
                  <span
                    className="w-0.5 h-full rounded-full eq-bar eq-bar-2"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  />
                  <span
                    className="w-0.5 h-full rounded-full eq-bar eq-bar-3"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  />
                  <span
                    className="w-0.5 h-full rounded-full eq-bar eq-bar-4"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  />
                </span>
              )}
              <p className="font-display font-bold text-xs sm:text-sm text-slate-900 truncate">
                {activeChannel.currentShow}
              </p>
              <span className="hidden sm:inline text-slate-300 shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline text-xs text-slate-500 truncate">
                {statusMessage}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">
              {activeChannel.name} — {activeChannel.currentTrack}
            </p>
          </div>
        </div>

        {/* Channel Switcher + Timer + Volume */}
        <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
          {activeChannels.length > 1 && (
            <select
              aria-label="Selecionar canal da rádio"
              value={activeChannel.id}
              onChange={(e) => playChannel(e.target.value)}
              className="hidden md:block text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
            >
              {activeChannels.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.shortName}
                </option>
              ))}
            </select>
          )}

          <span className="font-mono-tabular text-[11px] sm:text-xs font-medium text-slate-500 min-w-[32px] sm:w-12 text-right">
            {isPlaying ? formatDurationTimer(elapsedSeconds) : '24h'}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Ativar som' : 'Silenciar som'}
              className="w-9 h-9 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 flex items-center justify-center shrink-0 cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              aria-label="Volume da rádio"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="hidden sm:block w-20 accent-slate-900 cursor-pointer"
              style={{ accentColor: 'var(--brand-primary)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
