/** Every address of the app, so screens do not build them by hand. */
export const routes = {
  start: '/',
  signIn: '/sign-in',
  signUp: '/sign-up',
  home: '/home',
  services: '/services',
  newService: '/services/new',
  editAccount: '/account/edit',
  book: (serviceId?: string) =>
    serviceId ? `/book?serviceId=${encodeURIComponent(serviceId)}` : '/book',
  appointment: (id: string) => `/appointments/${encodeURIComponent(id)}`,
  editAppointment: (id: string) => `/appointments/${encodeURIComponent(id)}/edit`,
  client: (id: string) => `/clients/${encodeURIComponent(id)}`,
  service: (id: string) => `/services/${encodeURIComponent(id)}`,
};
