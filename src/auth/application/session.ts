import { create } from 'zustand';

import type { Business } from '@/business';
import { errorCodeOf, type ErrorCode } from '@/shared/domain/errors';
import { credentials } from '@/shared/infrastructure/credentials';

import type { AuthService } from '../domain/AuthService';
import type { PermissionsService } from '../domain/PermissionsService';
import { normalizePermissions, type Permission } from '../domain/permissions';
import type {
  AuthResponse,
  Credentials,
  PermissionsResponse,
  SignUpData,
  User,
} from '../domain/session';

export type SessionState = 'loading' | 'anonymous' | 'active' | 'error';

interface Dependencies {
  auth: AuthService;
  permissions: PermissionsService;
  tokens: {
    read(): Promise<string | null>;
    save(token: string): Promise<void>;
    clear(): Promise<void>;
  };
  business: {
    /** Colors of the last business, while the backend answers. */
    restore(): Promise<void>;
    remember(business: Business): void;
  };
  /** Forgets every answer in memory: one person's data must never be visible to the next. */
  clearData: () => void;
}

export interface Session {
  status: SessionState;
  /** Why the saved session could not be opened. Only with status "error". */
  error: ErrorCode | null;
  user: User | null;
  roles: string[];
  /** null = not loaded, which means having no permission at all. */
  permissions: Permission[] | null;
  restore(): Promise<void>;
  /** Asks for the permissions again without interrupting whoever is using the app. */
  refresh(): Promise<void>;
  signIn(data: Credentials): Promise<void>;
  signUp(data: SignUpData): Promise<void>;
  signOut(): Promise<void>;
  updateUser(changes: Partial<User>): void;
}

const NO_SESSION = { error: null, user: null, roles: [], permissions: null };

const fromResponse = ({ user, roles, permissions }: PermissionsResponse) => ({
  status: 'active' as const,
  error: null,
  user,
  roles,
  permissions: normalizePermissions(permissions),
});

export function createSession({ auth, permissions, tokens, business, clearData }: Dependencies) {
  return create<Session>()((set, get) => {
    /** Counts the times a session was opened or closed: an answer for an earlier one is ignored. */
    let turn = 0;

    async function forget() {
      turn += 1;
      credentials.set(null);
      set({ status: 'anonymous', ...NO_SESSION });
      clearData();
      await tokens.clear();
    }

    /** The business goes first: the screens are already drawn with its colors. */
    function activate(response: PermissionsResponse) {
      business.remember(response.business);
      set(fromResponse(response));
    }

    async function enter({ token, ...response }: AuthResponse) {
      turn += 1;
      await tokens.save(token);
      credentials.set(token);
      // Something the previous person left half done may have finished after signing out.
      clearData();
      activate(response);
    }

    return {
      status: 'loading',
      ...NO_SESSION,

      restore: async () => {
        const thisTurn = (turn += 1);
        // Another tab may have changed the person: nothing of the previous one can stay here.
        credentials.set(null);
        set({ status: 'loading', ...NO_SESSION });
        clearData();
        await business.restore();
        const token = await tokens.read().catch(() => null);
        if (!token) {
          set({ status: 'anonymous' });
          return;
        }
        credentials.set(token);
        try {
          const response = await permissions.get();
          if (thisTurn !== turn) return;
          // Something of the previous person may have finished in the meantime.
          clearData();
          activate(response);
        } catch (error) {
          if (thisTurn !== turn) return;
          const code = errorCodeOf(error);
          if (code === 'UNAUTHENTICATED') await forget();
          else set({ status: 'error', error: code });
        }
      },

      refresh: async () => {
        if (get().status !== 'active') return;
        const token = credentials.token();
        // Meanwhile the person may have signed out, or someone else signed in.
        const isSameSession = () => credentials.token() === token;
        try {
          const response = await permissions.get();
          if (isSameSession()) activate(response);
        } catch (error) {
          // Any other failure changes nothing: it is asked again next time.
          if (errorCodeOf(error) === 'UNAUTHENTICATED' && isSameSession()) await forget();
        }
      },

      signIn: async (data) => enter(await auth.signIn(data)),

      signUp: async (data) => enter(await auth.signUp(data)),

      signOut: async () => {
        // The backend is told, but signing out does not depend on its answer.
        auth.signOut().catch(() => {});
        await forget();
      },

      updateUser: (changes) => set(({ user }) => ({ user: user && { ...user, ...changes } })),
    };
  });
}
