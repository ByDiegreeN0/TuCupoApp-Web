import { focusManager } from '@tanstack/react-query';

import { useBusiness } from '@/business';
import { queryClient, whenSessionIsLost } from '@/shared/infrastructure/queryClient';

import { tokenStorage } from '../infrastructure/tokenStorage';
import { authService, permissionsService } from '../infrastructure/services';
import { createSession } from './session';

export const useSession = createSession({
  auth: authService,
  permissions: permissionsService,
  tokens: tokenStorage,
  business: useBusiness.getState(),
  clearData: () => queryClient.clear(),
});

whenSessionIsLost(() => {
  const { status, signOut } = useSession.getState();
  if (status === 'active') void signOut();
});

// Signing out in one tab signs out of every tab, and nobody keeps using the previous person's data.
tokenStorage.onChange(() => void useSession.getState().restore());

// Permissions may have changed while the app was in the background.
focusManager.subscribe((focused) => {
  if (focused) void useSession.getState().refresh();
});
