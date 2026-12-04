import React, { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Phone, MapPin, Radio, ArrowRight } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { useAudioPlayer } from '../../context/AudioPlayerContext';
import { HeroSlide } from '../../types';
import { SafeImage } from '../SafeImage';
import { formatWhatsappLink } from '../../utils/helpers';

export function HeroCarousel() {
  const { state } = useCMS();
  const { isPlaying, togglePlay, activeChannel } = useAudioPlayer();

  const activeSlides = [...state.heroSlides]
    .filter((s) => s.active)
    .sort((a, b) => a.order - b.order);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = activeSlides.length > 0 ? currentIndex % activeSlides.length : 0;

  const goNext = useCallback(() => {
    if (activeSlides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const goPrev = useCallback(() => {
    if (activeSlides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = window.setInterval(goNext, 6500);
    return () => window.clearInterval(timer);
  }, [paused, activeSlides.length, goNext]);

  const handleSlideCta = (slide: HeroSlide) => {
    if (slide.ctaAction === 'play') {
      togglePlay();
      return;
    }
    if (slide.ctaAction === 'schedule') {
      document.getElementById('agendamento')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (slide.ctaAction === 'blog') {
      document.getElementById('blog')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (slide.ctaAction === 'ads') {
      document.getElementById('anunciantes')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
  };

  if (activeSlides.length === 0) {
    return (
      <section id="inicio" className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-6">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center">
          <h1 className="font-display text-3xl font-bold text-slate-900 text-balance">
            {state.settings.name}
          </h1>
          <p className="text-slate-600 mt-3 max-w-xl mx-auto">{state.settings.slogan}</p>
        </div>
      </section>
    );
  }

  const currentSlide = activeSlides[safeIndex];

  return (
    <section id="inicio" className="bg-white pt-6 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Dominant 16:9 Editorial Hero Carousel */}
        <div
          className="relative w-full min-h-[380px] sm:min-h-[440px] aspect-[16/10] sm:aspect-[16/8.2] lg:aspect-[16/7.2] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {activeSlides.map((slide, idx) => (
            <div
              key={slide.id}
              aria-hidden={idx !== safeIndex}
              className={`absolute inset-0 transition-opacity duration-500 ${
                idx === safeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <SafeImage
                src={slide.imageUrl}
                alt={slide.title}
                className="w-full h-full object-cover"
                fallbackTitle={slide.title}
                fallbackSubtitle={slide.subtitle}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-slate-950/10" />
            </div>
          ))}

          {/* Slide Copy Overlay */}
          <div className="relative z-20 h-full flex flex-col justify-end p-5 pb-20 sm:p-10 lg:p-14 max-w-3xl">
            <p className="text-xs sm:text-sm font-medium text-white/85 mb-2">
              {currentSlide.kicker}
            </p>
            <h1
              className="font-display font-bold text-white tracking-tight leading-[1.1] text-balance"
              style={{ fontSize: 'clamp(1.5rem, 3.6vw, 3.25rem)' }}
            >
              {currentSlide.title}
            </h1>
            <p className="mt-2.5 sm:mt-4 text-xs sm:text-base text-white/85 leading-relaxed max-w-2xl line-clamp-3">
              {currentSlide.subtitle}
            </p>

            <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
              {currentSlide.ctaAction === 'external' && currentSlide.ctaUrl ? (
                <a
                  href={currentSlide.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white rounded-lg transition-transform duration-150 active:scale-[0.99] hover:opacity-95 whitespace-nowrap shrink-0"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  {currentSlide.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSlideCta(currentSlide)}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white rounded-lg transition-transform duration-150 active:scale-[0.99] hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  {currentSlide.ctaAction === 'play' ? (
                    isPlaying ? (
                      <>
                        <Pause className="w-4 h-4" />
                        Pausar Transmissão
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        {currentSlide.ctaLabel}
                      </>
                    )
                  ) : (
                    <>
                      {currentSlide.ctaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Carousel Controls */}
          {activeSlides.length > 1 && (
            <>
              <div className="absolute z-20 right-4 bottom-4 sm:right-8 sm:bottom-8 flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Banner anterior"
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Próximo banner"
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="absolute z-20 top-5 right-5 sm:top-8 sm:right-8 flex items-center gap-1.5">
                {activeSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Ir para slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      idx === safeIndex ? 'w-8 bg-white' : 'w-3 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Quick Broadcast & Contact Strip (Respects enabled modules) */}
        {(state.modules.player || state.modules.identity) && (
          <div
            className={`mt-5 grid grid-cols-1 sm:grid-cols-2 ${
              state.modules.player && state.modules.identity ? 'lg:grid-cols-4' : 'lg:grid-cols-2'
            } border border-slate-200 rounded-xl bg-slate-50/70 divide-y sm:divide-y-0 sm:divide-x divide-slate-200`}
          >
            {state.modules.player && (
              <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">No Ar Agora</p>
                  <p className="font-display font-semibold text-sm text-slate-900 truncate mt-0.5">
                    {activeChannel.currentShow}
                  </p>
                  <p className="text-xs text-slate-600 truncate mt-0.5">{activeChannel.shortName}</p>
                </div>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pausar rádio' : 'Tocar rádio ao vivo'}
                  className="w-11 h-11 rounded-lg text-white flex items-center justify-center shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                </button>
              </div>
            )}

            {state.modules.identity && (
              <a
                href={formatWhatsappLink(
                  state.settings.whatsapp,
                  `Olá ${state.settings.name}! Gostaria de fazer um pedido musical.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 sm:p-5 flex items-center gap-3.5 hover:bg-white transition-colors"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--brand-surface)', color: 'var(--brand-primary)' }}
                >
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">WhatsApp & Pedidos</p>
                  <p className="font-display font-semibold text-sm text-slate-900 font-mono-tabular mt-0.5">
                    {state.settings.whatsapp}
                  </p>
                </div>
              </a>
            )}

            {state.modules.player && (
              <a
                href={state.modules.schedule ? '#programacao' : '#inicio'}
                className="p-4 sm:p-5 flex items-center gap-3.5 hover:bg-white transition-colors"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--brand-surface)', color: 'var(--brand-primary)' }}
                >
                  <Radio className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Música 24 Horas</p>
                  <p className="font-display font-semibold text-sm text-slate-900 truncate mt-0.5">
                    Sertanejo · Raiz · Agro
                  </p>
                </div>
              </a>
            )}

            {state.modules.identity && (
              <a
                href={state.modules.bookings ? '#agendamento' : '#inicio'}
                className="p-4 sm:p-5 flex items-center gap-3.5 hover:bg-white transition-colors"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--brand-surface)', color: 'var(--brand-primary)' }}
                >
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Estúdio em Minas Gerais</p>
                  <p className="font-display font-semibold text-sm text-slate-900 truncate mt-0.5">
                    {state.settings.cityState}
                  </p>
                </div>
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
