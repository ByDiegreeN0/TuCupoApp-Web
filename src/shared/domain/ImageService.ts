/** Uploads an image chosen on this device and returns the address it is stored under. */
export interface ImageService {
  upload(localUri: string): Promise<string>;
}

/** A newly chosen image lives in the browser; a saved one comes from the server. */
export function isLocalImage(uri: string): boolean {
  return /^blob:/.test(uri);
}
