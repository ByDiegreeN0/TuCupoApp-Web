import type { ImageService } from '../domain/ImageService';
import { httpClient } from './httpClient';

export class ImageServiceHttp implements ImageService {
  upload = async (localUri: string) => {
    const picture = await (await fetch(localUri)).blob();
    const form = new FormData();
    form.append('file', picture, `image.${picture.type.split('/')[1] ?? 'jpeg'}`);
    const { url } = await httpClient.post<{ url: string }>('/images', form);
    return url;
  };
}
