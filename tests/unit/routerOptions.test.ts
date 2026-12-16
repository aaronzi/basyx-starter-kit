// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import type { RouteLocationNormalized } from 'vue-router';
import routerOptions from '@/app/router.options';

it('keeps the form in view when cfg changes and resets scroll for a new step', () => {
  const from = { path: '/get-started/application', hash: '' } as RouteLocationNormalized;
  const edited = { ...from, query: { cfg: 'v1.updated' } };
  const next = { ...from, path: '/get-started/behaviour/runtime' };
  const saved = { left: 0, top: 420 };
  expect(routerOptions.scrollBehavior!(edited, from, null)).toBe(false);
  expect(routerOptions.scrollBehavior!(next, edited, null)).toEqual({ left: 0, top: 0 });
  expect(routerOptions.scrollBehavior!(edited, from, saved)).toEqual(saved);
});
