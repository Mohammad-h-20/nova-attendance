import LicenseGuard from '@/components/LicenseGuard';

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <LicenseGuard>{children}</LicenseGuard>;
}
