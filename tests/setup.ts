// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { config } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, vi } from 'vitest';
import { createVuetify } from 'vuetify';
import { messages } from '@/i18n/language';

beforeEach(() => {
  config.global.plugins = [createVuetify({ locale: { messages } })];
  setActivePinia(createPinia());
});

vi.stubGlobal('scrollTo', vi.fn());
