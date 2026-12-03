import { TopHeaderButton, FooterSocialLink } from './types/customButtons';

export interface SiteSettings {
  name: string;
  slogan: string;
  logoUrl: string;
  address: string;
  neighborhood: string;
  cityState: string;
  whatsapp: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  youtube: string;
  facebook: string;
}

export interface ColorPalette {
  id: string;
  name: string;
  description: string;
  primary: string;
  primaryDark: string;
  secondary: string;
  surface: string;
  border: string;
}

export interface RadioChannel {
  id: string;
  name: string;
  shortName: string;
  genre: string;
  currentShow: string;
  currentTrack: string;
  host: string;
  streamUrl: string;
  active: boolean;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaAction: 'play' | 'schedule' | 'blog' | 'ads' | 'external';
  ctaUrl?: string;
  imageUrl: string;
  active: boolean;
  order: number;
}

export type AdPlacement = 'leaderboard' | 'midpage' | 'partner_card' | 'sidebar';

export interface AdBanner {
  id: string;
  companyName: string;
  segment: string;
  headline: string;
  description: string;
  placement: AdPlacement;
  imageUrl: string;
  targetUrl: string;
  whatsapp: string;
  startDate: string;
  endDate: string;
  active: boolean;
  clicks: number;
  views: number;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  featured: boolean;
  published: boolean;
}

export interface ScheduleService {
  id: string;
  name: string;
  duration: string;
  description: string;
  active: boolean;
}

export type BookingStatus = 'pendente' | 'confirmado' | 'concluido' | 'cancelado';

export interface Booking {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  company: string;
  serviceId: string;
  serviceName: string;
  date: string;
  time: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
}

export interface BroadcastProgram {
  id: string;
  timeRange: string;
  title: string;
  host: string;
  days: string;
  channelId: string;
  description: string;
}

export type ModuleKey =
  | 'identity'
  | 'palette'
  | 'player'
  | 'schedule'
  | 'carousel'
  | 'ads'
  | 'bookings'
  | 'blog';

export type SiteModules = Record<ModuleKey, boolean>;

export interface RadioCMSState {
  settings: SiteSettings;
  palette: ColorPalette;
  modules: SiteModules;
  topButtons: TopHeaderButton[];
  footerLinks: FooterSocialLink[];
  channels: RadioChannel[];
  activeChannelId: string;
  heroSlides: HeroSlide[];
  ads: AdBanner[];
  posts: BlogPost[];
  services: ScheduleService[];
  bookings: Booking[];
  programs: BroadcastProgram[];
  availableTimeSlots: string[];
}
