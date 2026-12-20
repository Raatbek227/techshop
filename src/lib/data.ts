import { cache } from 'react';

import { getSupabaseServer } from './supabase/server';
import type { Branch, Category, Post, Product, Settings } from './types';
import { DEFAULT_SETTINGS } from './utils';

export const getSettings = cache(async (): Promise<Settings> => {
  const supabase = await getSupabaseServer();
  const { data } = await supabase.from('settings').select('data').eq('id', 1).maybeSingle();
  return { ...DEFAULT_SETTINGS, ...((data?.data as Partial<Settings>) ?? {}) };
});

export const getCategories = cache(async (): Promise<Category[]> => {
  const supabase = await getSupabaseServer();
  const { data } = await supabase.from('categories').select('*').order('sort').order('name_ru');
  return (data as Category[]) ?? [];
});

export const getBranches = cache(async (): Promise<Branch[]> => {
  const supabase = await getSupabaseServer();
  const { data } = await supabase.from('branches').select('*').order('sort');
  return (data as Branch[]) ?? [];
});

export async function getProducts(opts: { categoryId?: string; featured?: boolean; search?: string; limit?: number } = {}) {
  const supabase = await getSupabaseServer();
  let query = supabase.from('products').select('*').eq('published', true);
  if (opts.categoryId) query = query.eq('category_id', opts.categoryId);
  if (opts.featured) query = query.eq('is_featured', true);
  if (opts.search) {
    const s = opts.search.replace(/[%,()]/g, ' ').trim();
    if (s) query = query.or(`name_ru.ilike.%${s}%,name_ky.ilike.%${s}%,name_en.ilike.%${s}%`);
  }
  query = query.order('sort').order('created_at', { ascending: false });
  if (opts.limit) query = query.limit(opts.limit);
  const { data } = await query;
  return (data as Product[]) ?? [];
}

export async function getProduct(slug: string) {
  const supabase = await getSupabaseServer();
  const { data } = await supabase.from('products').select('*').eq('slug', slug).eq('published', true).maybeSingle();
  return data as Product | null;
}

export async function getPosts(limit?: number) {
  const supabase = await getSupabaseServer();
  let query = supabase.from('posts').select('*').eq('published', true).order('published_at', { ascending: false });
  if (limit) query = query.limit(limit);
  const { data } = await query;
  return (data as Post[]) ?? [];
}

export async function getPost(slug: string) {
  const supabase = await getSupabaseServer();
  const { data } = await supabase.from('posts').select('*').eq('slug', slug).eq('published', true).maybeSingle();
  return data as Post | null;
}
