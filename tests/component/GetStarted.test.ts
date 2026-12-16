// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { flushPromises, mount } from '@vue/test-utils';
import { vi } from 'vitest';
import { nextTick, reactive, toRefs } from 'vue';
import GetStarted from '@/pages/get-started.vue';

const route = reactive({ path: '/get-started/application' });
const display = reactive({ mdAndUp: false, lgAndUp: false, height: 800 });
vi.mock('vue-router', () => ({ useRoute: () => route }));
vi.mock('vuetify', async importOriginal => ({
  ...(await importOriginal<typeof import('vuetify')>()),
  useDisplay: () => toRefs(display),
}));

it('adapts navigation in place and keeps the same form and component tree', async () => {
  vi.stubGlobal('useSeoMeta', vi.fn());
  vi.stubGlobal('definePageMeta', vi.fn());
  const slot = { template: '<div><slot /></div>' };
  const wrapper = mount(GetStarted, {
    attachTo: document.body,
    global: {
      stubs: {
        'v-container': slot,
        'v-card': slot,
        'v-card-text': slot,
        'v-bottom-sheet': { template: '<div><slot name="activator" :props="{}" /><slot /></div>' },
        'v-btn': { template: '<button><slot /></button>' },
        'v-progress-linear': true,
        MenuList: { template: '<nav />' },
        NuxtPage: { template: '<input />' },
        ClientOnly: slot,
        OutputView: { template: '<div class="tree" role="treeitem" tabindex="-1" />' },
      },
    },
  });
  await nextTick();
  const tree = wrapper.get<HTMLElement>('.tree').element;
  await wrapper.get('input').setValue('example.org');
  expect(wrapper.text()).toContain('Step 2 of 15');
  for (const list of [wrapper.get('nav'), wrapper.get('.tree')]) {
    // Firefox otherwise puts the scrolling panel ahead of the list in the tab order.
    expect(list.element.parentElement?.closest('[tabindex="-1"]')).toBeTruthy();
    (document.activeElement as HTMLElement)?.blur();
    await list.trigger('keydown', { key: 'Tab' });
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
  }
  route.path = '/Get-Started/deployment/Additional-Services/';
  await nextTick();
  expect(wrapper.text()).toContain('Step 11 of 15');
  display.mdAndUp = true;
  await nextTick();
  expect(wrapper.find('nav').exists()).toBe(true);
  expect(wrapper.find('#components-button').exists()).toBe(true);
  display.lgAndUp = true;
  await nextTick();
  expect(wrapper.find('#components-button').exists()).toBe(false);
  expect(wrapper.get('aside .tree').element).toBe(tree);
  const output = wrapper.get('aside').element;
  output.scrollTop = 488;
  tree.focus();
  display.lgAndUp = false;
  await flushPromises();
  expect(document.activeElement).toBe(wrapper.get('#components-button').element);
  display.lgAndUp = true;
  await flushPromises();
  expect(document.activeElement).toBe(tree);
  expect(output.scrollTop).toBe(0);
  display.lgAndUp = display.mdAndUp = false;
  await nextTick();
  expect(wrapper.get('.wizard-nav .tree').element).toBe(tree);
  expect(wrapper.get('input').element.value).toBe('example.org');
  wrapper.unmount();
  vi.unstubAllGlobals();
});
