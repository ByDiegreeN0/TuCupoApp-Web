import type { LucideIcon } from 'lucide-react';

import type { Permission } from '@/auth';
import { texts } from '@/shared/texts/es';
import {
  AccountIcon,
  ClientsIcon,
  DashboardIcon,
  FaqIcon,
  HomeIcon,
  ServicesIcon,
} from '@/shared/ui/icons';

const { tabs: t } = texts;

interface Tab {
  path: `/${string}`;
  title: string;
  icon: LucideIcon;
  permission: Permission;
}

/** Sections of the app, in order. Each person sees the ones their permissions allow. */
export const TABS: Tab[] = [
  { path: '/dashboard', title: t.dashboard, icon: DashboardIcon, permission: 'dashboard.read' },
  { path: '/home', title: t.home, icon: HomeIcon, permission: 'appointments.own.read' },
  { path: '/clients', title: t.clients, icon: ClientsIcon, permission: 'clients.read' },
  { path: '/services', title: t.services, icon: ServicesIcon, permission: 'services.read' },
  { path: '/questions', title: t.faq, icon: FaqIcon, permission: 'faq.read' },
  { path: '/account', title: t.account, icon: AccountIcon, permission: 'account.read' },
];
