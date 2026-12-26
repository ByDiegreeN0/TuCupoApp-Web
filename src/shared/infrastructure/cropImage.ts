/** Part of the original picture, in its own pixels. */
export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Same compression as the mobile app; the width is enough for any screen. */
const QUALITY = 0.7;
const MAX_WIDTH = 1200;

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The browser cannot open this image'));
    image.src = url;
  });
}

/** Returns the address of a new, smaller JPG that only lives in this tab until it is uploaded. */
export async function cropImage(url: string, area: CropArea): Promise<string> {
  const image = await loadImage(url);
  const width = Math.min(MAX_WIDTH, area.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width);
  canvas.height = Math.round((width * area.height) / area.width);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available');
  // JPG has no transparency: without this, it would turn black.
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', QUALITY),
  );
  if (!blob) throw new Error('The image could not be cropped');
  return URL.createObjectURL(blob);
}
