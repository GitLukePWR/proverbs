/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type UserConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { checkPaymentsEnv } from './build/paymentsEnv.ts';
import { serviceWorkerPlugin } from './build/serviceWorkerPlugin.ts';

// A relative base ('./') lets the same build run from a GitHub Pages project
// sub-path (https://<user>.github.io/<repo>/), from the domain root, and later
// from inside a Capacitor iOS shell. Routing uses hash URLs, so no server
// rewrites are needed. Override with BASE_PATH if you ever need an absolute base.
const config: UserConfig = {
  base: process.env.BASE_PATH ?? './',
  plugins: [react(), tailwindcss(), serviceWorkerPlugin({ source: 'src/platform/sw.js' })],
  build: {
    rolldownOptions: {
      output: {
        // React and the router change rarely, so they get their own file that
        // browsers can keep cached across Wize releases.
        codeSplitting: {
          groups: [{ name: 'vendor', test: /[\\/]node_modules[\\/](react|react-dom|react-router|scheduler|cookie|set-cookie-parser)[\\/]/ }],
        },
      },
    },
  },
  test: {
    projects: [
      // Pure logic and build helpers run in Node.
      { extends: true, test: { name: 'unit', environment: 'node', include: ['src/**/*.test.ts', 'build/**/*.test.ts'] } },
      // Components run in a simulated browser with Testing Library.
      {
        extends: true,
        test: { name: 'component', environment: 'jsdom', include: ['src/**/*.test.tsx'], setupFiles: ['./src/test/setup.ts'] },
      },
    ],
  },
};

export default defineConfig(({ command, mode }) => {
  // Payments: only `mock` or a fully configured `stripe` can be built (build/paymentsEnv.ts).
  if (command === 'build') checkPaymentsEnv(loadEnv(mode, process.cwd(), 'VITE_'));
  return config;
});
