import { mockServer } from '@/mock-server';

import type { ImageService } from '../domain/ImageService';
import { credentials } from './credentials';
import { chooseSource } from './dataSource';
import { ImageServiceHttp } from './ImageServiceHttp';

export const imageService: ImageService = chooseSource('ImageService', {
  mock: () => ({ upload: (uri) => mockServer.images.upload(credentials.token(), uri) }),
  api: () => new ImageServiceHttp(),
});
