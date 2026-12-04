import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PublicHeader } from './PublicHeader';
import { HeroCarousel } from './HeroCarousel';
import { AdSlot } from './AdSlot';
import { ScheduleProgramSection } from './ScheduleProgramSection';
import { OnlineBookingSection } from './OnlineBookingSection';
import { BlogSection } from './BlogSection';
import { PublicFooter } from './PublicFooter';
import { useCMS } from '../../context/CMSContext';
import { formatWhatsappLink } from '../../utils/helpers';

interface PublicSiteProps {
  onOpenAdmin: () => void;
}

export function PublicSite({ onOpenAdmin }: PublicSiteProps) {
  const { state } = useCMS();
  const { modules } = state;

  const anyMainSectionEnabled =
    modules.carousel ||
    modules.schedule ||
    modules.ads ||
    modules.bookings ||
    modules.blog;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <PublicHeader onOpenAdmin={onOpenAdmin} />

      <main id={!modules.carousel ? 'inicio' : undefined}>
        {/* 1. Hero Banner Carousel + Quick Broadcast Strip */}
        {modules.carousel && <HeroCarousel />}

        {/* 2. Top Leaderboard Commercial Banner */}
        {modules.ads && state.ads.some((a) => a.active && a.placement === 'leaderboard') && (
          <section className="bg-white pb-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <AdSlot placement="leaderboard" />
            </div>
          </section>
        )}

        {/* 3. Broadcast Schedule (Grade Musical) */}
        {modules.schedule && <ScheduleProgramSection />}

        {/* 4. Commercial Sponsors & Advertising Showcase */}
        {modules.ads && (
          <section id="anunciantes" className="py-16 sm:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold" style={{ color: 'var(--brand-primary)' }}>
                    Publicidade & Parceiros
                  </p>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 mt-1.5 tracking-tight text-balance">
                    Empresas que anunciam e confiam na {state.settings.name}
                  </h2>
                  <p className="text-slate-600 mt-2 text-sm sm:text-base">
                    Sua marca presente no áudio 24 horas e nos espaços de destaque do nosso portal
                    digital para toda Uberaba e Triângulo Mineiro.
                  </p>
                </div>
                {modules.bookings ? (
                  <a
                    href="#agendamento"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
                  >
                    Quero Anunciar Minha Empresa
                    <ArrowRight className="w-4 h-4" />
                  </a>
                ) : (
                  <a
                    href={formatWhatsappLink(
                      state.settings.whatsapp,
                      `Olá! Quero anunciar minha empresa na ${state.settings.name}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
                  >
                    Quero Anunciar Minha Empresa
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>

              <div className="mt-8">
                <AdSlot placement="all" />
              </div>
            </div>
          </section>
        )}

        {/* 5. Online Scheduling System */}
        {modules.bookings && <OnlineBookingSection />}

        {/* 6. Integrated Blog & Agro News */}
        {modules.blog && <BlogSection />}

        {/* Clean fallback if all main content modules are temporarily disabled */}
        {!anyMainSectionEnabled && (
          <section className="py-24 px-4 sm:px-6 text-center max-w-2xl mx-auto">
            <h1 className="font-display font-bold text-3xl text-slate-900">
              {state.settings.name}
            </h1>
            <p className="text-slate-600 mt-3">{state.settings.slogan}</p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-6 px-5 py-2.5 text-sm font-semibold text-white rounded-lg cursor-pointer"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              Habilitar Módulos no Painel Admin
            </button>
          </section>
        )}
      </main>

      <PublicFooter onOpenAdmin={onOpenAdmin} />
    </div>
  );
}
