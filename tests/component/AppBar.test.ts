// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { shallowMount } from '@vue/test-utils';
import { vi } from 'vitest';
import { ref } from 'vue';
import AppBar from '@/components/AppBar.vue';
import { type Language, languages } from '@/i18n/language';

it('offers each language by its own name and lets users resume browser detection', async () => {
  const preference = ref<Language | null>(null);
  vi.stubGlobal('useNuxtApp', () => ({ $language: preference }));
  const slot = { template: '<div><slot /></div>' };
  const wrapper = shallowMount(AppBar, {
    global: {
      stubs: {
        'v-app-bar': slot,
        'v-container': slot,
        'v-menu': slot,
        'v-list': slot,
        'v-list-item': {
          props: ['title', 'active'],
          template: '<button :aria-pressed="active">{{ title }}</button>',
        },
        'v-divider': true,
        'v-img': true,
        'v-spacer': true,
        'v-btn': { template: '<a><slot /></a>' },
        Theme: true,
      },
    },
  });
  const logo = wrapper.get('a[to="/en"]');
  expect(logo.attributes('active')).toBe('false');
  const items = wrapper.findAll('button');
  expect(items.map(item => item.text())).toEqual(['Browser language', ...Object.values(languages)]);
  const japanese = wrapper.get('button[lang="ja"]');
  await japanese.trigger('click');
  expect(preference.value).toBe('ja');
  expect(japanese.attributes('aria-pressed')).toBe('true');
  await items[0]!.trigger('click');
  expect(preference.value).toBeNull();
  wrapper.unmount();
  vi.unstubAllGlobals();
});
