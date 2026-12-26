import type { Page } from '@playwright/test';

import { expect, signIn, test, texts } from './app';

const { appointments, common, dashboard, services, web } = texts;
const { detail, statusDialog, statuses, editing, booking } = appointments;

/** Next month always has pending appointments. */
test.beforeEach(async ({ page }) => {
  await signIn(page, 'admin');
});

async function openPending(page: Page) {
  await page.getByText(dashboard.periods.YEAR, { exact: true }).click();
  await page
    .getByRole('link', { name: new RegExp(`${statuses.PENDING}$`) })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: detail.title })).toBeVisible();
}

test('goes through the periods and reads the chart', async ({ page }) => {
  await expect(page.getByRole('slider', { name: dashboard.chart.DAY })).toBeVisible();
  await page.getByText(dashboard.periods.MONTH, { exact: true }).click();
  const chart = page.getByRole('slider', { name: dashboard.chart.MONTH });
  await expect(chart.locator('svg path[d]').first()).toBeVisible();
  await chart.click();
  await expect(page.getByText(/\d+ completada/)).toBeVisible();
  await page.getByRole('button', { name: dashboard.previous }).click();
  await expect(page.getByRole('button', { name: dashboard.current })).toBeEnabled();
});

test('marks an appointment as completed and it can no longer change', async ({ page }) => {
  await openPending(page);
  await page.getByRole('button', { name: detail.changeStatus }).click();
  await page.getByRole('button', { name: statusDialog.complete }).click();
  await expect(page.getByText(statuses.COMPLETED, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: detail.changeStatus })).toHaveCount(0);
});

test('edits an appointment and keeps the change', async ({ page }) => {
  await openPending(page);
  await page.getByRole('link', { name: detail.edit, exact: true }).click();
  await expect(page.getByRole('heading', { name: editing.title })).toBeVisible();
  await page.getByLabel(booking.descriptionLabel).fill('Cambio desde la web');
  await page.getByRole('button', { name: common.save }).click();
  await expect(page.getByText('Cambio desde la web')).toBeVisible();
});

test('creates a service with its picture, cropped', async ({ page }) => {
  await page.getByRole('link', { name: texts.tabs.services }).click();
  await page.getByRole('link', { name: services.newService }).click();
  await page.getByTestId('file').setInputFiles('public/icon-192.png');
  await expect(page.getByRole('dialog', { name: web.cropTitle })).toBeVisible();
  await page.getByRole('button', { name: web.cropUse }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('main img, form img').first()).toHaveAttribute('src', /^blob:/);

  await page.getByLabel(services.name).fill('Mascarilla negra');
  await page.getByLabel(services.price).fill('20000');
  await page.getByRole('button', { name: services.create }).dblclick();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.getByRole('heading', { name: 'Mascarilla negra' })).toHaveCount(1);
});

test('searches clients and opens one', async ({ page }) => {
  await page.getByRole('link', { name: texts.tabs.clients }).click();
  await page.getByRole('searchbox').fill('andres');
  await expect(page.getByRole('link', { name: /^Andrés Molina/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Camila/ })).toHaveCount(0);
  await page.getByRole('link', { name: /^Andrés Molina/ }).click();
  await expect(page.getByRole('heading', { name: 'Andrés Molina' })).toBeVisible();
});
