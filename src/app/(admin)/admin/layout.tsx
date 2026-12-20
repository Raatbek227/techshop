import type { Metadata } from 'next';

import '../../globals.css';

export const metadata: Metadata = { title: 'Админ-панель', robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ky">
      <body className="bg-soft font-sans">{children}</body>
    </html>
  );
}
