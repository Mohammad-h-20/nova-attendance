import type { Metadata, Viewport } from 'next';
import './globals.css';
import { themeInitScript } from '@/lib/theme';
import { ThemeProvider } from '@/components/ThemeProvider';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0c0f' },
  ],
};

export const metadata: Metadata = {
  title: 'سامانه حضور و غیاب حضورک',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'حضورک', statusBarStyle: 'default' },
  description: 'سیستم هوشمند مدیریت تردد، شیفت‌ها، مرخصی و منابع انسانی سازمان‌ها',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/vazirmatn-arabic.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen font-sans antialiased selection:bg-purple-500 selection:text-white">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
