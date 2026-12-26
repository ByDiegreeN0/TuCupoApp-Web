import type { BrandTheme } from '@/shared/theme/palette';

/** Each account belongs to one, and only sees what is theirs. */
export interface Business {
  id: string;
  /** What clients type to sign up, for example "SPA-ROSA". */
  code: string;
  name: string;
  /** May be empty. */
  tagline: string;
  logo: string | null;
  theme: BrandTheme;
}
