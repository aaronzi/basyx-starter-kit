// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import type { NuxtApp } from '#app';
import { vi } from 'vitest';
import { computed, createApp, reactive, ref, watch } from 'vue';

it('keeps the saved preference on a direct visit and preserves cfg when switching languages', async () => {
  const preference = ref('fr');
  const route = reactive({
    path: '/de/get-started/introduction',
    query: { cfg: 'v1.example' },
    hash: '#section',
  });
  const replace = vi.fn();
  vi.stubGlobal('defineNuxtPlugin', (plugin: unknown) => plugin);
  vi.stubGlobal('useCookie', () => preference);
  vi.stubGlobal('useState', () => ref('en'));
  vi.stubGlobal('useRoute', () => route);
  vi.stubGlobal('useRouter', () => ({ replace }));
  vi.stubGlobal('ref', ref);
  vi.stubGlobal('watch', watch);
  vi.stubGlobal('computed', computed);
  try {
    const { default: plugin } = await import('@/plugins/vuetify');
    const result = await plugin({ vueApp: createApp({}) } as NuxtApp);
    const selection = result?.provide?.language;
    expect(selection?.value).toBe('de');
    expect(preference.value).toBe('fr');
    expect(replace).not.toHaveBeenCalled();
    selection!.value = 'nl';
    expect(preference.value).toBe('nl');
    expect(replace).toHaveBeenCalledWith({
      path: '/nl/get-started/introduction',
      query: { cfg: 'v1.example' },
      hash: '#section',
      force: true,
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
