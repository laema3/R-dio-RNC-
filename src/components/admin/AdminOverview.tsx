import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  Link2,
  Play,
  Pause,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { useAudioPlayer } from '../../context/AudioPlayerContext';
import { formatDateBR } from '../../utils/helpers';
import { ModuleKey } from '../../types';
import { ModuleToggle } from './ModuleToggle';

export type AdminSection =
  | 'overview'
  | 'identity'
  | 'palette'
  | 'player'
  | 'schedule'
  | 'topbuttons'
  | 'footerlinks'
  | 'carousel'
  | 'ads'
  | 'bookings'
  | 'blog';

interface AdminOverviewProps {
  onNavigate: (section: AdminSection) => void;
}

export function AdminOverview({ onNavigate }: AdminOverviewProps) {
  const {
    state,
    isCloudAdmin,
    isSyncingCloud,
    publishCurrentStateToCloud,
    signInWithGoogleAdmin,
    toggleModule,
    updateChannel,
    resetToDefaults,
    importState,
  } = useCMS();
  const { isPlaying, togglePlay, playChannel, activeChannel } = useAudioPlayer();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState('');
  const [streamUrlInput, setStreamUrlInput] = useState(activeChannel.streamUrl);
  const [streamSaved, setStreamSaved] = useState(false);

  useEffect(() => {
    setStreamUrlInput(activeChannel.streamUrl);
  }, [activeChannel.id, activeChannel.streamUrl]);

  const activeAds = state.ads.filter((a) => a.active);
  const totalClicks = state.ads.reduce((acc, a) => acc + a.clicks, 0);
  const pendingBookings = state.bookings.filter((b) => b.status === 'pendente');
  const publishedPosts = state.posts.filter((p) => p.published);
  const activeSlides = state.heroSlides.filter((s) => s.active);

  const handleSaveQuickStream = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = streamUrlInput.trim();
    updateChannel(activeChannel.id, { streamUrl: cleaned });
    playChannel(activeChannel.id, cleaned);
    setStreamSaved(true);
    window.setTimeout(() => setStreamSaved(false), 3000);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup-radio-rnc-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback('Backup JSON exportado com sucesso.');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = importState(text);
    setFeedback(ok ? 'Backup restaurado com sucesso.' : 'Arquivo de backup inválido.');
    e.target.value = '';
  };

  const handleReset = () => {
    resetToDefaults();
    setFeedback('Configurações padrão da Rádio RNC Uberaba restauradas.');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            Visão Geral do Portal
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gerencie identidade visual, streaming 24h, anunciantes, agendamentos e publicações em
            tempo real.
          </p>
        </div>

        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap self-start sm:self-auto cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          {isPlaying ? `Pausar (${activeChannel.shortName})` : `Testar Áudio (${activeChannel.shortName})`}
        </button>
      </div>

      {/* Direct Footer Player Stream URL Configuration */}
      <form
        onSubmit={handleSaveQuickStream}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-primary)' }} />
            <h2 className="font-display font-semibold text-sm text-slate-900">
              URL Real da Rádio (Player Fixo do Rodapé — {activeChannel.name})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('player')}
            className="text-xs font-semibold hover:underline self-start sm:self-auto cursor-pointer"
            style={{ color: 'var(--brand-primary)' }}
          >
            Gerenciar todos os canais
          </button>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <input
            type="url"
            value={streamUrlInput}
            onChange={(e) => setStreamUrlInput(e.target.value)}
            placeholder="Cole aqui o link real de streaming da rádio (ex.: https://servidor:8000/stream)"
            aria-label="URL real da rádio para o player do rodapé"
            className="flex-1 px-3.5 py-2.5 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <Check className="w-4 h-4" />
            Salvar e Tocar no Rodapé
          </button>
        </div>

        {streamSaved && (
          <p className="text-xs font-medium" style={{ color: 'var(--brand-primary)' }}>
            URL atualizada e enviada para o player do rodapé.
          </p>
        )}
      </form>

      {/* Single-elevation KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border border-slate-200 rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Banners Publicitários Ativos</p>
          <p className="font-display font-bold text-3xl text-slate-900 font-mono-tabular mt-1.5">
            {activeAds.length}
            <span className="text-sm font-normal text-slate-400"> / {state.ads.length}</span>
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono-tabular">
            {totalClicks.toLocaleString('pt-BR')} cliques registrados
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Agendamentos Pendentes</p>
          <p className="font-display font-bold text-3xl text-slate-900 font-mono-tabular mt-1.5">
            {pendingBookings.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono-tabular">
            {state.bookings.length} registros no total
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Artigos no Blog</p>
          <p className="font-display font-bold text-3xl text-slate-900 font-mono-tabular mt-1.5">
            {publishedPosts.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {state.posts.length - publishedPosts.length} rascunho(s)
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Slides no Carrossel Inicial</p>
          <p className="font-display font-bold text-3xl text-slate-900 font-mono-tabular mt-1.5">
            {activeSlides.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Paleta: {state.palette.name}
          </p>
        </div>
      </div>

      {/* Quick Modules Grid with Single Enable/Disable Button Each */}
      <div>
        <h2 className="font-display font-semibold text-base text-slate-900 mb-3">
          Módulos do Portal (Habilitar / Desabilitar)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              section: 'identity' as AdminSection,
              moduleKey: 'identity' as ModuleKey,
              title: 'Identidade, Logo e Contato',
              desc: `${state.settings.name} · WhatsApp ${state.settings.whatsapp}`,
            },
            {
              section: 'palette' as AdminSection,
              moduleKey: 'palette' as ModuleKey,
              title: 'Paleta de Cores',
              desc: `Tema atual: ${state.palette.name} (${state.palette.primary})`,
            },
            {
              section: 'player' as AdminSection,
              moduleKey: 'player' as ModuleKey,
              title: 'Player & Streaming 24h',
              desc: activeChannel.streamUrl
                ? 'URL configurada no player do rodapé'
                : 'Configure a URL MP3/AAC da emissora',
            },
            {
              section: 'topbuttons' as AdminSection,
              moduleKey: 'identity' as ModuleKey,
              title: 'Botões do Topo (Play Store, Live, WhatsApp)',
              desc: `${state.topButtons.length} botões configurados ao lado do título`,
            },
            {
              section: 'footerlinks' as AdminSection,
              moduleKey: 'identity' as ModuleKey,
              title: 'Redes Sociais do Rodapé',
              desc: `${state.footerLinks.length} links (Instagram, Facebook, YouTube, WhatsApp)`,
            },
            {
              section: 'carousel' as AdminSection,
              moduleKey: 'carousel' as ModuleKey,
              title: 'Carrossel Inicial',
              desc: `${activeSlides.length} banners ativos em rotação na capa`,
            },
            {
              section: 'ads' as AdminSection,
              moduleKey: 'ads' as ModuleKey,
              title: 'Publicidade & Banners',
              desc: `${activeAds.length} campanhas ativas de anunciantes`,
            },
            {
              section: 'bookings' as AdminSection,
              moduleKey: 'bookings' as ModuleKey,
              title: 'Agendamentos Online',
              desc: `${pendingBookings.length} pendentes · Agenda do estúdio`,
            },
            {
              section: 'blog' as AdminSection,
              moduleKey: 'blog' as ModuleKey,
              title: 'Blog & Notícias',
              desc: `${publishedPosts.length} matérias publicadas no portal`,
            },
          ].map((item) => {
            const enabled = state.modules[item.moduleKey];
            return (
              <div
                key={item.section}
                className={`p-5 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                  enabled
                    ? 'bg-white border-slate-200 hover:border-slate-300'
                    : 'bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3
                      className={`font-display font-semibold text-sm ${
                        enabled ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                  <ModuleToggle
                    compact
                    enabled={enabled}
                    label={item.title}
                    onToggle={() => toggleModule(item.moduleKey)}
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span
                    className={`text-xs font-medium ${
                      enabled ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {enabled ? 'Habilitado' : 'Desabilitado'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.section)}
                    className="inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    Configurar
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Últimos Agendamentos Online
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            className="text-xs font-semibold hover:underline cursor-pointer"
            style={{ color: 'var(--brand-primary)' }}
          >
            Ver todos
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Cliente / Empresa</th>
                <th className="py-3 px-5">Atendimento</th>
                <th className="py-3 px-5">Data e Hora</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {state.bookings.slice(0, 5).map((bk) => (
                <tr key={bk.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5">
                    <p className="font-medium text-slate-900">{bk.clientName}</p>
                    <p className="text-xs text-slate-500">{bk.company}</p>
                  </td>
                  <td className="py-3 px-5 text-slate-700">{bk.serviceName}</td>
                  <td className="py-3 px-5 font-mono-tabular text-slate-700">
                    {formatDateBR(bk.date)} · {bk.time}
                  </td>
                  <td className="py-3 px-5 text-right">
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cloud Database Sync & Backup */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-semibold text-sm text-slate-900">
            Banco de Dados na Nuvem & Backup
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isCloudAdmin
              ? 'Conectado ao Firebase Firestore. Todas as alterações são sincronizadas em tempo real para todos os visitantes e dispositivos.'
              : 'Conecte sua conta Google no topo do painel para sincronizar todas as alterações na nuvem entre computadores e celulares.'}
          </p>
          {feedback && (
            <p className="text-xs font-medium mt-2" style={{ color: 'var(--brand-primary)' }}>
              {feedback}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isCloudAdmin ? (
            <button
              type="button"
              disabled={isSyncingCloud}
              onClick={async () => {
                const ok = await publishCurrentStateToCloud();
                setFeedback(
                  ok
                    ? 'Todas as configurações deste computador foram sincronizadas na nuvem.'
                    : 'Não foi possível sincronizar agora.'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              <Upload className="w-3.5 h-3.5" />
              {isSyncingCloud ? 'Sincronizando...' : 'Sincronizar na Nuvem'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogleAdmin()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              Conectar Conta Google
            </button>
          )}
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Importar
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportBackup}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-slate-200 rounded-lg hover:bg-red-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar Padrão
          </button>
        </div>
      </div>
    </div>
  );
}
