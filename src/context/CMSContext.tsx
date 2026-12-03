import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AdBanner,
  BlogPost,
  Booking,
  BookingStatus,
  BroadcastProgram,
  ColorPalette,
  HeroSlide,
  ModuleKey,
  RadioChannel,
  RadioCMSState,
  ScheduleService,
  SiteSettings,
} from '../types';
import { TopHeaderButton, FooterSocialLink } from '../types/customButtons';
import { DEFAULT_CMS_STATE } from '../data/defaultData';
import { generateId } from '../utils/helpers';

const STORAGE_KEY = 'radio_rnc_uberaba_cms_v1';

interface CMSContextValue {
  state: RadioCMSState;
  toggleModule: (key: ModuleKey) => void;
  updateSettings: (settings: Partial<SiteSettings>) => void;
  updatePalette: (palette: ColorPalette) => void;
  setActiveChannelId: (id: string) => void;
  updateChannel: (id: string, patch: Partial<RadioChannel>) => void;
  addChannel: (channel: Omit<RadioChannel, 'id'>) => void;
  deleteChannel: (id: string) => void;
  // Top Header Buttons
  addTopButton: (btn: Omit<TopHeaderButton, 'id' | 'order'>) => void;
  updateTopButton: (id: string, patch: Partial<TopHeaderButton>) => void;
  deleteTopButton: (id: string) => void;
  // Footer Social Links
  addFooterLink: (link: Omit<FooterSocialLink, 'id' | 'order'>) => void;
  updateFooterLink: (id: string, patch: Partial<FooterSocialLink>) => void;
  deleteFooterLink: (id: string) => void;
  // Broadcast Schedule (Grade Musical)
  addProgram: (program: Omit<BroadcastProgram, 'id'>) => void;
  updateProgram: (id: string, patch: Partial<BroadcastProgram>) => void;
  deleteProgram: (id: string) => void;
  // Hero Carousel
  addHeroSlide: (slide: Omit<HeroSlide, 'id' | 'order'>) => void;
  updateHeroSlide: (id: string, patch: Partial<HeroSlide>) => void;
  deleteHeroSlide: (id: string) => void;
  reorderHeroSlide: (id: string, direction: 'up' | 'down') => void;
  // Advertising Banners
  addAdBanner: (ad: Omit<AdBanner, 'id' | 'clicks' | 'views'>) => void;
  updateAdBanner: (id: string, patch: Partial<AdBanner>) => void;
  deleteAdBanner: (id: string) => void;
  trackAdClick: (id: string) => void;
  // Blog
  addBlogPost: (post: Omit<BlogPost, 'id'>) => void;
  updateBlogPost: (id: string, patch: Partial<BlogPost>) => void;
  deleteBlogPost: (id: string) => void;
  // Bookings & Services
  addBooking: (booking: Omit<Booking, 'id' | 'status' | 'createdAt'>) => Booking;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  deleteBooking: (id: string) => void;
  toggleServiceActive: (id: string) => void;
  addService: (service: Omit<ScheduleService, 'id'>) => void;
  deleteService: (id: string) => void;
  // Backup / Reset
  resetToDefaults: () => void;
  importState: (json: string) => boolean;
}

const CMSContext = createContext<CMSContextValue | null>(null);

function loadInitialState(): RadioCMSState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_CMS_STATE;
    const parsed = JSON.parse(saved) as Partial<RadioCMSState>;
    return {
      ...DEFAULT_CMS_STATE,
      ...parsed,
      settings: { ...DEFAULT_CMS_STATE.settings, ...(parsed.settings ?? {}) },
      palette: { ...DEFAULT_CMS_STATE.palette, ...(parsed.palette ?? {}) },
      modules: { ...DEFAULT_CMS_STATE.modules, ...(parsed.modules ?? {}) },
    };
  } catch {
    return DEFAULT_CMS_STATE;
  }
}

