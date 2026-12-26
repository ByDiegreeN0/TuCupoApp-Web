import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * What the published page may load. It limits the damage if someone manages to inject code:
 * only our own scripts run, and data only travels to our backend.
 * It goes in the HTML so that it works in any hosting, not only in our Docker image.
 */
function contentSecurityPolicy(apiUrl: string | undefined): Plugin {
  const api = apiUrl ? new URL(apiUrl).origin : '';
  const policy = [
    "default-src 'none'",
    "script-src 'self'",
    // Libraries write positions and sizes in the style attribute.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    `img-src 'self' data: blob: https: ${api}`.trim(),
    // blob: reads the picture that the person has just chosen, to upload it.
    `connect-src 'self' blob: ${api}`.trim(),
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  };
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const usesBackend = env.VITE_DATA_SOURCE === 'api';
  if (command === 'build') {
    // It fails here and not in the browser of whoever opens the published app.
    if (!usesBackend && env.VITE_DATA_SOURCE !== 'mock') {
      throw new Error('Set VITE_DATA_SOURCE to "mock" or "api" to build the app. See .env.example');
    }
    if (usesBackend && !env.VITE_API_URL) {
      throw new Error('Set VITE_API_URL with the address of the backend. See .env.example');
    }
  }

  return {
    plugins: [react(), tailwindcss(), contentSecurityPolicy(usesBackend ? env.VITE_API_URL : '')],
    resolve: {
      alias: [
        // The made-up data never travels in an app that uses the real backend.
        ...(command === 'build' && usesBackend
          ? [{ find: /^@\/mock-server$/, replacement: here('./src/mock-server/absent.ts') }]
          : []),
        { find: '@', replacement: here('./src') },
      ],
    },
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
    test: {
      globals: true,
      environment: 'jsdom',
      env: {
        // The app must show Bogotá time no matter where the computer is.
        TZ: 'Asia/Tokyo',
        // The tests never reach a real backend, whatever .env says.
        VITE_DATA_SOURCE: 'mock',
      },
      testTimeout: 20_000,
      css: false,
      projects: [
        // Rules and data: they do not draw anything, so they start faster.
        {
          extends: true,
          test: { name: 'logic', include: ['src/**/*.test.ts', 'tools/**/*.test.js'] },
        },
        {
          extends: true,
          test: {
            name: 'screens',
            include: ['src/**/*.test.tsx'],
            setupFiles: ['./src/shared/testing/setup.ts'],
          },
        },
      ],
    },
  };
});
