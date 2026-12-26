import { Modal } from '@heroui/react';
import type { PropsWithChildren } from 'react';

import { AppText } from './AppText';

interface Props extends PropsWithChildren {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  detail?: string;
}

/** Centered window with title, explanation and full-width stacked actions. */
export function AppDialog({ isOpen, onClose, title, detail, children }: Props) {
  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={(opens) => !opens && onClose()} isDismissable>
      <Modal.Container placement="center" size="sm">
        <Modal.Dialog role="alertdialog">
          <Modal.Header>
            <Modal.Heading>{title}</Modal.Heading>
            {detail && <AppText className="text-muted">{detail}</AppText>}
          </Modal.Header>
          {children}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
