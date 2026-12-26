import { useState } from 'react';

import { Can, DevPanel, useSession } from '@/auth';
import { BusinessCodeCard } from '@/business';
import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppCard } from '@/shared/ui/AppCard';
import { AppDialog } from '@/shared/ui/AppDialog';
import { AppText } from '@/shared/ui/AppText';
import { DataList, DataRow } from '@/shared/ui/DataRow';
import { FadeInView } from '@/shared/ui/FadeInView';
import { EditIcon, SignOutIcon } from '@/shared/ui/icons';
import { PersonAvatar } from '@/shared/ui/PersonAvatar';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { formatDate } from '@/shared/utils/dates';

import { useProfile } from '../application/profile';
import type { Profile } from '../domain/profile';

const t = texts.account;

export function AccountScreen() {
  const [signingOut, setSigningOut] = useState(false);
  return (
    <Screen title={t.title}>
      <div className="page flex flex-col gap-4 pt-3 pb-10">
        <QueryState query={useProfile()} skeleton={<CardsSkeleton count={1} height="h-80" />}>
          {(profile) => <Data profile={profile} />}
        </QueryState>
        {/* Whoever looks after the clients is the one who invites them. */}
        <Can permission="clients.read">
          <BusinessCodeCard />
        </Can>
        {/* Outside the query state: signing out is always possible, even if the network fails. */}
        <AppButton
          text={t.signOut}
          icon={SignOutIcon}
          variant="danger-soft"
          onPress={() => setSigningOut(true)}
        />
        <DevPanel />
      </div>
      <SignOutDialog isOpen={signingOut} onClose={() => setSigningOut(false)} />
    </Screen>
  );
}

function Data({ profile }: { profile: Profile }) {
  const { name, email, phone, photo, birthDate } = profile;
  return (
    <FadeInView>
      <AppCard className="gap-4">
        <div className="flex items-center gap-4">
          <PersonAvatar name={name} photo={photo} size="lg" />
          <AppText variant="section" className="min-w-0 flex-1">
            {name}
          </AppText>
        </div>
        <DataList>
          <DataRow label={t.email} value={email} />
          <DataRow label={t.phone} value={phone} />
          <DataRow label={t.birthDateShort} value={birthDate ? formatDate(birthDate) : t.noData} />
        </DataList>
        <Can permission="account.write">
          <AppButton text={t.edit} icon={EditIcon} variant="secondary" to={routes.editAccount} />
        </Can>
      </AppCard>
    </FadeInView>
  );
}

function SignOutDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const signOut = useSession((session) => session.signOut);
  const [signingOut, setSigningOut] = useState(false);
  const exit = () => {
    setSigningOut(true);
    void signOut();
  };
  return (
    <AppDialog isOpen={isOpen} onClose={onClose} title={t.signOutTitle} detail={t.signOutDetail}>
      <div className="flex flex-col gap-2">
        <AppButton text={t.signOut} variant="danger-soft" loading={signingOut} onPress={exit} />
        <AppButton text={t.stay} variant="ghost" disabled={signingOut} onPress={onClose} />
      </div>
    </AppDialog>
  );
}
