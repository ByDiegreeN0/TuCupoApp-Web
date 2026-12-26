const KEY = 'session.token';

export interface TokenStorage {
  read(): Promise<string | null>;
  save(token: string): Promise<void>;
  clear(): Promise<void>;
  /** Another tab of this browser signed in or out. */
  onChange(listener: () => void): void;
}

/**
 * The browser has nothing like the phone's Keychain: any code running in the page can read this.
 * That is why the published page only runs our own scripts (see vite.config.ts) and texts are
 * never inserted as HTML (see eslint.config.js). docs/PROGRESS.md explains the choice.
 */
export const tokenStorage: TokenStorage = {
  read: async () => localStorage.getItem(KEY),
  save: async (token) => localStorage.setItem(KEY, token),
  clear: async () => localStorage.removeItem(KEY),
  onChange: (listener) =>
    window.addEventListener('storage', ({ key }) => {
      // The key is null when everything is erased at once.
      if (key === KEY || key === null) listener();
    }),
};
