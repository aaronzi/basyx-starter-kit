// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import type { NuxtApp } from '#app';
import { vi } from 'vitest';
import { effectScope, nextTick, ref, watch } from 'vue';

it('ignores legacy scoped grants after a site-wide refusal and reload', async () => {
  const initialize = vi.fn();
  const gtag = vi.fn();
  const siteChoice = ref<string>();
  const legacy = ref('granted');
  vi.stubGlobal('defineNuxtPlugin', (plugin: unknown) => plugin);
  vi.stubGlobal('useGtag', () => ({ initialize, gtag }));
  vi.stubGlobal('watch', watch);
  vi.stubGlobal('useCookie', (name: string, options: { path: string }) => {
    expect(options.path).toBe('/');
    return name === 'consent' ? legacy : siteChoice;
  });
  const app = { runWithContext: (callback: () => void) => callback() } as NuxtApp;
  const initial = effectScope();
  const reload = effectScope();
  try {
    const { default: plugin } = await import('@/plugins/consent');
    await initial.run(() => plugin(app));
    siteChoice.value = 'denied';
    await nextTick();
    initial.stop();
    await reload.run(() => plugin(app));
    expect(initialize).not.toHaveBeenCalled();
    expect(gtag).toHaveBeenLastCalledWith(
      'consent',
      'update',
      expect.objectContaining({ analytics_storage: 'denied' })
    );
    siteChoice.value = 'granted';
    await nextTick();
    expect(initialize).toHaveBeenCalledOnce();
  } finally {
    initial.stop();
    reload.stop();
    vi.unstubAllGlobals();
  }
});
