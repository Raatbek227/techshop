export type Lang = 'ru' | 'ky' | 'en';

export interface Settings {
  shop_name: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  telegram: string;
  email: string;
  logo?: string;
  hero_image?: string;
  hero_title_ru: string;
  hero_title_ky?: string;
  hero_title_en?: string;
  hero_text_ru: string;
  hero_text_ky?: string;
  hero_text_en?: string;
  about_ru: string;
  about_ky?: string;
  about_en?: string;
}

export interface Category {
  id: string;
  slug: string;
  name_ru: string;
  name_ky: string | null;
  name_en: string | null;
  icon: string;
  sort: number;
}

export interface Branch {
  id: string;
  name_ru: string;
  name_ky: string | null;
  name_en: string | null;
  address_ru: string;
  address_ky: string | null;
  address_en: string | null;
  phone: string | null;
  hours: string | null;
  lat: number | null;
  lng: number | null;
  sort: number;
}

export interface Spec {
  label: string;
  value: string;
}

export interface DocFile {
  name: string;
  url: string;
}

export interface Product {
  id: string;
  slug: string;
  category_id: string | null;
  name_ru: string;
  name_ky: string | null;
  name_en: string | null;
  description_ru: string | null;
  description_ky: string | null;
  description_en: string | null;
  price: number;
  old_price: number | null;
  in_stock: boolean;
  is_featured: boolean;
  is_new: boolean;
  images: string[];
  documents: DocFile[];
  specs: Spec[];
  branch_ids: string[];
  published: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
}

export type PostType = 'news' | 'promo' | 'update';

export interface Post {
  id: string;
  slug: string;
  type: PostType;
  title_ru: string;
  title_ky: string | null;
  title_en: string | null;
  body_ru: string | null;
  body_ky: string | null;
  body_en: string | null;
  cover: string | null;
  published: boolean;
  published_at: string;
}

export type RequestStatus = 'new' | 'in_progress' | 'done' | 'cancelled';

export interface ShopRequest {
  id: string;
  name: string;
  phone: string;
  message: string | null;
  product_id: string | null;
  status: RequestStatus;
  created_at: string;
}

export interface Conversation {
  id: string;
  visitor_id: string;
  visitor_name: string | null;
  visitor_phone: string | null;
  product_id: string | null;
  last_message: string | null;
  last_message_at: string;
  unread_admin: number;
  unread_visitor: number;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender: 'visitor' | 'admin';
  body: string;
  created_at: string;
}
