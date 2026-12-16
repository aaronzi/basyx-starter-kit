// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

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

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && Object.hasOwn(languages, value);
}

export const languageCodes = Object.keys(languages) as Language[];
export const introduction = '/get-started/introduction';
export const publicPaths = ['/', introduction];

export function localizedPath(path: string, language: string): string {
  return '/' + language + (path === '/' ? '' : path);
}

export function pathLanguage(path: string): Language | undefined {
  const prefix = path.split('/')[1]?.toLowerCase();
  return languageCodes.find(code => code.toLowerCase() === prefix);
}

export function basePath(path: string): string {
  const language = pathLanguage(path);
  return (
    (language ? path.slice(language.length + 1) : path).toLowerCase().replace(/\/$/, '') || '/'
  );
}
