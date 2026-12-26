import type { LucideIcon } from 'lucide-react';
import { useLocation } from 'react-router';

import { useInitialTab, usePermissions } from '@/auth';
import { BusinessLogo, useBusiness } from '@/business';
import { texts } from '@/shared/texts/es';
import { AppLink } from '@/shared/ui/AppLink';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';

import { TABS } from './tabs';

/** Section a page belongs to. Booking and appointments are reached from the start tab. */
function useActiveTab() {
  const { pathname } = useLocation();
  const initial = `/${useInitialTab()}`;
  const tab = TABS.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`));
  return tab?.path ?? initial;
}

/** At the bottom on a phone, like the mobile app; with more room, a menu at the side. */
export function TabBar({ hiddenOnPhone }: { hiddenOnPhone: boolean }) {
  const { can } = usePermissions();
  const active = useActiveTab();
  return (
    <nav
      aria-label={texts.web.menu}
      className={`sticky bottom-0 z-30 order-last border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:top-0 md:order-first md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:gap-6 md:overflow-y-auto md:border-t-0 md:border-r md:p-4 lg:w-68 short:static md:short:sticky ${
        hiddenOnPhone ? 'max-md:hidden' : ''
      }`}
    >
      <BrandHeader />
      <ul className="flex md:flex-col md:gap-1">
        {TABS.filter(({ permission }) => can(permission)).map(({ path, title, icon }) => (
          <li key={path} className="min-w-0 flex-1 md:flex-none">
            <TabLink path={path} title={title} icon={icon} active={path === active} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function BrandHeader() {
  const business = useBusiness((state) => state.business);
  if (!business) return null;
  return (
    <div className="hidden items-center gap-3 px-2 pt-2 md:flex">
      <BusinessLogo business={business} small />
      <AppText variant="section" as="p" className="min-w-0 flex-1 text-xl">
        {business.name}
      </AppText>
    </div>
  );
}

interface TabLinkProps {
  path: string;
  title: string;
  icon: LucideIcon;
  active: boolean;
}

/** The active one is marked with shape and color, not color alone. */
function TabLink({ path, title, icon, active }: TabLinkProps) {
  return (
    <AppLink
      to={path}
      aria-current={active ? 'page' : undefined}
      className={`group flex h-14 flex-col items-center justify-center rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset md:h-auto md:min-h-12 md:flex-row md:justify-start md:gap-3 md:rounded-full md:px-4 md:transition-colors md:duration-200 md:focus-visible:ring-offset-2 ${
        active
          ? 'text-foreground md:bg-accent md:text-accent-foreground'
          : 'text-muted hover:text-foreground md:hover:bg-surface-tertiary'
      }`}
    >
      <span
        className={`flex h-8 max-w-full items-center justify-center rounded-full transition-[width,background-color] duration-200 ease-out md:w-auto ${
          active ? 'w-14 bg-accent text-accent-foreground' : 'w-8'
        }`}
      >
        <Icon icon={icon} tone="inherit" size={22} />
      </span>
      <span className="max-w-full truncate px-1 text-xs font-semibold md:px-0 md:text-base">
        {title}
      </span>
    </AppLink>
  );
}
