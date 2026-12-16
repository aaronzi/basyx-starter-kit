// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { watch } from 'vue';
import { basePath, introduction } from '@/i18n/routes';
import { useAppStore } from '@/stores/app';
import {
  canonicalStringify,
  CONFIG_QUERY_KEY,
  decodeConfigHash,
  encodeConfigHash,
  readConfigHashFromUrl,
  readConfigQueryValue,
  shouldWarnForLength,
} from '@/utils/configPersistence';

function canRestoreRoute(path: string): boolean {
  return path.startsWith('/get-started/');
}

function waitForHydrationFrame(): Promise<void> {
  return new Promise(resolve => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        resolve();
      });
    });
  });
}

export default defineNuxtPlugin(() => {
  const appStore = useAppStore();
  const router = useRouter();
  const route = useRoute();
  const nuxtApp = useNuxtApp();

  appStore.initializeStarterDefaults();

  const initialQueryEncoded = readConfigQueryValue(route.query[CONFIG_QUERY_KEY]);
  if (initialQueryEncoded) {
    const decoded = decodeConfigHash(initialQueryEncoded);
    if (decoded.error) {
      console.warn(`[config-persistence] ${decoded.error}`);
    } else if (decoded.payload) {
      appStore.applySerializableSnapshot(decoded.payload.state);
    }
  }

  if (import.meta.server) {
    return;
  }

  let lastCanonicalPayload = '';
  let debounceHandle: ReturnType<typeof setTimeout> | undefined;
  let hasWarnedForLongUrl = false;
  let hasBootstrapped = false;

  async function bootstrap(): Promise<void> {
    await waitForHydrationFrame();

    const initialHashEncoded = readConfigHashFromUrl(window.location.hash);
    if (!initialQueryEncoded && initialHashEncoded) {
      const decoded = decodeConfigHash(initialHashEncoded);
      if (decoded.error) {
        console.warn(`[config-persistence] ${decoded.error}`);
      } else if (decoded.payload) {
        appStore.applySerializableSnapshot(decoded.payload.state);
        await router.replace({
          path: canRestoreRoute(decoded.payload.route) ? decoded.payload.route : route.path,
          query: { ...route.query, [CONFIG_QUERY_KEY]: initialHashEncoded },
        });
      }
    } else if (initialQueryEncoded && window.location.hash) {
      await router.replace({ path: route.path, query: route.query });
    }

    const initialPayload = {
      route: basePath(route.path),
      state: appStore.createSerializableSnapshot(),
    };
    lastCanonicalPayload = canonicalStringify(initialPayload);
    hasBootstrapped = true;
  }

  const configReady = new Promise<void>(resolve => {
    nuxtApp.hook('app:mounted', () => bootstrap().finally(resolve));
  });

  watch(
    () => ({
      route: basePath(route.path),
      state: appStore.createSerializableSnapshot(),
    }),
    (payload, previous) => {
      if (!hasBootstrapped) {
        return;
      }

      if (
        !canRestoreRoute(payload.route) ||
        (payload.route === introduction && previous.route === '/')
      ) {
        clearTimeout(debounceHandle);
        lastCanonicalPayload = canonicalStringify(payload);
        return;
      }

      const canonicalPayload = canonicalStringify(payload);
      if (canonicalPayload === lastCanonicalPayload) {
        return;
      }

      lastCanonicalPayload = canonicalPayload;

      if (debounceHandle) {
        clearTimeout(debounceHandle);
      }

      debounceHandle = setTimeout(() => {
        // Update the active link along with the address bar. A query-only navigation drops aliases.
        const target = {
          path: route.path,
          query: { ...route.query, [CONFIG_QUERY_KEY]: encodeConfigHash(payload) },
        };
        if (
          import.meta.dev &&
          !hasWarnedForLongUrl &&
          shouldWarnForLength(router.resolve(target).href)
        ) {
          hasWarnedForLongUrl = true;
          console.warn('[config-persistence] Share URL is long and may not work in all contexts.');
        }
        void router.replace(target);
      }, 250);
    },
    { deep: true, flush: 'post' }
  );

  return { provide: { configReady } };
});
