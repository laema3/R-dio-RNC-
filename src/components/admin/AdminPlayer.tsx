import React, { useEffect, useState } from 'react';
import { Check, Link2, Pause, Play, Plus, Radio, Trash2 } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { useAudioPlayer } from '../../context/AudioPlayerContext';
import { RadioChannel } from '../../types';

export function AdminPlayer() {
  const { state, updateChannel, addChannel, deleteChannel, setActiveChannelId } = useCMS();
  const { isPlaying, activeChannel, playChannel, togglePlay, statusMessage, mode } =
    useAudioPlayer();

  const [editingId, setEditingId] = useState<string>(state.activeChannelId || state.channels[0]?.id || '');
  const selected = state.channels.find((c) => c.id === editingId) ?? state.channels[0];

  const [urlDraft, setUrlDraft] = useState(selected?.streamUrl ?? '');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setUrlDraft(selected?.streamUrl ?? '');
  }, [selected?.id, selected?.streamUrl]);

  const handleFieldChange = (patch: Partial<RadioChannel>) => {
    if (!selected) return;
    updateChannel(selected.id, patch);
  };

  const handleSaveStreamUrl = (e: React.FormEvent, autoPlay = false) => {
    e.preventDefault();
    if (!selected) return;
    const cleaned = urlDraft.trim();
    updateChannel(selected.id, { streamUrl: cleaned });
    setActiveChannelId(selected.id);
    if (autoPlay) {
      playChannel(selected.id, cleaned);
      setSavedNotice(
        cleaned
          ? 'Link da rádio salvo e conectado ao player do rodapé.'
          : 'URL limpa. Player do rodapé voltou ao som demonstrativo.'
      );
    } else {
      setSavedNotice('Link da rádio salvo com sucesso para o player do rodapé.');
    }
    window.setTimeout(() => setSavedNotice(''), 3500);
  };

  const handleAddChannel = () => {
    addChannel({
      name: 'Novo Canal RNC',
      shortName: 'Novo Canal',
      genre: 'Sertanejo / Variedades',
      currentShow: 'Programação Especial 24h',
      currentTrack: 'Música sem parar',
      host: 'Locução RNC',
      streamUrl: '',
      active: true,
    });
    setSavedNotice('Novo canal adicionado.');
    window.setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            Player do Rodapé & URL da Rádio 24h
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Informe abaixo o link real de transmissão da rádio que ficará tocando no player fixo do
            rodapé o dia inteiro.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddChannel}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="w-4 h-4" />
          Adicionar Canal
        </button>
      </div>

      {/* Prominent Dedicated URL Box for the Footer Radio Player */}
      {selected && (
        <form
          onSubmit={(e) => handleSaveStreamUrl(e, true)}
          className="rounded-xl bg-white border border-slate-200 p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--brand-surface)', color: 'var(--brand-primary)' }}
              >
                <Link2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-slate-900">
                  Link / URL Real da Rádio ({selected.name})
                </h2>
                <p className="text-xs text-slate-500">
                  Este endereço alimenta diretamente o player de áudio fixo no rodapé do site.
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-600">
              {mode === 'live-stream' && isPlaying
                ? 'Streaming real no ar'
                : selected.streamUrl
                ? 'URL configurada'
                : 'Aguardando URL da rádio'}
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <input
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://servidor.suaradio.com.br:8000/stream"
              aria-label="URL real de streaming da rádio"
              className="flex-1 px-4 py-3 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={(e) => handleSaveStreamUrl(e, false)}
                className="px-4 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Salvar URL
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap cursor-pointer"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                <Play className="w-4 h-4 fill-current" />
                Salvar e Tocar no Rodapé
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Aceita links diretos HTTPS de servidores Icecast, Shoutcast, SonicPanel, Centova Cast,
            Zeno.fm ou arquivos de streaming MP3/AAC (ex.:{' '}
            <span className="font-mono-tabular text-slate-700">
              https://stm1.srvstm.com:8000/stream
            </span>
            ). Status atual do player: <span className="font-medium text-slate-700">{statusMessage}</span>.
          </p>

          {savedNotice && (
            <div
              role="status"
              className="p-3 rounded-lg border text-xs font-medium flex items-center gap-2"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-primary-dark)',
              }}
            >
              <Check className="w-4 h-4 shrink-0" />
              {savedNotice}
            </div>
          )}
        </form>
      )}

      {/* Channel List + Metadata Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {state.channels.map((ch) => {
            const isSelected = ch.id === selected?.id;
            const isNowPlaying = isPlaying && activeChannel.id === ch.id;
            return (
              <div
                key={ch.id}
                onClick={() => setEditingId(ch.id)}
                className={`p-4 rounded-xl bg-white border transition-colors cursor-pointer ${
                  isSelected ? 'border-slate-900' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Radio className="w-3.5 h-3.5" style={{ color: 'var(--brand-primary)' }} />
                      <span>{ch.active ? 'Ativo no site' : 'Oculto'}</span>
                      {state.activeChannelId === ch.id && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-slate-800">Canal Principal</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900 mt-1 truncate">
                      {ch.name}
                    </h3>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{ch.currentShow}</p>
                    <p className="text-xs font-mono-tabular text-slate-400 truncate mt-1.5">
                      {ch.streamUrl || 'Sem URL configurada ainda'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isNowPlaying) {
                        togglePlay();
                      } else {
                        playChannel(ch.id);
                      }
                    }}
                    aria-label={isNowPlaying ? 'Pausar canal' : 'Testar canal'}
                    className="w-10 h-10 rounded-lg text-white flex items-center justify-center shrink-0 cursor-pointer"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    {isNowPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-current" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {selected && (
          <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-display font-semibold text-base text-slate-900">
                  Informações Exibidas no Player do Rodapé
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Personalize o nome do canal, programa atual e legenda exibida ao ouvinte.
                </p>
              </div>
              {state.channels.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    deleteChannel(selected.id);
                    setEditingId(state.channels[0]?.id ?? '');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 border border-slate-200 rounded-lg hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nome Completo do Canal
                </label>
                <input
                  type="text"
                  value={selected.name}
                  onChange={(e) => handleFieldChange({ name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nome Curto (Seletor do Rodapé)
                </label>
                <input
                  type="text"
                  value={selected.shortName}
                  onChange={(e) => handleFieldChange({ shortName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Programa no Ar
                </label>
                <input
                  type="text"
                  value={selected.currentShow}
                  onChange={(e) => handleFieldChange({ currentShow: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Gênero / Segmento
                </label>
                <input
                  type="text"
                  value={selected.genre}
                  onChange={(e) => handleFieldChange({ genre: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Texto exibido no Player (Faixa / Chamada)
              </label>
              <input
                type="text"
                value={selected.currentTrack}
                onChange={(e) => handleFieldChange({ currentTrack: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.active}
                  onChange={(e) => handleFieldChange({ active: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300"
                />
                Exibir este canal no portal público
              </label>

              {state.activeChannelId !== selected.id && (
                <button
                  type="button"
                  onClick={() => setActiveChannelId(selected.id)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Definir como Canal Padrão do Rodapé
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
