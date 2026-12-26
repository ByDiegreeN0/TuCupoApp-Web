import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

import { ACCOUNTS, expect, fitsTheWindow, ready, signIn, test, texts } from './app';

const CLIENT = ['/home', '/book', '/services', '/questions', '/account', '/account/edit'];
const ADMIN = ['/dashboard', '/clients', '/clients/client-1', '/services', '/services/new'];

/** Rules of WCAG 2.2 AA, including the contrast of 4.5. */
async function isAccessible(page: Page) {
  // The colors are measured once the entry animations finish.
  await page.waitForFunction(() => document.getAnimations().every(isDone));
  const { violations } = await new AxeBuilder({ page })
    // React Aria's announcements: they read a button that may no longer be there, and vanish.
    .exclude('[data-live-announcer]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  const found = violations.flatMap(({ id, nodes }) =>
    nodes
      // Something halfway behind the bar at the bottom: scrolling uncovers it.
      .filter(({ failureSummary }) => !failureSummary?.includes('partially obscured'))
      .map(({ html, failureSummary }) => `${id}: ${html} ${failureSummary}`),
  );
  expect(found).toEqual([]);
}

/** Runs in the page. The icons of the empty screens float forever. */
declare function isDone(animation: Animation): boolean;
const HELPERS = `window.isDone = (animation) =>
  animation.playState !== 'running' ||
  animation.effect?.getComputedTiming().iterations === Infinity;`;

test.beforeEach(({ page }) => page.addInitScript(HELPERS));

test('sign in and sign up', async ({ page }) => {
  for (const path of ['/sign-in', '/sign-up']) {
    await page.goto(path);
    await ready(page);
    await isAccessible(page);
  }
  await page.goto('/sign-in');
  await page.getByRole('button', { name: texts.auth.signIn }).click();
  await expect(page.getByText(texts.validation.email)).toBeVisible();
  await isAccessible(page);
});

for (const who of Object.keys(ACCOUNTS) as (keyof typeof ACCOUNTS)[]) {
  test(`every screen of ${who}`, async ({ page }) => {
    test.setTimeout(90_000);
    await signIn(page, who);
    for (const path of who.toLowerCase().includes('admin') ? ADMIN : CLIENT) {
      await test.step(path, async () => {
        await page.goto(path);
        await ready(page);
        await isAccessible(page);
        await fitsTheWindow(page);
      });
    }
  });
}

test('the dialogs and the detail of an appointment', async ({ page }) => {
  await signIn(page, 'admin');
  await page.getByText(texts.dashboard.periods.YEAR, { exact: true }).click();
  await page
    .getByRole('link', { name: /Pendiente$/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: texts.appointments.detail.title })).toBeVisible();
  await ready(page);
  await isAccessible(page);
  await page.getByRole('button', { name: texts.appointments.detail.changeStatus }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await isAccessible(page);
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: texts.appointments.detail.edit, exact: true }).click();
  await expect(page.getByRole('heading', { name: texts.appointments.editing.title })).toBeVisible();
  await ready(page);
  await isAccessible(page);
});

test('with the page at 200 % nothing is cut off sideways', async ({ page }) => {
  await signIn(page, 'admin');
  const { width, height } = page.viewportSize()!;
  // Enlarging the page halves its width; a phone enlarges only the text.
  if (width > 400) await page.setViewportSize({ width: width / 2, height: height / 2 });
  for (const path of ['/dashboard', '/clients', '/services/new', '/account']) {
    await page.goto(path);
    if (width <= 400) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await ready(page);
    await fitsTheWindow(page);
  }
});

test('books using only the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'It needs a keyboard.');
  const { appointments } = texts;
  const { booking } = appointments;

  /** Presses Tab until that control has the focus, as someone without a mouse would. */
  async function reach(name: string | RegExp) {
    for (let presses = 0; presses < 40; presses++) {
      await page.keyboard.press('Tab');
      const focused = page.locator(':focus');
      if (await focused.and(page.getByRole('link', { name })).count()) return;
      if (await focused.and(page.getByRole('button', { name })).count()) return;
      if (await focused.and(page.getByRole('textbox', { name })).count()) return;
    }
    throw new Error(`The keyboard does not reach ${name}`);
  }

  await signIn(page, 'client');
  await reach(appointments.book);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: booking.service })).toBeFocused();
  await reach(/^Corte clásico/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: booking.day })).toBeFocused();
  await reach(appointments.calendar.nextMonth);
  await page.keyboard.press('Enter');
  await reach(/ de [a-z]+$/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: booking.time })).toBeFocused();
  await reach(/[ap]\. m\.$/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: booking.description })).toBeFocused();
  await reach(booking.continue);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: booking.summary })).toBeFocused();
  await reach(booking.confirm);
  await page.keyboard.press('Enter');
  await expect(page.getByText(booking.successTitle)).toBeVisible();
});
