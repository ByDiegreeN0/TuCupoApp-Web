import { expect, test as base, type Page } from '@playwright/test';

import { texts } from '../src/shared/texts/es';

export { expect, texts };

export const ACCOUNTS = {
  client: { email: 'cliente@demo.co', password: 'Cliente123', start: /\/home$/ },
  admin: { email: 'admin@demo.co', password: 'Admin123', start: /\/dashboard$/ },
  spaClient: { email: 'cliente.spa@demo.co', password: 'Cliente123', start: /\/home$/ },
  spaAdmin: { email: 'admin.spa@demo.co', password: 'Admin123', start: /\/dashboard$/ },
};

/** Any error or warning in the console, or a page wider than the window, fails the test. */
export const test = base.extend<{ cleanConsole: void }>({
  cleanConsole: [
    async ({ page }, use) => {
      const messages: string[] = [];
      page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) messages.push(message.text());
      });
      page.on('pageerror', (error) => messages.push(String(error)));
      await use();
      expect(messages).toEqual([]);
    },
    { auto: true },
  ],
});

export async function signIn(page: Page, who: keyof typeof ACCOUNTS) {
  const { email, password, start } = ACCOUNTS[who];
  await page.goto('/sign-in');
  await page.getByLabel(texts.auth.email).fill(email);
  await page.getByLabel(texts.auth.password, { exact: true }).fill(password);
  await page.getByRole('button', { name: texts.auth.signIn }).click();
  await expect(page).toHaveURL(start);
  await ready(page);
}

/** Waits for the data of the screen. */
export async function ready(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.skeleton')).toHaveCount(0);
}

export async function fitsTheWindow(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra, 'the page scrolls sideways').toBeLessThanOrEqual(0);
}
