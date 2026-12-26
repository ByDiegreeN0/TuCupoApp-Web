import { httpClient } from '@/shared/infrastructure/httpClient';

import type { AuthService } from '../domain/AuthService';
import type { Credentials, SignUpData, AuthResponse } from '../domain/session';

export class AuthServiceHttp implements AuthService {
  signIn = (credentials: Credentials) =>
    httpClient.post<AuthResponse>('/auth/sign-in', credentials);
  signUp = (data: SignUpData) => httpClient.post<AuthResponse>('/auth/sign-up', data);
  signOut = () => httpClient.post<void>('/auth/sign-out');
}
