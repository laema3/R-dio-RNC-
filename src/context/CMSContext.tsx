import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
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
import { compressDataUrlIfNeeded, generateId } from '../utils/helpers';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  logFirestoreError,
  OperationType,
} from '../firebase';

const STORAGE_KEY = 'radio_rnc_uberaba_cms_v1';

export interface PublicBookedSlot {
  id: string;
  date: string;
  time: string;
  bookingId: string;
  active: boolean;
}

interface CMSContextValue {
  state: RadioCMSState;
  bookedSlots: PublicBookedSlot[];
  authUser: User | null;
  authReady: boolean;
  isCloudAdmin: boolean;
  cloudConnected: boolean;
  isSyncingCloud: boolean;
  lastSyncedAt: string | null;
  cloudError: string | null;
  signInWithGoogleAdmin: () => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  publishCurrentStateToCloud: () => Promise<boolean>;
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

// ============================================================================
// Blueprint-Synchronized Sanitizers (Guarantee Firestore Rules Compatibility)
// ============================================================================
const clip = (val: unknown, max: number, fallback = ''): string => {
  const s = typeof val === 'string' ? val : fallback;
  return s.slice(0, max);
};

const clipNonEmpty = (val: unknown, max: number, fallback: string): string => {
  const s = typeof val === 'string' && val.trim().length > 0 ? val : fallback;
  return s.slice(0, max);
};

const clipColor = (val: unknown, fallback: string): string => {
  const s = typeof val === 'string' ? val.trim() : '';
  if (s.length >= 4 && s.length <= 20) return s;
  return fallback;
};

const sanitizeId = (val: unknown, fallback: string): string => {
  const raw = typeof val === 'string' ? val.replace(/[^a-zA-Z0-9_-]/g, '') : '';
  return (raw.length > 0 ? raw : fallback).slice(0, 128);
};

function sanitizeSiteConfigPayload(state: RadioCMSState) {
  const s = state.settings;
  const p = state.palette;
  const m = state.modules;
  const validSlots = (state.availableTimeSlots || [])
    .filter((t) => typeof t === 'string' && /^[0-9]{2}:[0-9]{2}$/.test(t))
    .slice(0, 24);

  return {
    settings: {
      name: clipNonEmpty(s.name, 120, 'Rádio RNC Uberaba'),
      slogan: clip(s.slogan, 260),
      logoUrl: clip(s.logoUrl, 340000),
      address: clip(s.address, 200),
      neighborhood: clip(s.neighborhood, 100),
      cityState: clip(s.cityState, 100),
      whatsapp: clip(s.whatsapp, 40),
      phone: clip(s.phone, 40),
      email: clip(s.email, 160),
      website: clip(s.website, 300),
      instagram: clip(s.instagram, 300),
      youtube: clip(s.youtube, 300),
      facebook: clip(s.facebook, 300),
    },
    palette: {
      id: sanitizeId(p.id, 'agro-emerald'),
      name: clipNonEmpty(p.name, 80, 'Personalizada'),
      description: clip(p.description, 200),
      primary: clipColor(p.primary, '#15803d'),
      primaryDark: clipColor(p.primaryDark, '#166534'),
      secondary: clipColor(p.secondary, '#d97706'),
      surface: clipColor(p.surface, '#f0fdf4'),
      border: clipColor(p.border, '#bbf7d0'),
    },
    modules: {
      identity: Boolean(m.identity),
      palette: Boolean(m.palette),
      player: Boolean(m.player),
      schedule: Boolean(m.schedule),
      carousel: Boolean(m.carousel),
      ads: Boolean(m.ads),
      bookings: Boolean(m.bookings),
      blog: Boolean(m.blog),
    },
    activeChannelId: sanitizeId(state.activeChannelId, 'rnc-sertanejo'),
    availableTimeSlots: validSlots,
    updatedAt: serverTimestamp(),
  };
}

function sanitizeChannelPayload(ch: RadioChannel) {
  return {
    name: clipNonEmpty(ch.name, 120, 'Rádio RNC'),
    shortName: clipNonEmpty(ch.shortName, 60, 'RNC'),
    genre: clip(ch.genre, 120),
    currentShow: clip(ch.currentShow, 140),
    currentTrack: clip(ch.currentTrack, 180),
    host: clip(ch.host, 100),
    streamUrl: clip(ch.streamUrl, 600),
    active: Boolean(ch.active),
    updatedAt: serverTimestamp(),
  };
}

function sanitizeTopButtonPayload(btn: TopHeaderButton) {
  const variant = ['green-whatsapp', 'live-badge', 'playstore', 'outline'].includes(btn.variant)
    ? btn.variant
    : 'outline';
  return {
    label: clipNonEmpty(btn.label, 80, 'Botão'),
    url: clipNonEmpty(btn.url, 600, 'https://radiorncuberaba.com.br'),
    variant,
    active: Boolean(btn.active),
    order: Math.max(0, Math.min(1000, Number(btn.order) || 0)),
    updatedAt: serverTimestamp(),
  };
}

function sanitizeFooterLinkPayload(link: FooterSocialLink) {
  const platform = ['instagram', 'facebook', 'youtube', 'whatsapp', 'website'].includes(
    link.platform
  )
    ? link.platform
    : 'website';
  return {
    platform,
    label: clipNonEmpty(link.label, 60, 'Link'),
    url: clipNonEmpty(link.url, 600, 'https://radiorncuberaba.com.br'),
    active: Boolean(link.active),
    order: Math.max(0, Math.min(1000, Number(link.order) || 0)),
    updatedAt: serverTimestamp(),
  };
}

function sanitizeProgramPayload(prog: BroadcastProgram) {
  return {
    timeRange: clipNonEmpty(prog.timeRange, 40, '08:00 — 12:00'),
    title: clipNonEmpty(prog.title, 120, 'Programa RNC'),
    host: clip(prog.host, 100),
    days: clip(prog.days, 80),
    channelId: sanitizeId(prog.channelId, 'rnc-sertanejo'),
    description: clip(prog.description, 500),
    active: true,
    updatedAt: serverTimestamp(),
  };
}

function sanitizeHeroSlidePayload(slide: HeroSlide) {
  const ctaAction = ['play', 'schedule', 'blog', 'ads', 'external'].includes(slide.ctaAction)
    ? slide.ctaAction
    : 'play';
  const payload: Record<string, unknown> = {
    kicker: clip(slide.kicker, 120),
    title: clipNonEmpty(slide.title, 180, 'Rádio RNC Uberaba'),
    subtitle: clip(slide.subtitle, 400),
    ctaLabel: clip(slide.ctaLabel, 60),
    ctaAction,
    imageUrl: clip(slide.imageUrl, 340000),
    active: Boolean(slide.active),
    order: Math.max(0, Math.min(1000, Number(slide.order) || 0)),
    updatedAt: serverTimestamp(),
  };
  if (slide.ctaUrl !== undefined) {
    payload.ctaUrl = clip(slide.ctaUrl, 600);
  }
  return payload;
}

function sanitizeAdBannerPayload(ad: AdBanner) {
  const placement = ['leaderboard', 'midpage', 'partner_card', 'sidebar'].includes(ad.placement)
    ? ad.placement
    : 'partner_card';
  return {
    companyName: clipNonEmpty(ad.companyName, 120, 'Anunciante'),
    segment: clip(ad.segment, 100),
    headline: clipNonEmpty(ad.headline, 180, 'Oferta Especial'),
    description: clip(ad.description, 500),
    placement,
    imageUrl: clip(ad.imageUrl, 340000),
    targetUrl: clip(ad.targetUrl, 600),
    whatsapp: clip(ad.whatsapp, 40),
    startDate: clip(ad.startDate, 20),
    endDate: clip(ad.endDate, 20),
    active: Boolean(ad.active),
    clicks: Math.max(0, Math.min(100000000, Math.floor(Number(ad.clicks) || 0))),
    views: Math.max(0, Math.min(100000000, Math.floor(Number(ad.views) || 0))),
    updatedAt: serverTimestamp(),
  };
}

function sanitizeBlogPostPayload(post: BlogPost) {
  return {
    title: clipNonEmpty(post.title, 200, 'Notícia RNC'),
    category: clipNonEmpty(post.category, 60, 'Geral'),
    author: clipNonEmpty(post.author, 100, 'Redação RNC'),
    date: clip(post.date, 40),
    readTime: clip(post.readTime, 40),
    excerpt: clip(post.excerpt, 500),
    content: clip(post.content, 20000),
    imageUrl: clip(post.imageUrl, 340000),
    featured: Boolean(post.featured),
    published: Boolean(post.published),
    updatedAt: serverTimestamp(),
  };
}

function sanitizeServicePayload(srv: ScheduleService) {
  return {
    name: clipNonEmpty(srv.name, 120, 'Atendimento'),
    duration: clipNonEmpty(srv.duration, 30, '30 min'),
    description: clip(srv.description, 400),
    active: Boolean(srv.active),
    updatedAt: serverTimestamp(),
  };
}

function sanitizeBookingCreatePayload(booking: Booking) {
  return {
    clientName: clipNonEmpty(booking.clientName, 120, 'Visitante').padEnd(2, ' '),
    phone: clipNonEmpty(booking.phone, 40, '(34) 00000-0000'),
    email: clipNonEmpty(booking.email, 160, 'contato@radiorncuberaba.com.br'),
    company: clip(booking.company, 120),
    serviceId: sanitizeId(booking.serviceId, 'srv-comercial'),
    serviceName: clipNonEmpty(booking.serviceName, 120, 'Atendimento'),
    date: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(booking.date) ? booking.date : '2026-12-04',
    time: /^[0-9]{2}:[0-9]{2}$/.test(booking.time) ? booking.time : '09:30',
    notes: clip(booking.notes, 1000),
    status: 'pendente' as BookingStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

function makeSlotId(date: string, time: string): string {
  return `${date}_${time.replace(':', '-')}`;
}

function formatFirestoreTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    const d = val.toDate();
    return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`;
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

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
  const [bookedSlots, setBookedSlots] = useState<PublicBookedSlot[]>([]);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isCloudAdmin, setIsCloudAdmin] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);

  const stateRef = useRef<RadioCMSState>(state);
  const isCloudAdminRef = useRef<boolean>(false);
  const cloudInitializedRef = useRef<boolean>(false);
  const isPublishingRef = useRef<boolean>(false);
  const autoSeededRef = useRef<boolean>(false);

  useEffect(() => {
    stateRef.current = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    isCloudAdminRef.current = isCloudAdmin;
  }, [isCloudAdmin]);

  // Apply dynamic brand color palette and browser favicon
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

    // Update browser favicon dynamically
    let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.type = 'image/x-icon';
      link.rel = 'shortcut icon';
      document.getElementsByTagName('head')[0].appendChild(link);
    }
    if (state.settings.logoUrl) {
      link.href = state.settings.logoUrl;
    } else {
      const primaryColor = state.modules.palette ? state.palette.primary : '#15803d';
      const svgFavicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="10" fill="${primaryColor}"/><path d="M9 19V13M13 22V10M17 18V14M21 21V11M25 17V15" stroke="white" stroke-width="2.2" stroke-linecap="round"/></svg>`;
      link.href = `data:image/svg+xml;utf8,${encodeURIComponent(svgFavicon)}`;
    }
  }, [state.palette, state.modules.palette, state.settings.name, state.settings.cityState, state.settings.logoUrl]);

  // 1. Firebase Auth State & Verified Admin Verification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user || !user.emailVerified) {
        isCloudAdminRef.current = false;
        setIsCloudAdmin(false);
        setAuthReady(true);
        return;
      }

      if ((user.email ?? '').toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
        isCloudAdminRef.current = true;
        setIsCloudAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        const ok = adminDoc.exists();
        isCloudAdminRef.current = ok;
        setIsCloudAdmin(ok);
      } catch (error) {
        logFirestoreError(error, OperationType.GET, `admins/${user.uid}`);
        isCloudAdminRef.current = false;
        setIsCloudAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // Resilient per-collection sync to Cloud Firestore (compressing oversized base64 images cleanly)
  const writeFullStateToFirestore = useCallback(
    async (targetState: RadioCMSState): Promise<boolean> => {
      if (!isCloudAdminRef.current) return false;
      isPublishingRef.current = true;
      setIsSyncingCloud(true);
      setCloudError(null);

      let currentStep = 'siteConfig/main';
      try {
        // 1. Compress logo & images so no pre-existing localStorage image breaks Firestore rules
        const compressedLogo = await compressDataUrlIfNeeded(targetState.settings.logoUrl, 240000);
        const compressedSlides = await Promise.all(
          targetState.heroSlides.map(async (s) => ({
            ...s,
            imageUrl: await compressDataUrlIfNeeded(s.imageUrl, 240000),
          }))
        );
        const compressedAds = await Promise.all(
          targetState.ads.map(async (a) => ({
            ...a,
            imageUrl: await compressDataUrlIfNeeded(a.imageUrl, 240000),
          }))
        );
        const compressedPosts = await Promise.all(
          targetState.posts.map(async (p) => ({
            ...p,
            imageUrl: await compressDataUrlIfNeeded(p.imageUrl, 240000),
          }))
        );

        const preparedState: RadioCMSState = {
          ...targetState,
          settings: { ...targetState.settings, logoUrl: compressedLogo },
          heroSlides: compressedSlides,
          ads: compressedAds,
          posts: compressedPosts,
        };

        // 2. Write siteConfig/main first (identity, logo, colors, modules)
        currentStep = 'siteConfig/main';
        await setDoc(doc(db, 'siteConfig', 'main'), sanitizeSiteConfigPayload(preparedState));

        // 3. Sync each collection independently (parallel upserts + remove orphaned docs)
        const syncCollection = async <T extends { id: string }>(
          colName: string,
          items: T[],
          toPayload: (item: T) => Record<string, unknown>
        ) => {
          currentStep = colName;
          const existingSnap = await getDocs(collection(db, colName));
          const keepIds = new Set<string>();

          await Promise.all(
            items.map((item) => {
              const safeId = sanitizeId(item.id, generateId(colName.slice(0, 3)));
              keepIds.add(safeId);
              return setDoc(doc(db, colName, safeId), toPayload(item));
            })
          );

          const toDelete = existingSnap.docs.filter((d) => !keepIds.has(d.id));
          if (toDelete.length > 0) {
            await Promise.all(toDelete.map((d) => deleteDoc(doc(db, colName, d.id))));
          }
        };

        await syncCollection('channels', preparedState.channels, sanitizeChannelPayload);
        await syncCollection('topButtons', preparedState.topButtons, sanitizeTopButtonPayload);
        await syncCollection('footerLinks', preparedState.footerLinks, sanitizeFooterLinkPayload);
        await syncCollection('programs', preparedState.programs, sanitizeProgramPayload);
        await syncCollection('heroSlides', preparedState.heroSlides, sanitizeHeroSlidePayload);
        await syncCollection('ads', preparedState.ads, sanitizeAdBannerPayload);
        await syncCollection('posts', preparedState.posts, sanitizeBlogPostPayload);
        await syncCollection('services', preparedState.services, sanitizeServicePayload);

        // 4. Confirm the document is genuinely persisted on the Firestore server
        currentStep = 'verificação no servidor';
        const verified = await getDocFromServer(doc(db, 'siteConfig', 'main'));
        if (!verified.exists()) {
          throw new Error('O servidor não confirmou a gravação de siteConfig/main.');
        }

        cloudInitializedRef.current = true;
        setCloudConnected(true);
        setState(preparedState);
        setLastSyncedAt(formatTimeNow());
        setCloudError(null);
        return true;
      } catch (error) {
        const info = logFirestoreError(error, OperationType.WRITE, currentStep);
        setCloudError(`Erro ao salvar (${currentStep}): ${info.error}`);
        return false;
      } finally {
        isPublishingRef.current = false;
        setIsSyncingCloud(false);
      }
    },
    []
  );

  // Auto-seed Firestore once if verified admin signs in and siteConfig/main doesn't exist yet
  useEffect(() => {
    if (!authReady || !isCloudAdmin || autoSeededRef.current) return;
    autoSeededRef.current = true;

    (async () => {
      try {
        const snap = await getDocFromServer(doc(db, 'siteConfig', 'main'));
        if (!snap.exists()) {
          await writeFullStateToFirestore(stateRef.current);
        }
      } catch (error) {
        logFirestoreError(error, OperationType.GET, 'siteConfig/main');
      }
    })();
  }, [authReady, isCloudAdmin, writeFullStateToFirestore]);

  // 2. Real-time Firestore Subscriptions (Public + Admin)
  useEffect(() => {
    if (!authReady) return;

    const unsubscribers: (() => void)[] = [];

    // siteConfig/main
    unsubscribers.push(
      onSnapshot(
        doc(db, 'siteConfig', 'main'),
        (snap) => {
          if (isPublishingRef.current) return;
          if (snap.exists()) {
            cloudInitializedRef.current = true;
            setCloudConnected(true);
            const data = snap.data();
            setState((prev) => ({
              ...prev,
              settings: { ...DEFAULT_CMS_STATE.settings, ...(data.settings ?? {}) },
              palette: { ...DEFAULT_CMS_STATE.palette, ...(data.palette ?? {}) },
              modules: { ...DEFAULT_CMS_STATE.modules, ...(data.modules ?? {}) },
              activeChannelId:
                typeof data.activeChannelId === 'string'
                  ? data.activeChannelId
                  : prev.activeChannelId,
              availableTimeSlots: Array.isArray(data.availableTimeSlots)
                ? data.availableTimeSlots
                : prev.availableTimeSlots,
            }));
          } else {
            cloudInitializedRef.current = false;
            setCloudConnected(false);
          }
        },
        (error) => {
          logFirestoreError(error, OperationType.GET, 'siteConfig/main');
        }
      )
    );

    // Helper for public/admin query-aware collection listeners
    const subscribeCollection = <T extends { id: string }>(
      colName: string,
      apply: (items: T[]) => void,
      publicFilterField?: 'active' | 'published'
    ) => {
      const colRef = collection(db, colName);
      const q =
        !isCloudAdmin && publicFilterField
          ? query(colRef, where(publicFilterField, '==', true))
          : colRef;

      unsubscribers.push(
        onSnapshot(
          q,
          (snapshot) => {
            if (isPublishingRef.current) return;
            if (!cloudInitializedRef.current && snapshot.empty) return;
            const items = snapshot.docs.map(
              (d) => ({ ...(d.data() as Record<string, unknown>), id: d.id } as T)
            );
            apply(items);
          },
          (error) => {
            logFirestoreError(error, OperationType.LIST, colName);
          }
        )
      );
    };

    subscribeCollection<RadioChannel>(
      'channels',
      (items) => {
        if (items.length > 0 || cloudInitializedRef.current) {
          setState((prev) => ({
            ...prev,
            channels: items.length > 0 ? items : prev.channels,
          }));
        }
      },
      'active'
    );

    subscribeCollection<TopHeaderButton>(
      'topButtons',
      (items) => {
        items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setState((prev) => ({ ...prev, topButtons: items }));
      },
      'active'
    );

    subscribeCollection<FooterSocialLink>(
      'footerLinks',
      (items) => {
        items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setState((prev) => ({ ...prev, footerLinks: items }));
      },
      'active'
    );

    subscribeCollection<BroadcastProgram>(
      'programs',
      (items) => {
        items.sort((a, b) => (a.timeRange || '').localeCompare(b.timeRange || ''));
        setState((prev) => ({ ...prev, programs: items }));
      },
      'active'
    );

    subscribeCollection<HeroSlide>(
      'heroSlides',
      (items) => {
        items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setState((prev) => ({ ...prev, heroSlides: items }));
      },
      'active'
    );

    subscribeCollection<AdBanner>(
      'ads',
      (items) => {
        setState((prev) => ({ ...prev, ads: items }));
      },
      'active'
    );

    subscribeCollection<BlogPost>(
      'posts',
      (items) => {
        setState((prev) => ({ ...prev, posts: items }));
      },
      'published'
    );

    subscribeCollection<ScheduleService>(
      'services',
      (items) => {
        if (items.length > 0 || cloudInitializedRef.current) {
          setState((prev) => ({ ...prev, services: items }));
        }
      },
      'active'
    );

    // Public PII-free booked slots
    const slotsQuery = isCloudAdmin
      ? collection(db, 'bookedSlots')
      : query(collection(db, 'bookedSlots'), where('active', '==', true));

    unsubscribers.push(
      onSnapshot(
        slotsQuery,
        (snapshot) => {
          const slots: PublicBookedSlot[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              date: String(data.date ?? ''),
              time: String(data.time ?? ''),
              bookingId: String(data.bookingId ?? ''),
              active: Boolean(data.active),
            };
          });
          setBookedSlots(slots);
        },
        (error) => {
          logFirestoreError(error, OperationType.LIST, 'bookedSlots');
        }
      )
    );

    // Private PII bookings: ONLY subscribe when verified admin
    if (isCloudAdmin) {
      unsubscribers.push(
        onSnapshot(
          collection(db, 'bookings'),
          (snapshot) => {
            const items: Booking[] = snapshot.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                clientName: String(data.clientName ?? ''),
                phone: String(data.phone ?? ''),
                email: String(data.email ?? ''),
                company: String(data.company ?? ''),
                serviceId: String(data.serviceId ?? ''),
                serviceName: String(data.serviceName ?? ''),
                date: String(data.date ?? ''),
                time: String(data.time ?? ''),
                notes: String(data.notes ?? ''),
                status: (data.status as BookingStatus) ?? 'pendente',
                createdAt: formatFirestoreTimestamp(data.createdAt),
              };
            });
            items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            setState((prev) => ({ ...prev, bookings: items }));
          },
          (error) => {
            logFirestoreError(error, OperationType.LIST, 'bookings');
          }
        )
      );
    }

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [authReady, isCloudAdmin]);

  // ============================================================================
  // Cloud Write Helpers (Optimistic Local + Real-time Cloud Persistence)
  // ============================================================================
  const persistSiteConfig = useCallback((nextState: RadioCMSState) => {
    if (!isCloudAdminRef.current) return;
    setIsSyncingCloud(true);
    void (async () => {
      try {
        const compressedLogo = await compressDataUrlIfNeeded(nextState.settings.logoUrl, 240000);
        const safeState: RadioCMSState =
          compressedLogo === nextState.settings.logoUrl
            ? nextState
            : { ...nextState, settings: { ...nextState.settings, logoUrl: compressedLogo } };
        await setDoc(doc(db, 'siteConfig', 'main'), sanitizeSiteConfigPayload(safeState));
        cloudInitializedRef.current = true;
        setCloudConnected(true);
        setLastSyncedAt(formatTimeNow());
        setCloudError(null);
      } catch (error) {
        const info = logFirestoreError(error, OperationType.WRITE, 'siteConfig/main');
        setCloudError(`Erro ao salvar configurações: ${info.error}`);
      } finally {
        setIsSyncingCloud(false);
      }
    })();
  }, []);

  const persistDoc = useCallback((colName: string, id: string, payload: Record<string, unknown>) => {
    if (!isCloudAdminRef.current) return;
    const safeId = sanitizeId(id, generateId(colName.slice(0, 3)));
    setIsSyncingCloud(true);
    void (async () => {
      try {
        const nextPayload = { ...payload };
        if (typeof nextPayload.imageUrl === 'string' && nextPayload.imageUrl.length > 260000) {
          nextPayload.imageUrl = await compressDataUrlIfNeeded(nextPayload.imageUrl, 240000);
        }
        await setDoc(doc(db, colName, safeId), nextPayload);
        setCloudConnected(true);
        setLastSyncedAt(formatTimeNow());
        setCloudError(null);
      } catch (error) {
        const info = logFirestoreError(error, OperationType.WRITE, `${colName}/${safeId}`);
        setCloudError(`Erro ao salvar em ${colName}: ${info.error}`);
      } finally {
        setIsSyncingCloud(false);
      }
    })();
  }, []);

  const removeDoc = useCallback((colName: string, id: string) => {
    if (!isCloudAdminRef.current) return;
    const safeId = sanitizeId(id, id);
    setIsSyncingCloud(true);
    deleteDoc(doc(db, colName, safeId))
      .then(() => {
        setLastSyncedAt(formatTimeNow());
        setCloudError(null);
      })
      .catch((error) => {
        const info = logFirestoreError(error, OperationType.DELETE, `${colName}/${safeId}`);
        setCloudError(`Erro ao excluir item: ${info.error}`);
      })
      .finally(() => setIsSyncingCloud(false));
  }, []);

  // ============================================================================
  // Auth Actions
  // ============================================================================
  const signInWithGoogleAdmin = useCallback(async (): Promise<boolean> => {
    setCloudError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      if (!user.emailVerified) {
        setCloudError('Sua conta Google precisa ter e-mail verificado.');
        return false;
      }

      let isAllowed =
        (user.email ?? '').toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
      if (!isAllowed) {
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        isAllowed = adminDoc.exists();
      }

      if (!isAllowed) {
        setCloudError(
          `A conta ${user.email} não tem permissão de administrador. Entre com ${BOOTSTRAPPED_ADMIN_EMAIL}.`
        );
        return false;
      }

      isCloudAdminRef.current = true;
      setIsCloudAdmin(true);

      // Immediately publish local edits if the cloud database is currently empty
      try {
        const serverSnap = await getDocFromServer(doc(db, 'siteConfig', 'main'));
        if (!serverSnap.exists()) {
          autoSeededRef.current = true;
          await writeFullStateToFirestore(stateRef.current);
        }
      } catch (seedErr) {
        logFirestoreError(seedErr, OperationType.GET, 'siteConfig/main');
      }
      return true;
    } catch (error) {
      console.error('Google Sign-In error:', error);
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : '';
      const host = typeof window !== 'undefined' ? window.location.hostname : '';

      if (code === 'auth/unauthorized-domain') {
        setCloudError(
          `Domínio "${host}" ainda não está autorizado no Firebase Authentication. Adicione-o em Firebase Console → Authentication → Settings → Authorized domains (ou faça a primeira publicação aqui pelo ambiente de desenvolvimento).`
        );
      } else if (code === 'auth/popup-blocked') {
        setCloudError(
          'O navegador bloqueou a janela de login do Google (popup). Libere popups para este site na barra de endereços e tente novamente.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setCloudError('A janela de login do Google foi fechada antes de concluir. Tente novamente.');
      } else {
        const msg = error instanceof Error ? error.message : String(error);
        setCloudError(`Erro no login Google (${code || 'desconhecido'}): ${msg}`);
      }
      return false;
    }
  }, [writeFullStateToFirestore]);

  const signOutAdmin = useCallback(async () => {
    try {
      await signOut(auth);
      isCloudAdminRef.current = false;
      setIsCloudAdmin(false);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  }, []);

  const publishCurrentStateToCloud = useCallback(async () => {
    return writeFullStateToFirestore(stateRef.current);
  }, [writeFullStateToFirestore]);

  // ============================================================================
  // CMS Mutations
  // ============================================================================
  const toggleModule = useCallback(
    (key: ModuleKey) => {
      setState((prev) => {
        const next: RadioCMSState = {
          ...prev,
          modules: { ...prev.modules, [key]: !prev.modules[key] },
        };
        persistSiteConfig(next);
        return next;
      });
    },
    [persistSiteConfig]
  );

  const updateSettings = useCallback(
    (patch: Partial<SiteSettings>) => {
      setState((prev) => {
        const next: RadioCMSState = {
          ...prev,
          settings: { ...prev.settings, ...patch },
        };
        persistSiteConfig(next);
        return next;
      });
    },
    [persistSiteConfig]
  );

  const updatePalette = useCallback(
    (palette: ColorPalette) => {
      setState((prev) => {
        const next: RadioCMSState = { ...prev, palette };
        persistSiteConfig(next);
        return next;
      });
    },
    [persistSiteConfig]
  );

  const setActiveChannelId = useCallback(
    (id: string) => {
      setState((prev) => {
        const next: RadioCMSState = { ...prev, activeChannelId: id };
        persistSiteConfig(next);
        return next;
      });
    },
    [persistSiteConfig]
  );

  const updateChannel = useCallback(
    (id: string, patch: Partial<RadioChannel>) => {
      setState((prev) => {
        let updatedItem: RadioChannel | null = null;
        const channels = prev.channels.map((ch) => {
          if (ch.id === id) {
            updatedItem = { ...ch, ...patch };
            return updatedItem;
          }
          return ch;
        });
        if (updatedItem) {
          persistDoc('channels', id, sanitizeChannelPayload(updatedItem));
        }
        return { ...prev, channels };
      });
    },
    [persistDoc]
  );

  const addChannel = useCallback(
    (channel: Omit<RadioChannel, 'id'>) => {
      const newCh: RadioChannel = { ...channel, id: generateId('ch') };
      setState((prev) => ({ ...prev, channels: [...prev.channels, newCh] }));
      persistDoc('channels', newCh.id, sanitizeChannelPayload(newCh));
    },
    [persistDoc]
  );

  const deleteChannel = useCallback(
    (id: string) => {
      setState((prev) => {
        if (prev.channels.length <= 1) return prev;
        const nextChannels = prev.channels.filter((ch) => ch.id !== id);
        const nextActiveId =
          prev.activeChannelId === id ? nextChannels[0].id : prev.activeChannelId;
        const nextState: RadioCMSState = {
          ...prev,
          channels: nextChannels,
          activeChannelId: nextActiveId,
        };
        removeDoc('channels', id);
        if (nextActiveId !== prev.activeChannelId) {
          persistSiteConfig(nextState);
        }
        return nextState;
      });
    },
    [removeDoc, persistSiteConfig]
  );

  const addTopButton = useCallback(
    (btn: Omit<TopHeaderButton, 'id' | 'order'>) => {
      setState((prev) => {
        const maxOrder = prev.topButtons.reduce((acc, b) => Math.max(acc, b.order), 0);
        const created: TopHeaderButton = { ...btn, id: generateId('tb'), order: maxOrder + 1 };
        persistDoc('topButtons', created.id, sanitizeTopButtonPayload(created));
        return { ...prev, topButtons: [...prev.topButtons, created] };
      });
    },
    [persistDoc]
  );

  const updateTopButton = useCallback(
    (id: string, patch: Partial<TopHeaderButton>) => {
      setState((prev) => {
        let updated: TopHeaderButton | null = null;
        const topButtons = prev.topButtons.map((b) => {
          if (b.id === id) {
            updated = { ...b, ...patch };
            return updated;
          }
          return b;
        });
        if (updated) {
          persistDoc('topButtons', id, sanitizeTopButtonPayload(updated));
        }
        return { ...prev, topButtons };
      });
    },
    [persistDoc]
  );

  const deleteTopButton = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        topButtons: prev.topButtons.filter((b) => b.id !== id),
      }));
      removeDoc('topButtons', id);
    },
    [removeDoc]
  );

  const addFooterLink = useCallback(
    (link: Omit<FooterSocialLink, 'id' | 'order'>) => {
      setState((prev) => {
        const maxOrder = prev.footerLinks.reduce((acc, l) => Math.max(acc, l.order), 0);
        const created: FooterSocialLink = { ...link, id: generateId('fl'), order: maxOrder + 1 };
        persistDoc('footerLinks', created.id, sanitizeFooterLinkPayload(created));
        return { ...prev, footerLinks: [...prev.footerLinks, created] };
      });
    },
    [persistDoc]
  );

  const updateFooterLink = useCallback(
    (id: string, patch: Partial<FooterSocialLink>) => {
      setState((prev) => {
        let updated: FooterSocialLink | null = null;
        const footerLinks = prev.footerLinks.map((l) => {
          if (l.id === id) {
            updated = { ...l, ...patch };
            return updated;
          }
          return l;
        });
        if (updated) {
          persistDoc('footerLinks', id, sanitizeFooterLinkPayload(updated));
        }
        return { ...prev, footerLinks };
      });
    },
    [persistDoc]
  );

  const deleteFooterLink = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        footerLinks: prev.footerLinks.filter((l) => l.id !== id),
      }));
      removeDoc('footerLinks', id);
    },
    [removeDoc]
  );

  const addProgram = useCallback(
    (program: Omit<BroadcastProgram, 'id'>) => {
      const created: BroadcastProgram = { ...program, id: generateId('prog') };
      setState((prev) => ({ ...prev, programs: [...prev.programs, created] }));
      persistDoc('programs', created.id, sanitizeProgramPayload(created));
    },
    [persistDoc]
  );

  const updateProgram = useCallback(
    (id: string, patch: Partial<BroadcastProgram>) => {
      setState((prev) => {
        let updated: BroadcastProgram | null = null;
        const programs = prev.programs.map((p) => {
          if (p.id === id) {
            updated = { ...p, ...patch };
            return updated;
          }
          return p;
        });
        if (updated) {
          persistDoc('programs', id, sanitizeProgramPayload(updated));
        }
        return { ...prev, programs };
      });
    },
    [persistDoc]
  );

  const deleteProgram = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        programs: prev.programs.filter((p) => p.id !== id),
      }));
      removeDoc('programs', id);
    },
    [removeDoc]
  );

  const addHeroSlide = useCallback(
    (slide: Omit<HeroSlide, 'id' | 'order'>) => {
      setState((prev) => {
        const maxOrder = prev.heroSlides.reduce((acc, s) => Math.max(acc, s.order), 0);
        const newSlide: HeroSlide = {
          ...slide,
          id: generateId('slide'),
          order: maxOrder + 1,
        };
        persistDoc('heroSlides', newSlide.id, sanitizeHeroSlidePayload(newSlide));
        return { ...prev, heroSlides: [...prev.heroSlides, newSlide] };
      });
    },
    [persistDoc]
  );

  const updateHeroSlide = useCallback(
    (id: string, patch: Partial<HeroSlide>) => {
      setState((prev) => {
        let updated: HeroSlide | null = null;
        const heroSlides = prev.heroSlides.map((s) => {
          if (s.id === id) {
            updated = { ...s, ...patch };
            return updated;
          }
          return s;
        });
        if (updated) {
          persistDoc('heroSlides', id, sanitizeHeroSlidePayload(updated));
        }
        return { ...prev, heroSlides };
      });
    },
    [persistDoc]
  );

  const deleteHeroSlide = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        heroSlides: prev.heroSlides.filter((s) => s.id !== id),
      }));
      removeDoc('heroSlides', id);
    },
    [removeDoc]
  );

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

      const reindexed = swapped.map((slide, i) => ({ ...slide, order: i + 1 }));
      if (isCloudAdminRef.current) {
        void Promise.all(
          reindexed.map((sl) =>
            setDoc(doc(db, 'heroSlides', sanitizeId(sl.id, sl.id)), sanitizeHeroSlidePayload(sl))
          )
        ).catch((error) => {
          logFirestoreError(error, OperationType.WRITE, 'heroSlides');
        });
      }
      return { ...prev, heroSlides: reindexed };
    });
  }, []);

  const addAdBanner = useCallback(
    (ad: Omit<AdBanner, 'id' | 'clicks' | 'views'>) => {
      const newAd: AdBanner = {
        ...ad,
        id: generateId('ad'),
        clicks: 0,
        views: 1,
      };
      setState((prev) => ({ ...prev, ads: [newAd, ...prev.ads] }));
      persistDoc('ads', newAd.id, sanitizeAdBannerPayload(newAd));
    },
    [persistDoc]
  );

  const updateAdBanner = useCallback(
    (id: string, patch: Partial<AdBanner>) => {
      setState((prev) => {
        let updated: AdBanner | null = null;
        const ads = prev.ads.map((a) => {
          if (a.id === id) {
            updated = { ...a, ...patch };
            return updated;
          }
          return a;
        });
        if (updated) {
          persistDoc('ads', id, sanitizeAdBannerPayload(updated));
        }
        return { ...prev, ads };
      });
    },
    [persistDoc]
  );

  const deleteAdBanner = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        ads: prev.ads.filter((a) => a.id !== id),
      }));
      removeDoc('ads', id);
    },
    [removeDoc]
  );

  const trackAdClick = useCallback(
    (id: string) => {
      setState((prev) => {
        let updated: AdBanner | null = null;
        const ads = prev.ads.map((a) => {
          if (a.id === id) {
            updated = { ...a, clicks: a.clicks + 1 };
            return updated;
          }
          return a;
        });
        if (updated && isCloudAdminRef.current) {
          persistDoc('ads', id, sanitizeAdBannerPayload(updated));
        }
        return { ...prev, ads };
      });
    },
    [persistDoc]
  );

  const addBlogPost = useCallback(
    (post: Omit<BlogPost, 'id'>) => {
      const newPost: BlogPost = { ...post, id: generateId('post') };
      setState((prev) => ({ ...prev, posts: [newPost, ...prev.posts] }));
      persistDoc('posts', newPost.id, sanitizeBlogPostPayload(newPost));
    },
    [persistDoc]
  );

  const updateBlogPost = useCallback(
    (id: string, patch: Partial<BlogPost>) => {
      setState((prev) => {
        let updated: BlogPost | null = null;
        const posts = prev.posts.map((p) => {
          if (p.id === id) {
            updated = { ...p, ...patch };
            return updated;
          }
          return p;
        });
        if (updated) {
          persistDoc('posts', id, sanitizeBlogPostPayload(updated));
        }
        return { ...prev, posts };
      });
    },
    [persistDoc]
  );

  const deleteBlogPost = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.filter((p) => p.id !== id),
      }));
      removeDoc('posts', id);
    },
    [removeDoc]
  );

  // Public + Admin atomic booking creation (bookings + PII-free bookedSlots)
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
      const slotId = makeSlotId(created.date, created.time);

      setState((prev) => ({ ...prev, bookings: [created, ...prev.bookings] }));
      setBookedSlots((prev) => [
        ...prev,
        { id: slotId, date: created.date, time: created.time, bookingId: created.id, active: true },
      ]);

      // Atomic batch write to Firestore (bookings + PII-free bookedSlots)
      const batch = writeBatch(db);
      batch.set(doc(db, 'bookings', created.id), sanitizeBookingCreatePayload(created));
      batch.set(doc(db, 'bookedSlots', slotId), {
        date: created.date,
        time: created.time,
        bookingId: created.id,
        active: true,
        createdAt: serverTimestamp(),
      });
      batch.commit().catch((error) => {
        logFirestoreError(error, OperationType.CREATE, `bookings/${created.id}`);
      });

      return created;
    },
    []
  );

  const updateBookingStatus = useCallback((id: string, status: BookingStatus) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === id);
      if (target && isCloudAdminRef.current) {
        updateDoc(doc(db, 'bookings', sanitizeId(id, id)), {
          status,
          updatedAt: serverTimestamp(),
        }).catch((error) => {
          logFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
        });

        const slotId = makeSlotId(target.date, target.time);
        updateDoc(doc(db, 'bookedSlots', slotId), {
          active: status !== 'cancelado',
        }).catch(() => {
          // Ignore if legacy local booking had no bookedSlot doc
        });
      }
      return {
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
      };
    });
  }, []);

  const deleteBooking = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.bookings.find((b) => b.id === id);
        if (target && isCloudAdminRef.current) {
          removeDoc('bookings', id);
          removeDoc('bookedSlots', makeSlotId(target.date, target.time));
        }
        return {
          ...prev,
          bookings: prev.bookings.filter((b) => b.id !== id),
        };
      });
    },
    [removeDoc]
  );

  const toggleServiceActive = useCallback(
    (id: string) => {
      setState((prev) => {
        let updated: ScheduleService | null = null;
        const services = prev.services.map((s) => {
          if (s.id === id) {
            updated = { ...s, active: !s.active };
            return updated;
          }
          return s;
        });
        if (updated) {
          persistDoc('services', id, sanitizeServicePayload(updated));
        }
        return { ...prev, services };
      });
    },
    [persistDoc]
  );

  const addService = useCallback(
    (service: Omit<ScheduleService, 'id'>) => {
      const created: ScheduleService = { ...service, id: generateId('srv') };
      setState((prev) => ({ ...prev, services: [...prev.services, created] }));
      persistDoc('services', created.id, sanitizeServicePayload(created));
    },
    [persistDoc]
  );

  const deleteService = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      }));
      removeDoc('services', id);
    },
    [removeDoc]
  );

  const resetToDefaults = useCallback(() => {
    setState(DEFAULT_CMS_STATE);
    localStorage.removeItem(STORAGE_KEY);
    if (isCloudAdminRef.current) {
      void writeFullStateToFirestore(DEFAULT_CMS_STATE);
    }
  }, [writeFullStateToFirestore]);

  const importState = useCallback(
    (json: string): boolean => {
      try {
        const parsed = JSON.parse(json) as Partial<RadioCMSState>;
        if (!parsed || typeof parsed !== 'object' || !parsed.settings) return false;
        const merged: RadioCMSState = {
          ...DEFAULT_CMS_STATE,
          ...parsed,
          settings: { ...DEFAULT_CMS_STATE.settings, ...parsed.settings },
          palette: { ...DEFAULT_CMS_STATE.palette, ...(parsed.palette ?? {}) },
          modules: { ...DEFAULT_CMS_STATE.modules, ...(parsed.modules ?? {}) },
        };
        setState(merged);
        if (isCloudAdminRef.current) {
          void writeFullStateToFirestore(merged);
        }
        return true;
      } catch {
        return false;
      }
    },
    [writeFullStateToFirestore]
  );

  return (
    <CMSContext.Provider
      value={{
        state,
        bookedSlots,
        authUser,
        authReady,
        isCloudAdmin,
        cloudConnected,
        isSyncingCloud,
        lastSyncedAt,
        cloudError,
        signInWithGoogleAdmin,
        signOutAdmin,
        publishCurrentStateToCloud,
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
