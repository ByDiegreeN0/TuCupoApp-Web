import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';

import { initialTab } from '../domain/initialTab';
import { useSession } from './useSession';

/** Tab this person starts on, according to their permissions. */
export function useInitialTab() {
  return initialTab(useSession((session) => session.permissions));
}

export function useInitialRoute() {
  const tab = useInitialTab();
  const active = useSession((session) => session.status === 'active');
  return active ? (`/${tab}` as const) : '/sign-in';
}

/**
 * On sign-in, opens the matching tab. With a restored session it does nothing:
 * if the app was opened by a link, that destination is respected.
 */
export function useEnterAfterSignIn() {
  const navigate = useNavigate();
  const route = useInitialRoute();
  const active = useSession((session) => session.status === 'active');
  const wasActive = useRef(active);

  useEffect(() => {
    if (active && !wasActive.current) void navigate(route, { replace: true });
    wasActive.current = active;
  }, [active, route, navigate]);
}
