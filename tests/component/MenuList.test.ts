// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { shallowMount } from '@vue/test-utils';
import { vi } from 'vitest';
import MenuList from '@/components/MenuList.vue';
import * as router from '../mocks/vue-router';

describe('MenuList component', () => {
  it.each([
    ['/de/get-started/introduction', '1Introduction'],
    ['/get-started/application', '2Application'],
  ])('keeps the active step and its configuration at %s', async (path, title) => {
    const shared = path + '?cfg=v1.example';
    vi.spyOn(router, 'useRoute').mockReturnValue({
      path,
      fullPath: shared,
      query: { cfg: 'v1.example' },
    });
    const wrapper = shallowMount(MenuList, {
      global: {
        stubs: {
          'v-list': { template: '<div><slot /></div>' },
          'v-list-subheader': { template: '<div><slot /></div>' },
          'v-list-item': {
            props: ['title', 'to'],
            template: '<a :href="to"><slot name="prepend" />{{ title }}</a>',
          },
        },
      },
    });

    expect(wrapper.attributes('role')).toBe('navigation');
    const links = wrapper.findAll('a');
    expect(links).toHaveLength(16);
    const active = wrapper.get('[aria-current="step"]');
    expect(active.text()).toBe(title);
    expect(active.attributes('href')).toBe(shared);
    expect(links[15]!.attributes('href')).toBe('/get-started/download');
    await links[15]!.trigger('click.prevent');
    expect(wrapper.emitted('select')).toHaveLength(1);
    const text = wrapper.text();

    expect(text).toContain('Introduction');
    expect(text).toContain('Application');
    expect(text).toContain('BaSyx Runtime');
    expect(text).toContain('History and Audit');
    expect(text).toContain('Eventing');
    expect(text).toContain('Asset Connections');
    expect(text).toContain('Corporate Design');
    expect(text).toContain('Logging and Telemetry');
    expect(text).toContain('Access Control');
  });
});
