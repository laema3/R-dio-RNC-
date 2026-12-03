import React from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { AdBanner, AdPlacement } from '../../types';
import { SafeImage } from '../SafeImage';
import { formatWhatsappLink } from '../../utils/helpers';

interface AdSlotProps {
  placement: AdPlacement;
}

export function AdSlot({ placement }: AdSlotProps) {
  const { state, trackAdClick } = useCMS();
  const activeAds = state.ads.filter((a) => a.active && a.placement === placement);

  if (activeAds.length === 0) return null;

  const handleAdClick = (ad: AdBanner) => {
    trackAdClick(ad.id);
  };

  if (placement === 'leaderboard') {
    const ad = activeAds[0];
    const targetHref = ad.whatsapp
      ? formatWhatsappLink(ad.whatsapp, `Olá! Vi seu anúncio na ${state.settings.name}.`)
      : ad.targetUrl || '#agendamento';

    return (
      <section aria-label="Espaço publicitário principal" className="py-4 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <a
            href={targetHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleAdClick(ad)}
            className="group grid grid-cols-1 md:grid-cols-12 items-stretch rounded-xl border border-slate-200 bg-slate-50 overflow-hidden hover:border-slate-300 transition-colors"
          >
            <div className="md:col-span-5 lg:col-span-4 aspect-[16/9] md:aspect-auto md:h-full overflow-hidden bg-slate-100">
              <SafeImage
                src={ad.imageUrl}
                alt={ad.companyName}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                fallbackTitle={ad.companyName}
                fallbackSubtitle={ad.segment}
              />
            </div>
            <div className="md:col-span-7 lg:col-span-8 p-5 sm:p-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">Publicidade</span>
                <span aria-hidden="true">·</span>
                <span>{ad.companyName}</span>
                <span aria-hidden="true">·</span>
                <span>{ad.segment}</span>
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 mt-1.5 leading-snug text-balance">
                {ad.headline}
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{ad.description}</p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--brand-primary)' }}>
                <span>Falar com o anunciante</span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
          </a>
        </div>
      </section>
    );
  }

  if (placement === 'midpage') {
    const ad = activeAds[0];
    const targetHref = ad.whatsapp
      ? formatWhatsappLink(ad.whatsapp, `Olá ${ad.companyName}! Vim pelo site da ${state.settings.name}.`)
      : ad.targetUrl || '#agendamento';

    return (
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">Patrocinador Oficial</span>
            <span aria-hidden="true">·</span>
            <span>{ad.segment}</span>
          </div>
          <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-900 mt-2 text-balance">
            {ad.companyName}
          </h3>
          <p className="font-medium text-slate-800 mt-2">{ad.headline}</p>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">{ad.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={targetHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleAdClick(ad)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              <MessageCircle className="w-4 h-4" />
              Entrar em Contato
            </a>
          </div>
        </div>
        <div className="lg:col-span-6 aspect-[16/9] lg:aspect-auto lg:h-full bg-slate-100">
          <SafeImage
            src={ad.imageUrl}
            alt={ad.companyName}
            className="w-full h-full object-cover"
            fallbackTitle={ad.companyName}
            fallbackSubtitle={ad.headline}
          />
        </div>
      </div>
    );
  }

  if (placement === 'sidebar') {
    const ad = activeAds[0];
    const targetHref = ad.whatsapp
      ? formatWhatsappLink(ad.whatsapp, `Olá ${ad.companyName}! Vi seu destaque na ${state.settings.name}.`)
      : ad.targetUrl || '#agendamento';

    return (
      <aside className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col h-full">
        <div className="aspect-[16/10] bg-slate-100">
          <SafeImage
            src={ad.imageUrl}
            alt={ad.companyName}
            className="w-full h-full object-cover"
            fallbackTitle={ad.companyName}
            fallbackSubtitle={ad.segment}
          />
        </div>
        <div className="p-5 flex flex-col flex-1 justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Publicidade</span>
              <span aria-hidden="true">·</span>
              <span>{ad.segment}</span>
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900 mt-2">
              {ad.companyName}
            </h3>
            <p className="text-sm font-medium text-slate-800 mt-1.5 leading-snug">
              {ad.headline}
            </p>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{ad.description}</p>
          </div>
          <a
            href={targetHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleAdClick(ad)}
            className="mt-5 inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Saiba Mais
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </aside>
    );
  }

  // Partner cards grid
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {activeAds.map((ad) => {
        const initials = ad.companyName
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase();
        const targetHref = ad.whatsapp
          ? formatWhatsappLink(ad.whatsapp, `Olá ${ad.companyName}! Vim pelo portal da ${state.settings.name}.`)
          : ad.targetUrl || '#agendamento';

        return (
          <a
            key={ad.id}
            href={targetHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleAdClick(ad)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 hover:border-slate-300 transition-colors"
          >
            <div>
              {ad.imageUrl ? (
                <div className="aspect-[16/9] rounded-lg overflow-hidden mb-4 bg-slate-100 border border-slate-100">
                  <SafeImage
                    src={ad.imageUrl}
                    alt={ad.companyName}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    fallbackTitle={ad.companyName}
                  />
                </div>
              ) : (
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
                  <div
                    className="w-11 h-11 rounded-lg font-display font-bold text-sm flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--brand-surface)',
                      color: 'var(--brand-primary)',
                    }}
                  >
                    {initials}
                  </div>
                  <span className="text-xs text-slate-500">Empresa Parceira</span>
                </div>
              )}

              <p className="text-xs text-slate-500">{ad.segment}</p>
              <h3 className="font-display font-bold text-lg text-slate-900 mt-1">
                {ad.companyName}
              </h3>
              <p className="text-sm font-medium text-slate-800 mt-2 leading-snug">
                {ad.headline}
              </p>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{ad.description}</p>
            </div>

            <div
              className="mt-5 pt-4 border-t border-slate-100 inline-flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: 'var(--brand-primary)' }}
            >
              <span>Falar com {ad.companyName.split(' ')[0]}</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </a>
        );
      })}
    </div>
  );
}
