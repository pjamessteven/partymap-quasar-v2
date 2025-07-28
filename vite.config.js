import { defineConfig } from 'vite';
import { sentryVitePlugin } from '@sentry/vite-plugin';

export default defineConfig({
  build: {
    sourcemap: true, // Source map generation must be turned on
  },
  plugins: [
    // Put the Sentry vite plugin after all other plugins
    sentryVitePlugin({
      authToken: process.env.SENTRY_AUTH_TOKEN,
      org: 'partymap',
      project: 'javascript-vue',
    }),
    vueDevTools(),
  ],
  resolve: {
    preserveSymlinks: true,
    alias: {
      'vue-i18n': 'vue-i18n/index', // Use the CJS-compatible entry
    },
  },
});
