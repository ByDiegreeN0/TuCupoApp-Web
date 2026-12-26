import type { Credentials, SignUpData, AuthResponse } from './session';

export interface AuthService {
  signIn(credentials: Credentials): Promise<AuthResponse>;
  signUp(data: SignUpData): Promise<AuthResponse>;
  signOut(): Promise<void>;
}
