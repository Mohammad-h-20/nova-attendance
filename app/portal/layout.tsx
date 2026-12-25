import SessionGuard from '@/components/SessionGuard';
import PersianDigits from '@/components/PersianDigits';
import LicenseGuard from '@/components/LicenseGuard';

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <SessionGuard><LicenseGuard><PersianDigits>{children}</PersianDigits></LicenseGuard></SessionGuard>;
}
