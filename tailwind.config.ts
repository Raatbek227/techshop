import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0f172a',
        muted: '#64748b',
        line: '#e2e8f0',
        soft: '#f1f5f9',
        accent: { DEFAULT: '#2563eb', hover: '#1d4ed8', soft: '#eff4ff' },
      },
      fontFamily: { sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'] },
      borderRadius: { xl2: '20px' },
    },
  },
  plugins: [],
} satisfies Config;
