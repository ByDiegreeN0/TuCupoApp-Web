import type { Business } from '@/business';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string | null;
}

/** Backend response. */
export interface PermissionsResponse {
  user: User;
  roles: string[];
  permissions: string[];
  business: Business;
}

export interface AuthResponse extends PermissionsResponse {
  token: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface SignUpData extends Credentials {
  name: string;
  phone: string;
  /** Decides which business the account belongs to, forever. */
  businessCode: string;
}
