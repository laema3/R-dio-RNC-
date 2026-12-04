import React, { useState } from 'react';
import { Menu, X, MessageCircle, Youtube } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { useCMS } from '../../context/CMSContext';
import { TopHeaderButton } from '../../types/customButtons';

interface PublicHeaderProps {
  onOpenAdmin: () => void;
}

function PlayStoreIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3.609 1.814L13.792 12 3.61 22.186a1.8 1.8 0 0 1-.61-1.352V3.166c0-.524.224-1.012.609-1.352z"
        fill="#4285F4"
      />
      <path
        d="M17.207 8.585L13.792 12l3.415 3.415 3.854-2.189c.738-.419.738-1.483 0-1.902l-3.854-2.739z"
        fill="#FBBC04"
      />
      <path
        d="M3.61 22.186L13.792 12l3.415 3.415-11.98 6.803a1.81 1.81 0 0 1-1.617-.032z"
        fill="#EA4335"
      />
      <path
        d="M17.207 8.585L5.227 1.782a1.81 1.81 0 0 0-1.618.032L13.792 12l3.415-3.415z"
        fill="#34A853"
      />
    </svg>
  );
}

function renderTopActionButton(btn: TopHeaderButton, onClick?: () => void) {
  if (btn.variant === 'green-whatsapp') {
    return (
      <a
        key={btn.id}
        href={btn.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-white bg-[#0a6640] hover:bg-[#074e31] rounded-lg transition-colors whitespace-nowrap shrink-0 leading-tight"
      >
        <MessageCircle className="w-4 h-4 text-white shrink-0" />
        <div className="flex flex-col text-left">
          <span className="text-[11px] font-bold tracking-wide">Mande o seu</span>
          <span className="text-[10px] font-medium opacity-95">WhatsApp Agora</span>
        </div>
      </a>
    );
  }

  if (btn.variant === 'live-badge') {
    return (
      <a
        key={btn.id}
        href={btn.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-white bg-[#e51919] hover:bg-[#cc1414] rounded-lg transition-colors whitespace-nowrap shrink-0 leading-tight"
      >
        <Youtube className="w-4 h-4 text-white shrink-0" />
        <div className="flex flex-col text-left">
          <span className="text-[11px] font-extrabold tracking-wide">Live AO VIVO</span>
          <span className="text-[10px] font-normal opacity-95">Seg a Sex - 12h</span>
        </div>
      </a>
    );
  }

  if (btn.variant === 'playstore') {
    return (
      <a
        key={btn.id}
        href={btn.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-slate-800 bg-slate-100 border border-slate-200 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 leading-tight"
      >
        <PlayStoreIcon className="w-4 h-4 shrink-0" />
        <div className="flex flex-col text-left">
          <span className="text-[11px] font-bold">Baixar App</span>
          <span className="text-[10px] font-medium text-slate-600">Play Store</span>
        </div>
      </a>
    );
  }

  return (
    <a
      key={btn.id}
      href={btn.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
    >
      {btn.label}
    </a>
  );
}

export function PublicHeader({ onOpenAdmin }: PublicHeaderProps) {
  const { state } = useCMS();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    ...(state.modules.carousel ? [{ href: '#inicio', label: 'Início' }] : []),
    ...(state.modules.schedule ? [{ href: '#programacao', label: 'Programação' }] : []),
    ...(state.modules.ads ? [{ href: '#anunciantes', label: 'Anunciantes' }] : []),
    ...(state.modules.bookings ? [{ href: '#agendamento', label: 'Agendamento' }] : []),
    ...(state.modules.blog ? [{ href: '#blog', label: 'Blog' }] : []),
  ];

  const activeTopButtons = [...state.topButtons]
    .filter((b) => b.active)
    .sort((a, b) => a.order - b.order);

  return (
    <header className="sticky top-0 z-40 w-full overflow-x-clip bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand wordmark + Configurable Top Buttons without clipping or scrollbars */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1 xl:flex-initial">
          <a
            href="#inicio"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded-md min-w-0 max-w-full inline-flex items-center"
          >
            <BrandMark />
          </a>

          {activeTopButtons.length > 0 && (
            <div className="hidden xl:flex items-center gap-2 shrink-0">
              {activeTopButtons.map((btn) => renderTopActionButton(btn))}
            </div>
          )}
        </div>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium text-slate-600 shrink-0"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-slate-900"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Painel Admin
          </button>

          {(navLinks.length > 0 || activeTopButtons.length > 0) && (
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              className="xl:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-slate-200 px-3 sm:px-6 py-4 space-y-4 max-h-[calc(100dvh-5rem)] overflow-y-auto">
          {activeTopButtons.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-slate-100">
              {activeTopButtons.map((btn) =>
                renderTopActionButton(btn, () => setMobileOpen(false))
              )}
            </div>
          )}

          {navLinks.length > 0 && (
            <nav className="md:hidden flex flex-col gap-1">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-3 text-base font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 rounded-lg"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      )}
    </header>
  );
}
