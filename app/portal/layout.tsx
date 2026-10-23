import SessionGuard from '@/components/SessionGuard';
import LicenseGuard from '@/components/LicenseGuard';

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <SessionGuard><LicenseGuard>{children}</LicenseGuard></SessionGuard>;
}
