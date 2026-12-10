export type Feature = { title: string; text: string };
export type FaqItem = { q: string; a: string };

export type SiteSettings = {
  brand: string;
  tagline: string;
  phone: string;
  phoneDisplay: string;
  vk: string;
  max: string;
  telegram: string;
  whatsapp: string;
  city: string;
  workHours: string;
  email: string;
  logo: string;
  logoMark: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroBullets: string[];
  aboutTitle: string;
  aboutText: string;
  featuresTitle: string;
  features: Feature[];
  stepsTitle: string;
  steps: Feature[];
  servicesTitle: string;
  servicesSubtitle: string;
  priceNote: string;
  galleryTitle: string;
  gallerySubtitle: string;
  reviewsTitle: string;
  faqTitle: string;
  faq: FaqItem[];
  contactTitle: string;
  contactSubtitle: string;
  footerText: string;
  legal: string;
};

export type Service = {
  id: number;
  title: string;
  description: string;
  price: string;
  unit: string;
  image: string;
  badge: string;
  sortOrder: number;
  active: boolean;
};

export type Photo = {
  id: number;
  image: string;
  beforeImage: string;
  caption: string;
  category: string;
  sortOrder: number;
  active: boolean;
};

export type Review = {
  id: number;
  author: string;
  text: string;
  rating: number;
  date: string;
  sortOrder: number;
  active: boolean;
};

export type Lead = {
  id: number;
  name: string;
  phone: string;
  service: string;
  comment: string;
  status: string;
  createdAt: string;
};

export type SiteData = {
  settings: SiteSettings;
  services: Service[];
  photos: Photo[];
  reviews: Review[];
};

export type AdminData = SiteData & { leads: Lead[] };
