import { Outlet, useLocation } from 'react-router';

import { texts } from '@/shared/texts/es';

import { TabBar } from './TabBar';
import { TABS } from './tabs';

/** Everything seen with a session: the sections and the current screen. */
export function AppShell() {
  const { pathname } = useLocation();
  // Details and forms cover the tabs on a phone, as in the mobile app.
  const onTab = TABS.some(({ path }) => path === pathname);
  return (
    <div
      className={`flex min-h-dvh flex-col md:flex-row ${
        onTab ? 'max-md:[--tab-bar:calc(3.5rem+1px+env(safe-area-inset-bottom))]' : ''
      }`}
    >
      <a
        href="#content"
        className="sr-only z-50 rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {texts.web.skipToContent}
      </a>
      <TabBar hiddenOnPhone={!onTab} />
      <main id="content" tabIndex={-1} className="flex min-w-0 grow flex-col">
        <Outlet />
      </main>
    </div>
  );
}
