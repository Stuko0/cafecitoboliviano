export type PostStatus = 'publicado' | 'borrador' | 'programado' | 'revisar';

export interface Author {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  location: string;
  email: string;
  social: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    x?: string;
    web?: string;
  };
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  group: GroupId;
  color: string;
}

export type GroupId = 'industria' | 'consumidor' | 'noticias';

export interface Subsection {
  slug: string;
  name: string;
  categories: string[];
}

export interface SectionGroup {
  id: GroupId;
  name: string;
  description: string;
  subsections: Subsection[];
}

export interface Tag {
  id: string;
  slug: string;
  name: string;
}

export type BodyBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'quote'; text: string; cite?: string }
  | { type: 'list'; items: string[] }
  | { type: 'takeaways'; title: string; items: string[] }
  | { type: 'image'; seed: string; caption: string }
  | { type: 'ad' };

export interface Seo {
  title: string;
  description: string;
  keywords: string[];
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  deck: string;
  category: string;
  tags: string[];
  author: string;
  date: string;
  status: PostStatus;
  featured: boolean;
  sponsored: boolean;
  coverSeed: string;
  coverAlt: string;
  readingMinutes: number;
  views: number;
  comments: number;
  body: BodyBlock[];
  seo: Seo;
}

export interface Page {
  id: string;
  slug: string;
  title: string;
  deck: string;
  updated: string;
  status: PostStatus;
  body: BodyBlock[];
  seo: Seo;
}

export interface Job {
  id: string;
  slug: string;
  title: string;
  company: string;
  location: string;
  category: string;
  type: 'Tiempo completo' | 'Medio tiempo' | 'Por contrato' | 'Remoto';
  salary: string;
  posted: string;
  expires: string;
  status: 'Activa' | 'Expirada' | 'Borrador';
  plan: 'Oro' | 'Platino';
  description: string;
  applyEmail: string;
  views: number;
}

export interface CoffeeEvent {
  id: string;
  slug: string;
  title: string;
  date: string;
  endDate?: string;
  location: string;
  type: 'Feria' | 'Taller' | 'Competencia' | 'Cata' | 'Curso' | 'Foro';
  organizer: string;
  status: 'Publicado' | 'Borrador' | 'Finalizado';
  description: string;
  url?: string;
  price: string;
}

export interface Comment {
  id: string;
  postSlug: string;
  author: string;
  email: string;
  date: string;
  status: 'Pendiente' | 'Aprobado' | 'Spam' | 'Papelera';
  content: string;
}

export interface Subscriber {
  id: string;
  email: string;
  name: string;
  source: 'Sitio' | 'Redes' | 'Evento' | 'Importado';
  status: 'Activo' | 'Pendiente' | 'Baja';
  subscribed: string;
  opens: number;
}

export interface Campaign {
  id: string;
  subject: string;
  segment: string;
  sent: string;
  recipients: number;
  opens: number;
  clicks: number;
  status: 'Enviada' | 'Programada' | 'Borrador';
}

export interface MediaItem {
  id: string;
  title: string;
  file: string;
  width: number;
  height: number;
  uploaded: string;
  seed: string;
  usedIn: string;
}

export interface AdSlot {
  id: string;
  name: string;
  size: string;
  placement: string;
  rate: number;
  status: 'Activo' | 'Pausado' | 'Sin inventario';
}

export interface Advertiser {
  id: string;
  name: string;
  plan: string;
  start: string;
  end: string;
  status: 'Activo' | 'Vencido' | 'Pendiente';
  amount: number;
}

export interface CommentSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
  status: 'Nuevo' | 'Respondido';
}

export interface ContactMessage {
  id: string;
  subject: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  date: string;
  status: 'Nuevo' | 'En revisión' | 'Respondido';
}

export interface SiteSettings {
  name: string;
  tagline: string;
  domain: string;
  editorEmail: string;
  sponsorEmail: string;
  jobsEmail: string;
  address: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  x: string;
  whatsapp: string;
  adsenseId: string;
  newsletterProvider: string;
  timezone: string;
  postsPerPage: number;
  commentsEnabled: boolean;
  maintenance: boolean;
}

export interface TrafficPoint {
  date: string;
  views: number;
  visitors: number;
}

export interface AdminState {
  posts: Post[];
  pages: Page[];
  categories: Category[];
  tags: Tag[];
  authors: Author[];
  jobs: Job[];
  events: CoffeeEvent[];
  comments: Comment[];
  subscribers: Subscriber[];
  campaigns: Campaign[];
  media: MediaItem[];
  adSlots: AdSlot[];
  advertisers: Advertiser[];
  contactMessages: ContactMessage[];
  settings: SiteSettings;
}
