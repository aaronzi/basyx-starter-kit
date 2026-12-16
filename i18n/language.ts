// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { useLocale } from 'vuetify';
import { de, en, es, fr, ja, nl, zhHans } from 'vuetify/locale';
import german from './locales/de.json';
import english from './locales/en.json';
import spanish from './locales/es.json';
import french from './locales/fr.json';
import japanese from './locales/ja.json';
import dutch from './locales/nl.json';
import chinese from './locales/zh-Hans.json';

export const languages = {
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  'zh-Hans': '简体中文',
  ja: '日本語',
  nl: 'Nederlands',
};

export type Language = keyof typeof languages;

// Keep language changes available offline while a wizard is open.
export const messages = {
  en: { ...en, starter: english },
  de: { ...de, starter: german },
  fr: { ...fr, starter: french },
  es: { ...es, starter: spanish },
  'zh-Hans': { ...zhHans, starter: chinese },
  ja: { ...ja, starter: japanese },
  nl: { ...nl, starter: dutch },
} satisfies Record<Language, { starter: typeof english } & typeof en>;

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && Object.hasOwn(languages, value);
}

export function browserLanguage(preferences: string): Language {
  const candidates = preferences.split(',').map(entry => {
    const [tag, weight = '1'] = entry
      .trim()
      .toLowerCase()
      .split(/\s*;\s*q=/);
    const base = tag?.split('-')[0];
    return { language: base === 'zh' ? 'zh-Hans' : base, weight: Number(weight) };
  });
  const selected = candidates
    .filter(candidate => candidate.weight > 0 && candidate.weight <= 1)
    .sort((a, b) => b.weight - a.weight)
    .map(candidate => candidate.language)
    .find(isLanguage);
  return selected ?? 'en';
}

type Messages = typeof english;
type MessageKey = {
  [Group in keyof Messages]: `${Group}.${keyof Messages[Group] & string}`;
}[keyof Messages];

export function useTranslations() {
  const { t } = useLocale();
  return (key: MessageKey, ...params: string[]) => t(`$vuetify.starter.${key}`, ...params);
}
