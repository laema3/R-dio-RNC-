export interface TopHeaderButton {
  id: string;
  label: string;
  url: string;
  variant: 'green-whatsapp' | 'live-badge' | 'playstore' | 'outline';
  active: boolean;
  order: number;
}

export interface FooterSocialLink {
  id: string;
  platform: 'instagram' | 'facebook' | 'youtube' | 'whatsapp' | 'website';
  label: string;
  url: string;
  active: boolean;
  order: number;
}
