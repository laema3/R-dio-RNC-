import React from 'react';
import { Mail, MapPin, Phone, MessageCircle, Settings, Instagram, Facebook, Youtube } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { BrandMark } from '../BrandMark';
import { formatWhatsappLink } from '../../utils/helpers';

interface PublicFooterProps {
  onOpenAdmin: () => void;
}

export function PublicFooter({ onOpenAdmin }: PublicFooterProps) {
  const { state } = useCMS();
  const { settings, modules, footerLinks } = state;

  const activeFooterLinks = [...footerLinks]
    .filter((l) => l.active)
    .sort((a, b) => a.order - b.order);

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="w-4 h-4" />;
      case 'facebook':
        return <Facebook className="w-4 h-4" />;
      case 'youtube':
        return <Youtube className="w-4 h-4" />;
      case 'whatsapp':
        return <MessageCircle className="w-4 h-4" />;
      default:
        return <MessageCircle className="w-4 h-4" />;
    }
  };

  return (
    <footer
      className={`bg-slate-50 border-t border-slate-200 pt-14 ${
        modules.player
          ? 'pb-[calc(7.5rem+env(safe-area-inset-bottom))] sm:pb-28'
          : 'pb-12'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-200">
          {/* Brand & Slogan */}
          <div className={modules.identity ? 'md:col-span-5' : 'md:col-span-8'}>
            <BrandMark />
            <p className="text-sm text-slate-600 mt-4 leading-relaxed max-w-sm">
              {settings.slogan}
            </p>

            {/* Configurable Footer Social Buttons (Instagram, Facebook, YouTube, WhatsApp) */}
            {activeFooterLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {activeFooterLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-slate-950 hover:border-slate-300 transition-colors shadow-xs"
                  >
                    {getPlatformIcon(link.platform)}
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className={modules.identity ? 'md:col-span-3' : 'md:col-span-4'}>
            <h3 className="font-display font-semibold text-sm text-slate-900">Portal</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {modules.carousel && (
                <li>
                  <a href="#inicio" className="hover:text-slate-950 transition-colors">
                    Início
                  </a>
                </li>
              )}
              {modules.schedule && (
                <li>
                  <a href="#programacao" className="hover:text-slate-950 transition-colors">
                    Programação 24h
                  </a>
                </li>
              )}
              {modules.ads && (
                <li>
                  <a href="#anunciantes" className="hover:text-slate-950 transition-colors">
                    Empresas Anunciantes
                  </a>
                </li>
              )}
              {modules.bookings && (
                <li>
                  <a href="#agendamento" className="hover:text-slate-950 transition-colors">
                    Agendamento Online
                  </a>
                </li>
              )}
              {modules.blog && (
                <li>
                  <a href="#blog" className="hover:text-slate-950 transition-colors">
                    Blog & Notícias
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Contact */}
          {modules.identity && (
            <div className="md:col-span-4">
              <h3 className="font-display font-semibold text-sm text-slate-900">
                Contato & Estúdio
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    {settings.address}, {settings.neighborhood} — {settings.cityState}
                  </span>
                </li>
                <li>
                  <a
                    href={formatWhatsappLink(settings.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-slate-950 transition-colors font-mono-tabular"
                  >
                    <MessageCircle className="w-4 h-4 text-slate-400 shrink-0" />
                    WhatsApp: {settings.whatsapp}
                  </a>
                </li>
                <li className="inline-flex items-center gap-2.5 font-mono-tabular">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  Telefone: {settings.phone}
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-slate-950 transition-colors"
                  >
                    {settings.email}
                  </a>
                </li>
              </ul>
            </div>
          )}
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {settings.name} · {settings.cityState}. Todos os direitos
            reservados.
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            Acessar Painel Administrativo
          </button>
        </div>
      </div>
    </footer>
  );
}
