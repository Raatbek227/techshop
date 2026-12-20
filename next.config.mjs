/**
 * Supabase'тин дареги жана ачык (anon) ачкычы.
 * Anon ачкыч браузерде баары бир көрүнөт — коопсуздукту базадагы RLS эрежелери камсыздайт.
 * Башка дүкөнгө сатканда: Vercel'де NEXT_PUBLIC_SUPABASE_URL жана NEXT_PUBLIC_SUPABASE_ANON_KEY
 * өзгөрмөлөрүн коюңуз — алар ушул демейки маанилердин ордуна колдонулат.
 */
const DEFAULT_SUPABASE_URL = 'https://dhalkuyvgbgcjevqwfsq.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRoYWxrdXl2Z2JnY2pldnF3ZnNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3NDU4NzYsImV4cCI6MjExMzMyMTg3Nn0.ckMxiwoEurpfNtDiCWgVCUgqeMrnmcmKCu_erfR5tzo';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
    NEXT_PUBLIC_SITE_URL: siteUrl,
  },
  // Ноутбуктагы тармак дареги аркылуу (телефондон ж.б.) ачканда dev-сервер бөгөттөбөсүн
  allowedDevOrigins: ['192.168.0.109', '192.168.*.*'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: new URL(supabaseUrl).hostname, pathname: '/storage/v1/object/public/**' }],
  },
};

export default nextConfig;
