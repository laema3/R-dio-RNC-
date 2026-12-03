import React, { useState } from 'react';
import { Menu, X, Play, Radio, MessageCircle } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { useCMS } from '../../context/CMSContext';

interface PublicHeaderProps {
  onOpenAdmin: () => void;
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-element brand wordmark + Configurable Top Buttons right next to title */}
        <div className="flex items-center gap-4 lg:gap-6 min-w-0">
          <a
            href="#inicio"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded-md whitespace-nowrap shrink-0"
          >
            <BrandMark />
          </a>

          {/* Configurable Top Header Buttons (Play Store, Live Ao Vivo, WhatsApp Verde) */}
          {activeTopButtons.length > 0 && (
            <div className="hidden xl:flex items-center gap-2.5 overflow-x-auto py-1">
              {activeTopButtons.map((btn) => {
                if (btn.variant === 'green-whatsapp') {
                  return (
                    <a
                      key={btn.id}
                      href={btn.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-current" />
                      {btn.label}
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                      <Radio className="w-3.5 h-3.5" />
                      {btn.label}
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-800 bg-slate-100 border border-slate-200 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5 fill-current text-blue-600" />
                      {btn.label}
                    </a>
                  );
                }
                return (
                  <a
                    key={btn.id}
                    href={btn.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {btn.label}
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Zone 2: Clean single-line navigation links for enabled modules */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 shrink-0"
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
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="px-4 py-2 text-sm font-semibold text-white rounded-lg transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Painel Admin
          </button>

          {(navLinks.length > 0 || activeTopButtons.length > 0) && (
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-4">
          {activeTopButtons.length > 0 && (
            <div className="flex flex-col gap-2 pb-3 border-b border-slate-100">
              {activeTopButtons.map((btn) => (
                <a
                  key={btn.id}
                  href={btn.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 text-xs font-bold rounded-lg text-center ${
                    btn.variant === 'green-whatsapp'
                      ? 'bg-emerald-600 text-white'
                      : btn.variant === 'live-badge'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {btn.label}
                </a>
              ))}
            </div>
          )}

          {navLinks.length > 0 && (
            <nav className="flex flex-col gap-1">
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
