import type { Page } from '@playwright/test';

import { expect, fitsTheWindow, signIn, test, texts } from './app';

const { appointments, business, auth, services } = texts;
const { booking, cancellation, detail, home, statuses } = appointments;

async function chooseDayAndTime(page: Page) {
  await expect(page.getByRole('heading', { name: booking.day })).toBeVisible();
  // Next month there is always room.
  await page.getByRole('button', { name: appointments.calendar.nextMonth }).click();
  await page.locator('.calendar__cell:not([aria-disabled=true]):visible').first().click();
  await expect(page.getByRole('heading', { name: booking.time })).toBeVisible();
  await page
    .getByRole('button', { name: /[ap]\. m\.$/ })
    .first()
    .click();
}

test('books in five steps, sees the appointment and cancels it', async ({ page }) => {
  await signIn(page, 'client');
  await page.getByRole('link', { name: appointments.book }).click();
  await expect(page.getByText(booking.step(1, 5))).toBeVisible();
  await page.getByRole('button', { name: /^Corte clásico/ }).click();
  await chooseDayAndTime(page);
  await page.getByLabel(booking.descriptionLabel).fill('Con tijera, por favor');
  await page.getByRole('button', { name: booking.continue }).click();

  await expect(page.getByRole('heading', { name: booking.summary })).toBeVisible();
  await expect(page.getByText('Con tijera, por favor')).toBeVisible();
  await page.getByRole('button', { name: booking.confirm }).dblclick();
  await expect(page.getByText(booking.successTitle)).toBeVisible();
  await page.getByRole('link', { name: booking.viewAppointment }).click();

  await expect(page.getByRole('heading', { name: detail.title })).toBeVisible();
  await page.getByRole('button', { name: detail.cancel }).click();
  await page.getByLabel(cancellation.reason).fill('Me salió un viaje');
  await page.getByRole('button', { name: cancellation.confirm }).click();
  await expect(page.getByText(statuses.CANCELED, { exact: true })).toBeVisible();
  await expect(page.getByText('Me salió un viaje').first()).toBeVisible();

  // Only one was booked, even with the double click.
  await page.getByRole('button', { name: texts.common.goBack }).click();
  await expect(page.getByText(home.history)).toBeVisible();
  await expect(page.getByRole('link', { name: /Corte clásico.*Cancelada$/ })).toHaveCount(1);
});

test("the browser's back button goes back one step without losing what was chosen", async ({
  page,
}) => {
  await signIn(page, 'client');
  await page.getByRole('link', { name: texts.tabs.services }).click();
  await page.getByRole('link', { name: `${services.book} Corte y barba` }).click();
  await chooseDayAndTime(page);
  await page.getByLabel(booking.descriptionLabel).fill('No se pierde');
  await page.goBack();
  await expect(page.getByRole('heading', { name: booking.time })).toBeVisible();
  await page
    .getByRole('button', { name: /[ap]\. m\.$/ })
    .first()
    .click();
  await expect(page.getByLabel(booking.descriptionLabel)).toHaveValue('No se pierde');
});

test('creates an account with the code of another business and takes its colors', async ({
  page,
}) => {
  await page.goto('/sign-up');
  await page.getByLabel(business.code).fill('spa-rosa');
  await page.getByRole('button', { name: business.continue }).click();
  await expect(page.getByText('Spa Rosa')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.getByLabel(auth.name).fill('Ana Ríos');
  await page.getByLabel(auth.email).fill('ana@correo.co');
  await page.getByLabel(auth.phone).fill('3001234567');
  await page.getByLabel(auth.password, { exact: true }).fill('Clave1234');
  await page.getByLabel(auth.repeatPassword).fill('Clave1234');
  await fitsTheWindow(page);
  await page.getByRole('button', { name: auth.createAccount }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText(home.emptyTitle)).toBeVisible();
});

test('a direct link asks to sign in, and one without permission goes to the start', async ({
  page,
}) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/sign-in$/);
  await signIn(page, 'client');
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/home$/);
  await page.goto('/appointments/appointment-1');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('signing out in one tab signs out in the others', async ({ page, context }) => {
  await signIn(page, 'client');
  const other = await context.newPage();
  await other.goto('/account');
  await other.getByRole('button', { name: texts.account.signOut }).click();
  await other.getByRole('alertdialog').getByRole('button').first().click();
  await expect(other).toHaveURL(/\/sign-in$/);
  await expect(page).toHaveURL(/\/sign-in$/);
});
