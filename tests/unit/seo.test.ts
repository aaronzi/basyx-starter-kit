// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { existsSync } from 'node:fs';
import { createVuetify } from 'vuetify';
import { messages } from '@/i18n/language';
import {
  basePath,
  introduction,
  languageCodes,
  localizedPath,
  pathLanguage,
  publicPaths,
} from '@/i18n/routes';
import { pageHead } from '@/utils/seo';
import { wizardSteps } from '@/utils/wizardSteps';

const origin = 'https://basyx.org';

it.each(languageCodes)('gives both %s pages reciprocal links and localized previews', code => {
  const { locale } = createVuetify({ locale: { locale: code, messages } });
  for (const path of publicPaths) {
    const route = localizedPath(path, code);
    expect(pathLanguage(route)).toBe(code);
    expect(basePath(route + '/')).toBe(path);
    const head = pageHead(origin, route, false, code, key => locale.t('$vuetify.starter.' + key));
    const { title, description, preview } =
      path === '/' ? messages[code].starter.home : messages[code].starter.intro;
    const image = `/social/${path === '/' ? 'home' : 'setup'}-${code}.jpg`;
    expect(existsSync('public' + image)).toBe(true);
    expect(head.title).toContain(title);
    expect(head.meta).toEqual(
      expect.arrayContaining([
        { name: 'robots', content: 'index, follow' },
        { name: 'description', content: description },
        { property: 'og:title', content: head.title },
        { property: 'og:url', content: origin + route },
        { name: 'twitter:description', content: description },
        { property: 'og:image', content: origin + image },
        { name: 'twitter:image', content: origin + image },
        { property: 'og:image:alt', content: preview },
        { name: 'twitter:image:alt', content: preview },
      ])
    );
    expect(head.link).toEqual([
      { rel: 'canonical', href: origin + route },
      ...languageCodes.map(hreflang => ({
        rel: 'alternate',
        hreflang,
        href: origin + localizedPath(path, hreflang),
      })),
      { rel: 'alternate', hreflang: 'x-default', href: origin + localizedPath(path, 'en') },
    ]);
    expect(head.script).toHaveLength(1);
  }
});

it('excludes shared pages, configuration steps and legal notices from indexing', () => {
  for (const path of [
    ...publicPaths,
    ...wizardSteps.slice(1).map(step => step.path),
    '/impressum',
    '/datenschutz',
  ]) {
    const shared = publicPaths.includes(path);
    const head = pageHead(origin, path, shared, 'fr', key => key);
    expect(head.meta).toContainEqual({ name: 'robots', content: 'noindex, follow' });
    expect(head.link).toEqual([
      { rel: 'canonical', href: origin + (shared ? localizedPath(path, 'fr') : path) },
    ]);
    expect(head.script).toEqual([]);
  }
  expect(basePath('/ZH-HANS/Get-Started/Introduction/')).toBe(introduction);
});
