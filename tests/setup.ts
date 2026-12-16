// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { config } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, vi } from 'vitest';
import { ref } from 'vue';
import { createVuetify } from 'vuetify';
import { messages } from '@/i18n/language';

beforeEach(() => {
  config.global.plugins = [createVuetify({ locale: { messages } })];
  setActivePinia(createPinia());
  vi.stubGlobal('useAsyncData', (_key: string, load: () => Promise<unknown[]>) => {
    const data = ref<unknown[]>([]);
    const error = ref();
    const result = { data, error };
    const pending = load().then(
      values => {
        data.value = values;
        return result;
      },
      cause => {
        error.value = cause;
        return result;
      }
    );
    return Object.assign(pending, result);
  });
});

vi.stubGlobal('scrollTo', vi.fn());
