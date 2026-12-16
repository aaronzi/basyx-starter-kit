// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { shallowMount } from '@vue/test-utils';
import MenuList from '@/components/MenuList.vue';

describe('MenuList component', () => {
  it('numbers the steps, identifies the current route and emits a selection', async () => {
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

    const links = wrapper.findAll('a');
    expect(links).toHaveLength(15);
    expect(wrapper.get('[aria-current="step"]').text()).toBe('1Introduction');
    expect(links[14]!.attributes('href')).toBe('/get-started/download');
    await links[14]!.trigger('click.prevent');
    expect(wrapper.emitted('select')).toHaveLength(1);
    const text = wrapper.text();

    expect(text).toContain('Introduction');
    expect(text).toContain('Application');
    expect(text).toContain('BaSyx Runtime');
    expect(text).toContain('History and Audit');
    expect(text).toContain('Eventing');
    expect(text).toContain('Corporate Design');
    expect(text).toContain('Logging and Telemetry');
    expect(text).toContain('Access Control');
  });
});
