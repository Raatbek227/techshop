import type { Lang, Settings } from './types';

export const LANGS: Lang[] = ['ru', 'ky', 'en'];
export const DEFAULT_LANG: Lang = 'ru';

export const isLang = (value: string): value is Lang => (LANGS as string[]).includes(value);

/** Тилге жараша талааны алат: name_ky жок болсо name_ru колдонулат */
export function tr<T extends object>(row: T, field: string, lang: Lang): string {
  const record = row as Record<string, unknown>;
  const value = record[`${field}_${lang}`] ?? record[`${field}_ru`];
  return typeof value === 'string' ? value : '';
}

export const formatPrice = (value: number | string | null | undefined) => {
  const n = Number(value ?? 0);
  return `${n.toLocaleString('ru-RU', { maximumFractionDigits: 0 }).replace(/\u00a0|,/g, ' ')} сом`;
};

export const formatDate = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'ky' ? 'ky-KG' : 'ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ү: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch',
  ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

export function slugify(input: string) {
  return input
    .toLowerCase()
    .split('')
    .map((ch) => CYR[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const DEFAULT_SETTINGS: Settings = {
  shop_name: 'TechShop',
  phone: '',
  whatsapp: '',
  instagram: '',
  telegram: '',
  email: '',
  hero_title_ru: 'Техника, которой можно доверять',
  hero_text_ru: 'Смартфоны, ноутбуки, телевизоры и аксессуары от проверенных брендов.',
  about_ru: '',
};

export const whatsappLink = (number: string, text?: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export const twoGisLink = (lat: number, lng: number) => `https://2gis.kg/bishkek/geo/${lng},${lat}`;
