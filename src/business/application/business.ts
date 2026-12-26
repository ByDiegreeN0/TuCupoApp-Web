import { create } from 'zustand';

import type { BrandTheme } from '@/shared/theme/palette';

import type { Business } from '../domain/business';
import { savedBusinessSchema } from '../domain/schemas';

interface Dependencies {
  storage: {
    read(): Promise<string | null>;
    save(business: string): Promise<void>;
  };
  applyTheme: (theme: BrandTheme) => void;
}

interface BusinessState {
  /** The last one seen in this browser. It stays after signing out. null = none yet. */
  business: Business | null;
  /** Opens the app with the colors of the last business, before asking the backend. */
  restore(): Promise<void>;
  remember(business: Business): void;
}

export function createBusinessStore({ storage, applyTheme }: Dependencies) {
  return create<BusinessState>()((set, get) => {
    function show(business: Business) {
      const previous = get().business?.theme;
      const { mode, primary, onPrimary } = business.theme;
      const sameColors =
        previous?.mode === mode && previous.primary === primary && previous.onPrimary === onPrimary;
      if (!sameColors) applyTheme(business.theme);
      set({ business });
    }

    return {
      business: null,

      restore: async () => {
        try {
          const saved = await storage.read();
          if (saved) show(savedBusinessSchema.parse(JSON.parse(saved)));
        } catch {
          // Unreadable: the app opens as if it were the first time.
        }
      },

      remember: (business) => {
        show(business);
        // If it cannot be saved, the only loss is the colors of the next start.
        storage.save(JSON.stringify(business)).catch(() => {});
      },
    };
  });
}
