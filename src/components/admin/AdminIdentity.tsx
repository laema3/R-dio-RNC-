import React, { useEffect, useState } from 'react';
import { Check, Trash2, Upload } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { readFileAsDataUrl } from '../../utils/helpers';
import { BrandMark } from '../BrandMark';

export function AdminIdentity() {
  const { state, isCloudAdmin, updateSettings, updateChannel } = useCMS();
  const activeChannel =
    state.channels.find((c) => c.id === state.activeChannelId) ?? state.channels[0];

  const [form, setForm] = useState(state.settings);
  const [radioStreamUrl, setRadioStreamUrl] = useState(activeChannel?.streamUrl ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(state.settings);
  }, [state.settings]);

  useEffect(() => {
    setRadioStreamUrl(activeChannel?.streamUrl ?? '');
  }, [activeChannel?.id, activeChannel?.streamUrl]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    if (activeChannel) {
      updateChannel(activeChannel.id, { streamUrl: radioStreamUrl.trim() });
    }
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 4500);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const next = { ...form, logoUrl: dataUrl };
      setForm(next);
      updateSettings({ logoUrl: dataUrl });
    } catch {
      // Ignore file read error
    }
    e.target.value = '';
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
            Identidade, Logomarca & Contato
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Cadastre as particularidades da rádio. Todas as informações aparecem instantaneamente no
            cabeçalho, rodapé e botões de WhatsApp do site.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap self-start sm:self-auto cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Check className="w-4 h-4" />
          Salvar Alterações
        </button>
      </div>

      {savedNotice && (
        <div
          role="status"
          className={`p-3.5 rounded-lg border text-sm font-medium ${
            isCloudAdmin ? '' : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
          style={
            isCloudAdmin
              ? {
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-primary-dark)',
                }
              : undefined
          }
        >
          {isCloudAdmin
            ? 'Dados da emissora salvos no banco de dados na nuvem e atualizados no portal.'
            : 'Salvo apenas neste navegador! Clique em "Conectar com Google e Publicar" na barra amarela acima para sincronizar com a Vercel.'}
        </div>
      )}

      {/* Brand & Logo Block */}
      <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
        <h2 className="font-display font-semibold text-base text-slate-900">
          Logomarca e Nome Oficial
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div>
            <p className="text-xs text-slate-500 mb-2">Pré-visualização no cabeçalho</p>
            <BrandMark />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Enviar Logomarca
              <input
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
            {form.logoUrl && (
              <button
                type="button"
                onClick={() => {
                  setForm({ ...form, logoUrl: '' });
                  updateSettings({ logoUrl: '' });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-slate-200 rounded-lg hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remover Logo
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nome da Rádio *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              URL da Logomarca (opcional)
            </label>
            <input
              type="text"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="Cole um link ou use o botão Enviar Logomarca"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Slogan / Descrição da Emissora
          </label>
          <input
            type="text"
            value={form.slogan}
            onChange={(e) => setForm({ ...form, slogan: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div className="pt-2 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            URL Real da Rádio — Link do Streaming (Player do Rodapé)
          </label>
          <input
            type="url"
            value={radioStreamUrl}
            onChange={(e) => setRadioStreamUrl(e.target.value)}
            placeholder="https://servidor.suaradio.com.br:8000/stream"
            className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <p className="text-xs text-slate-500 mt-1">
            Caminho real de transmissão da rádio (MP3/AAC/Icecast/Shoutcast) que toca continuamente
            no player do rodapé.
          </p>
        </div>
      </div>

      {/* Address & Contacts */}
      <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-display font-semibold text-base text-slate-900">
          Endereço, WhatsApp e Telefones
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Endereço do Estúdio
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Bairro</label>
            <input
              type="text"
              value={form.neighborhood}
              onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Cidade / Estado</label>
            <input
              type="text"
              value={form.cityState}
              onChange={(e) => setForm({ ...form, cityState: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              WhatsApp Oficial *
            </label>
            <input
              type="text"
              required
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Telefone Comercial
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              E-mail de Contato
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Site Oficial</label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-display font-semibold text-base text-slate-900">Redes Sociais</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Instagram</label>
            <input
              type="url"
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">YouTube</label>
            <input
              type="url"
              value={form.youtube}
              onChange={(e) => setForm({ ...form, youtube: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Facebook</label>
            <input
              type="url"
              value={form.facebook}
              onChange={(e) => setForm({ ...form, facebook: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
