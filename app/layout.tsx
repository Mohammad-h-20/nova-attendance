import type { Metadata } from 'next';
import { Vazirmatn } from 'next/font/google';
import './globals.css';
import { themeInitScript } from '@/lib/theme';
import { ThemeProvider } from '@/components/ThemeProvider';

const vazir = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-vazir',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'سامانه حضور و غیاب حضورک',
  description: 'سیستم هوشمند مدیریت تردد، شیفت‌ها، مرخصی و منابع انسانی سازمان‌ها',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /></head>
      <body className={`${vazir.className} min-h-screen font-sans antialiased selection:bg-purple-500 selection:text-white`}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