export function CMSProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<RadioCMSState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Apply dynamic brand color palette (or clean neutral fallback if palette module is disabled)
  useEffect(() => {
    const root = document.documentElement;
    if (state.modules.palette) {
      root.style.setProperty('--brand-primary', state.palette.primary);
      root.style.setProperty('--brand-primary-dark', state.palette.primaryDark);
      root.style.setProperty('--brand-secondary', state.palette.secondary);
      root.style.setProperty('--brand-surface', state.palette.surface);
      root.style.setProperty('--brand-border', state.palette.border);
    } else {
      root.style.setProperty('--brand-primary', '#0f172a');
      root.style.setProperty('--brand-primary-dark', '#020617');
      root.style.setProperty('--brand-secondary', '#475569');
      root.style.setProperty('--brand-surface', '#f8fafc');
      root.style.setProperty('--brand-border', '#e2e8f0');
    }
    document.title = `${state.settings.name} — ${state.settings.cityState}`;
  }, [state.palette, state.modules.palette, state.settings.name, state.settings.cityState]);

  const toggleModule = useCallback((key: ModuleKey) => {
    setState((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [key]: !prev.modules[key],
      },
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<SiteSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const updatePalette = useCallback((palette: ColorPalette) => {
    setState((prev) => ({ ...prev, palette }));
  }, []);

  const setActiveChannelId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeChannelId: id }));
  }, []);

  const updateChannel = useCallback((id: string, patch: Partial<RadioChannel>) => {
    setState((prev) => ({
      ...prev,
      channels: prev.channels.map((ch) => (ch.id === id ? { ...ch, ...patch } : ch)),
    }));
  }, []);

  const addChannel = useCallback((channel: Omit<RadioChannel, 'id'>) => {
    const newCh: RadioChannel = { ...channel, id: generateId('ch') };
    setState((prev) => ({ ...prev, channels: [...prev.channels, newCh] }));
  }, []);

  const deleteChannel = useCallback((id: string) => {
    setState((prev) => {
      if (prev.channels.length <= 1) return prev;
      const next = prev.channels.filter((ch) => ch.id !== id);
      return {
        ...prev,
        channels: next,
        activeChannelId: prev.activeChannelId === id ? next[0].id : prev.activeChannelId,
      };
    });
  }, []);

  const addTopButton = useCallback((btn: Omit<TopHeaderButton, 'id' | 'order'>) => {
    setState((prev) => {
      const maxOrder = prev.topButtons.reduce((acc, b) => Math.max(acc, b.order), 0);
      const created: TopHeaderButton = { ...btn, id: generateId('tb'), order: maxOrder + 1 };
      return { ...prev, topButtons: [...prev.topButtons, created] };
    });
  }, []);

  const updateTopButton = useCallback((id: string, patch: Partial<TopHeaderButton>) => {
    setState((prev) => ({
      ...prev,
      topButtons: prev.topButtons.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }, []);

  const deleteTopButton = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      topButtons: prev.topButtons.filter((b) => b.id !== id),
    }));
  }, []);

  const addFooterLink = useCallback((link: Omit<FooterSocialLink, 'id' | 'order'>) => {
    setState((prev) => {
      const maxOrder = prev.footerLinks.reduce((acc, l) => Math.max(acc, l.order), 0);
      const created: FooterSocialLink = { ...link, id: generateId('fl'), order: maxOrder + 1 };
      return { ...prev, footerLinks: [...prev.footerLinks, created] };
    });
  }, []);

  const updateFooterLink = useCallback((id: string, patch: Partial<FooterSocialLink>) => {
    setState((prev) => ({
      ...prev,
      footerLinks: prev.footerLinks.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  }, []);

  const deleteFooterLink = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      footerLinks: prev.footerLinks.filter((l) => l.id !== id),
    }));
  }, []);

  const addProgram = useCallback((program: Omit<BroadcastProgram, 'id'>) => {
    const created: BroadcastProgram = { ...program, id: generateId('prog') };
    setState((prev) => ({ ...prev, programs: [...prev.programs, created] }));
  }, []);

  const updateProgram = useCallback((id: string, patch: Partial<BroadcastProgram>) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProgram = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.filter((p) => p.id !== id),
    }));
  }, []);

  const addHeroSlide = useCallback((slide: Omit<HeroSlide, 'id' | 'order'>) => {
    setState((prev) => {
      const maxOrder = prev.heroSlides.reduce((acc, s) => Math.max(acc, s.order), 0);
      const newSlide: HeroSlide = {
        ...slide,
        id: generateId('slide'),
        order: maxOrder + 1,
      };
      return { ...prev, heroSlides: [...prev.heroSlides, newSlide] };
    });
  }, []);

  const updateHeroSlide = useCallback((id: string, patch: Partial<HeroSlide>) => {
    setState((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteHeroSlide = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((s) => s.id !== id),
    }));
  }, []);

  const reorderHeroSlide = useCallback((id: string, direction: 'up' | 'down') => {
    setState((prev) => {
      const sorted = [...prev.heroSlides].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((s) => s.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sorted.length) return prev;

      const swapped = [...sorted];
      const temp = swapped[index];
      swapped[index] = swapped[targetIndex];
      swapped[targetIndex] = temp;

      return {
        ...prev,
        heroSlides: swapped.map((slide, i) => ({ ...slide, order: i + 1 })),
      };
    });
  }, []);

  const addAdBanner = useCallback((ad: Omit<AdBanner, 'id' | 'clicks' | 'views'>) => {
    const newAd: AdBanner = {
      ...ad,
      id: generateId('ad'),
      clicks: 0,
      views: 1,
    };
    setState((prev) => ({ ...prev, ads: [newAd, ...prev.ads] }));
  }, []);

  const updateAdBanner = useCallback((id: string, patch: Partial<AdBanner>) => {
    setState((prev) => ({
      ...prev,
      ads: prev.ads.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }, []);

  const deleteAdBanner = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      ads: prev.ads.filter((a) => a.id !== id),
    }));
  }, []);

  const trackAdClick = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      ads: prev.ads.map((a) => (a.id === id ? { ...a, clicks: a.clicks + 1 } : a)),
    }));
  }, []);

  const addBlogPost = useCallback((post: Omit<BlogPost, 'id'>) => {
    const newPost: BlogPost = { ...post, id: generateId('post') };
    setState((prev) => ({ ...prev, posts: [newPost, ...prev.posts] }));
  }, []);

  const updateBlogPost = useCallback((id: string, patch: Partial<BlogPost>) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteBlogPost = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== id),
    }));
  }, []);

  const addBooking = useCallback(
    (booking: Omit<Booking, 'id' | 'status' | 'createdAt'>): Booking => {
      const now = new Date();
      const createdAt = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
      const created: Booking = {
        ...booking,
        id: generateId('bk'),
        status: 'pendente',
        createdAt,
      };
      setState((prev) => ({ ...prev, bookings: [created, ...prev.bookings] }));
      return created;
    },
    []
  );

  const updateBookingStatus = useCallback((id: string, status: BookingStatus) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    }));
  }, []);

  const deleteBooking = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.id !== id),
    }));
  }, []);

  const toggleServiceActive = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    }));
  }, []);

  const addService = useCallback((service: Omit<ScheduleService, 'id'>) => {
    const created: ScheduleService = { ...service, id: generateId('srv') };
    setState((prev) => ({ ...prev, services: [...prev.services, created] }));
  }, []);

  const deleteService = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setState(DEFAULT_CMS_STATE);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const importState = useCallback((json: string): boolean => {
    try {
      const parsed = JSON.parse(json) as Partial<RadioCMSState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.settings) return false;
      setState({
        ...DEFAULT_CMS_STATE,
        ...parsed,
        settings: { ...DEFAULT_CMS_STATE.settings, ...parsed.settings },
        palette: { ...DEFAULT_CMS_STATE.palette, ...(parsed.palette ?? {}) },
        modules: { ...DEFAULT_CMS_STATE.modules, ...(parsed.modules ?? {}) },
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <CMSContext.Provider
      value={{
        state,
        toggleModule,
        updateSettings,
        updatePalette,
        setActiveChannelId,
        updateChannel,
        addChannel,
        deleteChannel,
        addTopButton,
        updateTopButton,
        deleteTopButton,
        addFooterLink,
        updateFooterLink,
        deleteFooterLink,
        addProgram,
        updateProgram,
        deleteProgram,
        addHeroSlide,
        updateHeroSlide,
        deleteHeroSlide,
        reorderHeroSlide,
        addAdBanner,
        updateAdBanner,
        deleteAdBanner,
        trackAdClick,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        addBooking,
        updateBookingStatus,
        deleteBooking,
        toggleServiceActive,
        addService,
        deleteService,
        resetToDefaults,
        importState,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
}

export function useCMS() {
  const ctx = useContext(CMSContext);
  if (!ctx) throw new Error('useCMS deve ser utilizado dentro de CMSProvider');
  return ctx;
}
