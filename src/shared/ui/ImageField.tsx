import { toast } from '@heroui/react';
import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from 'react-aria-components';

import { loadImage } from '@/shared/infrastructure/cropImage';
import { texts } from '@/shared/texts/es';

import { AppButton } from './AppButton';
import { CropDialog } from './CropDialog';
import { Icon } from './Icon';
import { CameraIcon } from './icons';

interface Props {
  value: string | null;
  onChange: (uri: string | null) => void;
  /** Crop ratio: [2, 1] for services, [1, 1] for people. */
  aspectRatio: [number, number];
  label: string;
  round?: boolean;
}

/** Chooses a picture from the computer or phone, and crops it. */
export function ImageField({ value, onChange, aspectRatio, label, round = false }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const pick = () => input.current?.click();

  function close() {
    if (chosen) URL.revokeObjectURL(chosen);
    setChosen(null);
  }

  async function open({ target }: ChangeEvent<HTMLInputElement>) {
    const [file] = target.files ?? [];
    // So that choosing the same file again also answers.
    target.value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      await loadImage(url);
      setChosen(url);
    } catch {
      URL.revokeObjectURL(url);
      toast(texts.web.cropError, { variant: 'danger', indicator: null });
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => void open(event)}
        data-testid="file"
      />
      <Button
        onPress={pick}
        aria-label={`${label}. ${texts.common.choosePhoto}`}
        className={`flex cursor-pointer items-center justify-center overflow-hidden bg-surface-secondary transition-opacity duration-200 outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
          round ? 'size-28 rounded-full' : 'aspect-[2/1] w-full rounded-3xl'
        }`}
      >
        {value ? (
          <img src={value} alt="" className="size-full object-cover" />
        ) : (
          <Icon icon={CameraIcon} tone="muted" size={32} />
        )}
      </Button>
      <div className="flex flex-wrap justify-center gap-2">
        <AppButton text={texts.common.choosePhoto} variant="ghost" size="md" onPress={pick} />
        {value && (
          <AppButton
            text={texts.common.removePhoto}
            variant="ghost"
            size="md"
            onPress={() => onChange(null)}
          />
        )}
      </div>
      {chosen && (
        <CropDialog
          image={chosen}
          aspectRatio={aspectRatio[0] / aspectRatio[1]}
          round={round}
          onDone={(uri) => {
            onChange(uri);
            close();
          }}
          onClose={close}
        />
      )}
    </div>
  );
}
