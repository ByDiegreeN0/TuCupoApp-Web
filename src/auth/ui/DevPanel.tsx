import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppCard } from '@/shared/ui/AppCard';
import { AppSwitch } from '@/shared/ui/AppSwitch';
import { AppText } from '@/shared/ui/AppText';
import { useNotices } from '@/shared/ui/useNotices';

import { useDevTools } from '../application/useDevTools';

const { devTools: t } = texts.auth;

const SHORTCUTS = [
  ['admin', t.signInAsAdmin],
  ['client', t.signInAsClient],
  ['spaAdmin', t.signInAsSpaAdmin],
  ['spaClient', t.signInAsSpaClient],
] as const;

/** Switches users and simulates failures. Not rendered in production or with the real backend. */
export function DevPanel() {
  const tools = useDevTools();
  const notices = useNotices();
  if (!tools) return null;
  const { signInAs, changing, networkDown, simulateFailure } = tools;

  return (
    <AppCard variant="secondary" className="gap-4">
      <div>
        <AppText variant="title">{t.title}</AppText>
        <AppText variant="detail">{t.detail}</AppText>
      </div>
      <div className="flex flex-col gap-2">
        {SHORTCUTS.map(([who, text]) => (
          <AppButton
            key={who}
            text={text}
            variant="outline"
            size="md"
            disabled={changing}
            onPress={() => void signInAs(who).catch(notices.error)}
          />
        ))}
      </div>
      <div className="flex min-h-12 items-center justify-between gap-4">
        <AppText>{t.simulateFailure}</AppText>
        <AppSwitch label={t.simulateFailure} value={networkDown} onChange={simulateFailure} />
      </div>
    </AppCard>
  );
}
