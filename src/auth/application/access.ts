import { useMutation } from '@tanstack/react-query';

import { useSession } from './useSession';

export function useSignIn() {
  return useMutation({ mutationFn: useSession((session) => session.signIn) });
}

export function useSignUp() {
  return useMutation({ mutationFn: useSession((session) => session.signUp) });
}
