/** Opens and handles the REAL app, with its real routes, as a person would. */
import { toast } from '@heroui/react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { appRoutes } from '@/app/routes';

type Name = string | RegExp;

let close = () => {};
afterEach(() => {
  close();
  // The notices of one test would still be on the screen of the next one.
  toast.clear();
});

/** As when a link is opened in a new tab: it is the first page of the history. */
export async function openRoute(url: string) {
  window.history.pushState(null, '', url);
  const router = createBrowserRouter(appRoutes);
  close = () => router.dispose();
  await act(async () => {
    render(<RouterProvider router={router} />);
  });
  return {
    path: () => router.state.location.pathname,
    /** The back button of the browser. */
    back: () =>
      act(async () => {
        const moved = new Promise((resolve) =>
          window.addEventListener('popstate', resolve, { once: true }),
        );
        window.history.back();
        await moved;
        // If a screen stays, the router undoes the change of address.
        await new Promise((resolve) => setTimeout(resolve, 20));
      }),
  };
}

const ROLES = ['button', 'link', 'radio', 'switch', 'gridcell'] as const;

/** Whatever can be pressed with that name. What a dialog covers does not count. */
export const queryControls = (name: Name) =>
  ROLES.flatMap((role) => screen.queryAllByRole(role, { name }));

export async function findControl(name: Name): Promise<HTMLElement> {
  return waitFor(() => {
    const [control] = queryControls(name);
    if (!control) throw new Error(`There is nothing to press called ${name}`);
    return control;
  });
}

export async function press(name: Name) {
  const control = await findControl(name);
  await act(async () => fireEvent.click(control));
}

export async function write(label: string, value: string) {
  const field = await screen.findByLabelText(label);
  await act(async () => fireEvent.change(field, { target: { value } }));
}
