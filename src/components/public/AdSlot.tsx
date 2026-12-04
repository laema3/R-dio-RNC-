import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { AdBanner, AdPlacement } from '../../types';
import { SafeImage } from '../SafeImage';
import { formatWhatsappLink } from '../../utils/helpers';

interface AdSlotProps {
  placement: AdPlacement | 'all';
}

export function AdSlot({ placement }: AdSlotProps) {
  const { state, trackAdClick } = useCMS();
  const activeAds = state.ads.filter(
    (a) => a.active && (placement === 'all' || a.placement === placement)
  );
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  if (activeAds.length === 0) return null;

  const handleAdClick = (ad: AdBanner) => {
    trackAdClick(ad.id);
  };

  const getTargetHref = (ad: AdBanner) =>
    ad.whatsapp
      ? formatWhatsappLink(
          ad.whatsapp,
          `Olá ${ad.companyName}! Vim pelo site da ${state.settings.name}.`
        )
      : ad.targetUrl || '#agendamento';

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const containerWidth = scrollContainerRef.current.clientWidth;
    const step = Math.max(320, Math.round(containerWidth * 0.7));
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  // Sidebar slot next to featured blog post: fills its grid column cleanly
  if (placement === 'sidebar') {
    const ad = activeAds[0];
    return (
      <a
        href={getTargetHref(ad)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => handleAdClick(ad)}
        className="relative flex flex-col justify-end w-full h-full min-h-[280px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 hover:border-slate-300 transition-colors group"
      >
        <SafeImage
          src={ad.imageUrl}
          alt={ad.companyName}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          fallbackTitle={ad.companyName}
          fallbackSubtitle={ad.headline}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
        <div className="relative z-10 p-6">
          <p className="text-xs font-medium text-white/80 mb-1.5">
            {ad.companyName}
            {ad.segment ? ` · ${ad.segment}` : ''}
          </p>
          <h3 className="font-display font-bold text-lg text-white text-balance leading-snug">
            {ad.headline}
          </h3>
        </div>
      </a>
    );
  }

  // Single leaderboard banner below hero: aligns edge-to-edge with the max-w-7xl grid
  if (placement === 'leaderboard' && activeAds.length === 1) {
    const ad = activeAds[0];
    return (
      <a
        href={getTargetHref(ad)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => handleAdClick(ad)}
        className="relative block w-full h-44 sm:h-52 md:h-56 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 hover:border-slate-300 transition-colors group"
      >
        <SafeImage
          src={ad.imageUrl}
          alt={ad.companyName}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          fallbackTitle={ad.companyName}
          fallbackSubtitle={ad.headline}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/50 to-slate-950/15" />
        <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-end max-w-2xl">
          <p className="text-xs font-medium text-white/80 mb-1.5">
            {ad.companyName}
            {ad.segment ? ` · ${ad.segment}` : ''}
          </p>
          <h3 className="font-display font-bold text-lg sm:text-2xl text-white text-balance leading-snug line-clamp-2">
            {ad.headline}
          </h3>
        </div>
      </a>
    );
  }

  // Horizontal carousel for multiple ads (image + title only, aligned with container)
  const cardWidthClass =
    activeAds.length === 1
      ? 'w-full'
      : activeAds.length === 2
      ? 'w-[85%] sm:w-[calc((100%-1.25rem)/2)]'
      : 'w-[82%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]';

  return (
    <div className="relative w-full">
      <div
        ref={scrollContainerRef}
        className="flex items-stretch gap-5 overflow-x-auto pb-2 snap-x snap-mandatory [-webkit-overflow-scrolling:touch]"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {activeAds.map((ad) => (
          <a
            key={ad.id}
            href={getTargetHref(ad)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleAdClick(ad)}
            className={`relative shrink-0 ${cardWidthClass} aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 hover:border-slate-300 transition-colors snap-start group`}
          >
            <SafeImage
              src={ad.imageUrl}
              alt={ad.companyName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              fallbackTitle={ad.companyName}
              fallbackSubtitle={ad.headline}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />

            <div className="absolute bottom-0 inset-x-0 p-5 flex flex-col justify-end">
              <p className="text-xs font-medium text-white/80 mb-1 truncate">
                {ad.companyName}
              </p>
              <h3 className="font-display font-bold text-base sm:text-lg text-white text-balance leading-snug line-clamp-2">
                {ad.headline}
              </h3>
            </div>
          </a>
        ))}
      </div>

      {/* Horizontal Carousel Controls */}
      {activeAds.length > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label="Anúncio anterior"
            className="w-10 h-10 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label="Próximo anúncio"
            className="w-10 h-10 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
