import { credentials } from '@/shared/infrastructure/credentials';
import { mockServer } from '@/mock-server';

import type { AuthService } from '../domain/AuthService';

export class AuthServiceMock implements AuthService {
  signIn = mockServer.auth.signIn;
  signUp = mockServer.auth.signUp;
  signOut = () => mockServer.auth.signOut(credentials.token());
}
