// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import type { Head } from '@unhead/vue';
import type { useTranslations } from '../i18n/language';
import { basePath, introduction, languageCodes, localizedPath, publicPaths } from '../i18n/routes';
import { wizardSteps } from './wizardSteps';

const name = 'Eclipse BaSyx Starter Kit';

function pageText(path: string, t: ReturnType<typeof useTranslations>): [string, string] {
  if (path === '/') return [`Eclipse BaSyx | ${t('home.title')}`, t('home.description')];
  if (path === introduction) return [`${t('intro.title')} | Starter Kit`, t('intro.description')];
  if (path === '/impressum')
    return [`Impressum | ${name}`, 'Kontakt und Anbieter des Eclipse BaSyx Starter Kits.'];
  if (path === '/datenschutz')
    return [
      `Datenschutzerklärung | ${name}`,
      'Informationen zum Datenschutz beim Eclipse BaSyx Starter Kit.',
    ];
  const step = wizardSteps.find(step => step.path === path);
  const title = t(step?.title ?? 'nav.getStarted');
  return [`${title} | ${name}`, t('intro.stepDescription', title)];
}

export function pageHead(
  siteUrl: string,
  routePath: string,
  shared: boolean,
  language: string,
  t: ReturnType<typeof useTranslations>
): Head {
  const { origin } = new URL(siteUrl);
  const path = basePath(routePath);
  const localized = publicPaths.includes(path);
  const indexable = localized && !shared;
  const url = origin + (localized ? localizedPath(path, language) : path);
  const image = `${origin}/social/${path === '/' ? 'home' : 'setup'}-${language}.jpg`;
  const alt = t(path === '/' ? 'home.preview' : 'intro.preview');
  const [title, description] = pageText(path, t);
  const lang = path === '/impressum' || path === '/datenschutz' ? 'de' : language;

  return {
    title,
    htmlAttrs: { lang },
    link: [
      { rel: 'canonical', href: url },
      ...(indexable
        ? [...languageCodes, 'x-default'].map(hreflang => ({
            rel: 'alternate' as const,
            hreflang,
            href: origin + localizedPath(path, hreflang === 'x-default' ? 'en' : hreflang),
          }))
        : []),
    ],
    meta: [
      { name: 'description', content: description },
      { name: 'robots', content: indexable ? 'index, follow' : 'noindex, follow' },
      { property: 'og:site_name', content: name },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: url },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image },
      { property: 'og:image:alt', content: alt },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: alt },
    ],
    script: indexable
      ? [
          {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': path === '/' ? 'WebSite' : 'WebApplication',
              name,
              url: path === '/' ? origin + '/' : url,
              image,
              description,
              inLanguage: lang,
            }),
          },
        ]
      : [],
  };
}
