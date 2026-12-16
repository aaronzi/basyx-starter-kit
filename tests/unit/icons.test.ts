// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { globSync, readFileSync } from 'node:fs';
import { camelize } from 'vue';
import * as icons from '@/utils/icons';

it('includes an SVG for every named Material Design icon used by the app', () => {
  for (const file of globSync(['app.vue', '{components,pages,stores,utils}/**/*.{vue,ts}'])) {
    const names = readFileSync(file, 'utf8').match(/mdi-[a-z0-9-]+/g) ?? [];
    for (const name of names) {
      expect(icons, file + ' uses ' + name).toHaveProperty(camelize(name));
    }
  }
});
