import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';
import { ShareIcon } from '@/shared/ui/icons';
import { useNotices } from '@/shared/ui/useNotices';

import { useBusiness } from '../application/useBusiness';

const t = texts.business;

/** The code clients need to sign up, ready to be sent to them. */
export function BusinessCodeCard() {
  const notices = useNotices();
  const business = useBusiness((state) => state.business);
  if (!business) return null;
  const { name, code } = business;

  async function share() {
    const text = t.shareMessage(name, code);
    // Many computers have no share menu: there the message is left ready to paste.
    if (typeof navigator.share === 'function') {
      // It also fails when the person closes the menu, which needs no warning.
      await navigator.share({ text }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      notices.success(texts.web.codeCopied);
    } catch (error) {
      notices.error(error);
    }
  }

  return (
    <AppCard className="gap-4">
      <div className="flex flex-col gap-1">
        <AppText className="text-muted">{t.shareTitle}</AppText>
        <AppText variant="figure" className="select-all">
          {code}
        </AppText>
        <AppText variant="detail">{t.shareDetail}</AppText>
      </div>
      <AppButton text={t.share} icon={ShareIcon} variant="secondary" onPress={() => void share()} />
    </AppCard>
  );
}
