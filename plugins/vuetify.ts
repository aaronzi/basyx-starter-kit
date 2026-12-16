// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import 'vuetify/styles';
import { camelize, h } from 'vue';
import { createVuetify, type IconProps } from 'vuetify';
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg';
import { browserLanguage, isLanguage, type Language, messages } from '@/i18n/language';
import { basePath, localizedPath, pathLanguage, publicPaths } from '@/i18n/routes';
import * as icons from '@/utils/icons';

export default defineNuxtPlugin(app => {
  const preference = useCookie<Language | null>('language', { maxAge: 31536000, sameSite: 'lax' });
  const detected = useState('browser-language', () =>
    browserLanguage(useRequestHeader('accept-language') || '')
  );
  const route = useRoute();
  const router = useRouter();
  // Carry a direct link's language into the wizard without changing the saved preference.
  const explicit = ref(pathLanguage(route.path));
  watch(
    () => route.path,
    path => {
      if (publicPaths.includes(basePath(path))) explicit.value = pathLanguage(path);
    }
  );
  const language = computed(
    () => explicit.value ?? (isLanguage(preference.value) ? preference.value : detected.value)
  );
  const selection = computed({
    get: () => explicit.value ?? preference.value,
    set: (code: Language | null) => {
      preference.value = code;
      explicit.value = undefined;
      const path = basePath(route.path);
      if (publicPaths.includes(path)) {
        // Vue Router treats aliases as the same destination.
        void router.replace({
          path: code ? localizedPath(path, code) : path,
          query: route.query,
          hash: route.hash,
          force: true,
        });
      }
    },
  });
  const vuetify = createVuetify({
    ssr: true,
    locale: { locale: language.value, messages },
    icons: {
      defaultSet: 'starter',
      aliases,
      sets: {
        starter: {
          component: (props: IconProps) => {
            const key = camelize(String(props.icon)) as keyof typeof icons;
            return h(mdi.component, { ...props, icon: icons[key] });
          },
        },
      },
    },
    display: {
      thresholds: {
        xs: 0,
        sm: 600,
        md: 960,
        lg: 1280,
        xl: 1920,
        xxl: 2560,
      },
    },
    theme: {
      defaultTheme: 'light',
      themes: {
        light: {
          dark: false,
          colors: {
            primary: '#006a9c',
            success: '#247139',
            wizardLink: '#006a9c',
            title: '#009ee2',
            header: '#303030',
            subheader: '#707070',
            normalText: '#303030',
            buttonText: '#FFFFFF',
            card: '#F6F6F6',
            cardHeader: '#F2F2F2',
            tableOdd: '#E1E1E1',
            tableEven: '#F5F5F5',
            background: '#FFFFFF',
            alertCard: '#F9F9F9',
            appBar: '#FFFFFF',
            footer: '#F2F2F2',
            footerText: '#303030',
            gradientStart: '#00FFC8',
            gradientEnd: '#347921',
            bronze: '#CD7F32',
            silver: '#ffffff',
            gold: '#ffbf00',
            cardInverse: '#212121',
            dataspaceFooter: '#FAFAFA',
          },
        },
        dark: {
          dark: true,
          colors: {
            primary: '#009ee2',
            wizardLink: '#71d2ff',
            title: '#FFFFFF',
            header: '#E1E1E1',
            subheader: '#9B9B9B',
            normalText: '#E1E1E1',
            buttonText: '#212121',
            card: '#212121',
            cardHeader: '#272727',
            tableOdd: '#272727',
            tableEven: '#212121',
            background: '#1A1A1A',
            alertCard: '#242424',
            appBar: '#1A1A1A',
            footer: '#212121',
            footerText: '#E1E1E1',
            gradientStart: '#00FFC8',
            gradientEnd: '#DDFF00',
            bronze: '#CD7F32',
            silver: '#ffffff',
            gold: '#FFD700',
            cardInverse: '#F6F6F6',
            dataspaceFooter: '#161616',
          },
        },
      },
    },
  });
  app.vueApp.use(vuetify);

  if (import.meta.client) {
    app.hook('app:mounted', () => {
      detected.value = browserLanguage(navigator.languages.join(',') || navigator.language);
    });
    watch(language, next => {
      vuetify.locale.current.value = next;
    });
  }
  return { provide: { language: selection } };
});
