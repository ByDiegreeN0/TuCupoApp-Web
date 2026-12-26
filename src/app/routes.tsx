import type { RouteObject } from 'react-router';

import { AccountScreen, EditAccountScreen } from '@/account';
import {
  AppointmentDetailScreen,
  BookScreen,
  EditAppointmentScreen,
  HomeScreen,
} from '@/appointments';
import { SignInScreen, SignUpScreen, type Permission } from '@/auth';
import { ClientDetailScreen, ClientsScreen } from '@/clients';
import { DashboardScreen } from '@/dashboard';
import { FaqScreen } from '@/faq';
import { EditServiceScreen, NewServiceScreen, ServicesScreen } from '@/services';
import { NotFoundScreen } from '@/shared/ui/NotFoundScreen';

import { AppShell } from './AppShell';
import { GoToStart, WithoutSession, WithPermission, WithSession } from './guards';
import { Crash, Root } from './Root';

/** Screens that need one of these permissions. */
const allowed = (anyOf: Permission[], children: RouteObject[]): RouteObject => ({
  element: <WithPermission anyOf={anyOf} />,
  children,
});

/** The addresses are the same as in the mobile app. */
export const appRoutes: RouteObject[] = [
  {
    element: <Root />,
    errorElement: <Crash />,
    children: [
      { index: true, element: <GoToStart /> },
      {
        element: <WithoutSession />,
        children: [
          { path: 'sign-in', element: <SignInScreen /> },
          { path: 'sign-up', element: <SignUpScreen /> },
        ],
      },
      {
        element: <WithSession />,
        children: [
          {
            element: <AppShell />,
            children: [
              allowed(['dashboard.read'], [{ path: 'dashboard', element: <DashboardScreen /> }]),
              allowed(['appointments.own.read'], [{ path: 'home', element: <HomeScreen /> }]),
              allowed(['appointments.own.create'], [{ path: 'book', element: <BookScreen /> }]),
              allowed(
                ['appointments.read', 'appointments.own.read'],
                [{ path: 'appointments/:id', element: <AppointmentDetailScreen /> }],
              ),
              allowed(
                ['appointments.write'],
                [{ path: 'appointments/:id/edit', element: <EditAppointmentScreen /> }],
              ),
              allowed(
                ['clients.read'],
                [
                  { path: 'clients', element: <ClientsScreen /> },
                  { path: 'clients/:id', element: <ClientDetailScreen /> },
                ],
              ),
              allowed(['services.read'], [{ path: 'services', element: <ServicesScreen /> }]),
              allowed(
                ['services.write'],
                [
                  { path: 'services/new', element: <NewServiceScreen /> },
                  { path: 'services/:id', element: <EditServiceScreen /> },
                ],
              ),
              allowed(['faq.read'], [{ path: 'questions', element: <FaqScreen /> }]),
              allowed(['account.read'], [{ path: 'account', element: <AccountScreen /> }]),
              allowed(
                ['account.write'],
                [{ path: 'account/edit', element: <EditAccountScreen /> }],
              ),
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundScreen /> },
    ],
  },
];
