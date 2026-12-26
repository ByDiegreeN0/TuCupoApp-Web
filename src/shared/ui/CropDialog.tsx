import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';

import { cropImage } from '@/shared/infrastructure/cropImage';
import { texts } from '@/shared/texts/es';

import { AppButton } from './AppButton';
import { AppDialog } from './AppDialog';

const t = texts.web;
const MAX_ZOOM = 3;

interface Props {
  /** Address of the picture just chosen. */
  image: string;
  aspectRatio: number;
  round: boolean;
  onDone: (uri: string) => void;
  onClose: () => void;
}

/** What the phone's gallery offers after choosing a picture: moving and enlarging it. */
export function CropDialog({ image, aspectRatio, round, onDone, onClose }: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [cropping, setCropping] = useState(false);

  async function finish() {
    if (!area) return;
    setCropping(true);
    onDone(await cropImage(image, area));
  }

  return (
    <AppDialog isOpen onClose={onClose} title={t.cropTitle} detail={t.cropDetail} asks={false}>
      <div className="relative h-64 overflow-hidden rounded-3xl bg-surface-secondary">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          maxZoom={MAX_ZOOM}
          aspect={aspectRatio}
          cropShape={round ? 'round' : 'rect'}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
          disableAutomaticStylesInjection
          mediaProps={{ alt: '' }}
          cropperProps={{ 'aria-label': t.cropTitle, role: 'group' }}
        />
      </div>
      <label className="flex min-h-12 items-center gap-4 text-base">
        {t.cropZoom}
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.1}
          value={zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
          className="h-6 min-w-0 flex-1 cursor-pointer accent-accent"
        />
      </label>
      <div className="flex flex-col gap-2">
        <AppButton text={t.cropUse} loading={cropping} onPress={() => void finish()} />
        <AppButton text={texts.common.goBack} variant="ghost" onPress={onClose} />
      </div>
    </AppDialog>
  );
}
