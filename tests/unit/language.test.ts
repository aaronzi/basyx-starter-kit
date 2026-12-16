// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { createVuetify } from 'vuetify';
import { browserLanguage, isLanguage, languages, messages } from '@/i18n/language';
import english from '@/i18n/locales/en.json';

describe('Starter Kit languages', () => {
  it.each([
    ['de-AT', 'de'],
    ['it-IT,fr-CA,en-US', 'fr'],
    ['en;q=0.3,es-MX;q=0.8', 'es'],
    ['de;q=0,ja-JP', 'ja'],
    ['zh-CN', 'zh-Hans'],
    ['zh-Hans-SG', 'zh-Hans'],
    ['NL-be', 'nl'],
    ['pt-BR,*', 'en'],
    ['', 'en'],
  ])('matches %s to %s', (preferences, expected) => {
    expect(browserLanguage(preferences)).toBe(expected);
  });

  it('only accepts menu languages as saved preferences', () => {
    expect(isLanguage('zh-Hans')).toBe(true);
    for (const value of ['constructor', 'de-DE', 'de-berlin', null, ['fr']]) {
      expect(isLanguage(value)).toBe(false);
    }
  });

  it.each(Object.keys(languages))('renders every message and placeholder in %s', code => {
    if (!isLanguage(code)) throw new Error(code);
    const { locale } = createVuetify({ locale: { locale: code, messages } });
    for (const [section, entries] of Object.entries(english)) {
      const translated: Record<string, string> =
        messages[code].starter[section as keyof typeof english];
      expect(Object.keys(translated).sort()).toEqual(Object.keys(entries).sort());
      for (const [name, source] of Object.entries(entries)) {
        const key = `$vuetify.starter.${section}.${name}`;
        const value = translated[name]!;
        expect(value.trim(), key).not.toBe('');
        expect(value.match(/\{\d+\}/g), key).toEqual(source.match(/\{\d+\}/g));
        expect(locale.t(key, 'one', 'two'), key).toBe(
          value.replace('{0}', 'one').replace('{1}', 'two')
        );
      }
    }
  });
});
