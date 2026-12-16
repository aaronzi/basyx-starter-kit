// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

// https://nuxt.com/docs/api/configuration/nuxt-config
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify';
import { languageCodes, localizedPath, publicPaths } from './i18n/routes';

export default defineNuxtConfig({
  compatibilityDate: '2024-04-03',
  devtools: { enabled: true },
  nitro: { compressPublicAssets: true },
  experimental: {
    writeEarlyHints: false,
  },
  build: {
    transpile: ['vuetify'],
  },
  modules: [
    'nuxt-gtag',
    '@pinia/nuxt',
    '@nuxt/eslint',
    (_options, nuxt) => {
      nuxt.hooks.hook('vite:extendConfig', config => {
        // @ts-expect-error: 'config.plugins' may not be typed correctly in Nuxt hook context, but vuetify plugin needs to be added here.
        config.plugins.push(vuetify({ autoImport: true }));
      });
    },
  ],
  gtag: {
    initMode: 'manual',
    id: 'G-JRF51QQK43',
    config: {
      anonymize_ip: true,
      send_page_view: true,
      page_title: 'BaSyx Starter Kit',
    },
    initCommands: [
      [
        'consent',
        'default',
        {
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          analytics_storage: 'denied',
        },
      ],
    ],
  },
  runtimeConfig: {
    public: {
      siteUrl: 'https://basyx.org',
    },
  },
  app: {
    head: {
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1.0',
      meta: [{ name: 'application-name', content: 'Eclipse BaSyx Starter Kit' }],
    },
  },
  hooks: {
    'build:manifest'(manifest) {
      // Keep optional editors, their workers and ZIP generation out of SSR prefetch hints.
      for (const chunk of Object.values(manifest)) {
        if (chunk.dynamicImports) {
          chunk.dynamicImports = chunk.dynamicImports.filter(
            id => !id.includes('monacoRuntime') && !id.includes('jszip')
          );
        }
      }
    },
    'pages:extend'(pages) {
      for (const page of pages) {
        for (const route of [page, ...(page.children ?? [])]) {
          const path = route === page ? page.path : page.path + '/' + route.path;
          if (publicPaths.includes(path)) {
            route.alias = languageCodes.map(code => localizedPath(path, code));
          }
        }
      }
    },
  },
  vite: {
    vue: {
      template: {
        transformAssetUrls,
      },
    },
  },
});
