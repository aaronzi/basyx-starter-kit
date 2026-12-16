// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { mount } from '@vue/test-utils';
import { vi } from 'vitest';
import { ref } from 'vue';
import App from '@/app.vue';
import DefaultLayout from '@/layouts/default.vue';

it.each([
  ['Accept', 'granted'],
  ['Decline', 'denied'],
])('shows consent between the page and footer until the user chooses %s', async (label, choice) => {
  const consent = ref<string>();
  vi.stubGlobal('useNuxtApp', () => ({ $consent: consent }));
  vi.stubGlobal('useRuntimeConfig', () => ({ public: { siteUrl: 'https://basyx.org' } }));
  vi.stubGlobal('useRoute', () => ({ path: '/', query: {} }));
  vi.stubGlobal('useHead', vi.fn());
  const slot = { template: '<div><slot /></div>' };
  const wrapper = mount(App, {
    global: {
      components: { NuxtLayout: DefaultLayout },
      stubs: {
        AppBar: true,
        NuxtPage: true,
        AppFooter: { template: '<footer />' },
        'v-layout': slot,
        'v-main': { template: '<main><slot /></main>' },
        'v-footer': { template: '<aside><slot /></aside>' },
        'v-container': slot,
        'v-btn': { template: '<button><slot /></button>' },
      },
    },
  });
  expect(wrapper.find('main + aside + footer').exists()).toBe(true);
  await wrapper
    .findAll('aside button')
    .find(button => button.text() === label)!
    .trigger('click');
  expect(consent.value).toBe(choice);
  expect(wrapper.find('aside').exists()).toBe(false);
  wrapper.unmount();
  vi.unstubAllGlobals();
});
