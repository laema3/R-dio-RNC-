import React, { useState } from 'react';
import {
  Building2,
  CalendarDays,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  Images,
  LayoutDashboard,
  Megaphone,
  Menu,
  Palette,
  Radio,
  Share2,
  X,
} from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { AdminOverview, AdminSection } from './AdminOverview';
import { AdminIdentity } from './AdminIdentity';
import { AdminPalette } from './AdminPalette';
import { AdminPlayer } from './AdminPlayer';
import { AdminSchedule } from './AdminSchedule';
import { AdminCarousel } from './AdminCarousel';
import { AdminTopButtons } from './AdminTopButtons';
import { AdminFooterLinks } from './AdminFooterLinks';
import { AdminAds } from './AdminAds';
import { AdminBookings } from './AdminBookings';
import { AdminBlog } from './AdminBlog';
import { ModuleToggle } from './ModuleToggle';
import { useCMS } from '../../context/CMSContext';
import { ModuleKey } from '../../types';

interface AdminPanelProps {
  onExitAdmin: () => void;
}

const SIDEBAR_ITEMS: {
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  moduleKey?: ModuleKey;
}[] = [
  { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'identity', label: 'Identidade & Contato', icon: Building2, moduleKey: 'identity' },
  { id: 'palette', label: 'Paleta de Cores', icon: Palette, moduleKey: 'palette' },
  { id: 'player', label: 'Player & Streaming 24h', icon: Radio, moduleKey: 'player' },
  { id: 'schedule', label: 'Grade Musical', icon: Clock, moduleKey: 'schedule' },
  { id: 'topbuttons', label: 'Botões do Topo', icon: Globe },
  { id: 'footerlinks', label: 'Redes do Rodapé', icon: Share2 },
  { id: 'carousel', label: 'Carrossel Inicial', icon: Images, moduleKey: 'carousel' },
  { id: 'ads', label: 'Publicidade & Banners', icon: Megaphone, moduleKey: 'ads' },
  { id: 'bookings', label: 'Agendamentos Online', icon: CalendarDays, moduleKey: 'bookings' },
  { id: 'blog', label: 'Blog & Notícias', icon: FileText, moduleKey: 'blog' },
];

export function AdminPanel({ onExitAdmin }: AdminPanelProps) {
  const { state, toggleModule } = useCMS();
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeItem = SIDEBAR_ITEMS.find((i) => i.id === activeSection) ?? SIDEBAR_ITEMS[0];
  const activeModuleKey = activeItem.moduleKey;
  const isActiveModuleEnabled = activeModuleKey ? state.modules[activeModuleKey] : true;

  const handleSelectSection = (id: AdminSection) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarNav = () => (
    <nav aria-label="Menu administrativo" className="flex-1 overflow-y-auto p-3 space-y-1">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.id === activeSection;
        const modKey = item.moduleKey;
        const isEnabled = modKey ? state.modules[modKey] : true;

        return (
          <div
            key={item.id}
            className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
              isActive ? 'text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
            style={isActive ? { backgroundColor: 'var(--brand-primary)' } : undefined}
          >
            <button
              type="button"
              onClick={() => handleSelectSection(item.id)}
              className={`flex-1 min-w-0 flex items-center gap-2.5 py-1 text-left text-sm font-medium whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'text-white'
                  : isEnabled
                  ? 'text-slate-700 hover:text-slate-950'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>

            {modKey && (
              <ModuleToggle
                compact
                inverted={isActive}
                enabled={isEnabled}
                label={item.label}
                onToggle={() => toggleModule(modKey)}
              />
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex pb-20">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-[276px] shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center">
          <BrandMark compact />
        </div>

        {renderSidebarNav()}

        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            Ver Site ao Vivo
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-80 max-w-[86vw] bg-white h-full border-r border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between">
              <BrandMark compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="w-10 h-10 rounded-lg border border-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarNav()}
            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onExitAdmin}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                Ver Site ao Vivo
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Breadcrumb Header with Active Module Toggle */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu lateral"
              className="lg:hidden w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Caminho atual" className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 whitespace-nowrap hidden sm:inline">
                Painel de Controle
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-slate-900 truncate">
                {activeItem.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeModuleKey && (
              <ModuleToggle
                enabled={isActiveModuleEnabled}
                label={activeItem.label}
                onToggle={() => toggleModule(activeModuleKey)}
              />
            )}

            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Ver Site ao Vivo</span>
              <span className="sm:hidden">Site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full mx-auto">
          {activeModuleKey && !isActiveModuleEnabled && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-amber-900">
                O módulo <span className="font-semibold">{activeItem.label}</span> está{' '}
                <span className="font-semibold">desabilitado</span> no site público. Use o botão
                acima para reativar quando desejar.
              </p>
            </div>
          )}

          {activeSection === 'overview' && <AdminOverview onNavigate={setActiveSection} />}
          {activeSection === 'identity' && <AdminIdentity />}
          {activeSection === 'palette' && <AdminPalette />}
          {activeSection === 'player' && <AdminPlayer />}
          {activeSection === 'schedule' && <AdminSchedule />}
          {activeSection === 'topbuttons' && <AdminTopButtons />}
          {activeSection === 'footerlinks' && <AdminFooterLinks />}
          {activeSection === 'carousel' && <AdminCarousel />}
          {activeSection === 'ads' && <AdminAds />}
          {activeSection === 'bookings' && <AdminBookings />}
          {activeSection === 'blog' && <AdminBlog />}
        </main>
      </div>
    </div>
  );
}
