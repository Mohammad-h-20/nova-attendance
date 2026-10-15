import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'مدیریت مرکزی لایسنس‌ها | حضورک',
  robots: { index: false, follow: false }
};

export default function LicenseManagementLayout({ children }: { children: React.ReactNode }) {
  return children;
}
