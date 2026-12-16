<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <NuxtLayout style="min-height: 100vh" class="bg-background">
    <template #default>
      <v-app>
        <NuxtPage />
      </v-app>
    </template>
    <template #consent>
      <!-- Cookies Panel -->
      <v-sheet v-if="showConsent" color="cardHeader" class="border-b">
        <v-container
          fluid
          max-width="1200"
          class="d-flex flex-wrap align-center justify-end ga-2 py-2 px-3 px-sm-6"
        >
          <div class="flex-grow-1 text-body-medium">
            <div>{{ t('consent.analytics') }}</div>
            <div>{{ t('consent.explanation') }}</div>
          </div>
          <v-btn variant="outlined" min-height="44" class="px-3" @click="acceptConsent(false)">{{
            t('consent.decline')
          }}</v-btn>
          <v-btn
            variant="flat"
            min-height="44"
            color="grey-darken-3"
            class="px-3"
            @click="acceptConsent(true)"
            >{{ t('consent.accept') }}</v-btn
          >
        </v-container>
      </v-sheet>
    </template>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useLocale } from 'vuetify';
import { useTranslations } from '@/i18n/language';

defineOptions({
  name: 'App',
});

const t = useTranslations();
const { current } = useLocale();
// Set up SEO meta tags
useSeoMeta({
  title: 'Eclipse BaSyx™',
  ogTitle: 'Eclipse BaSyx™',
  description:
    'Discover Eclipse BaSyx, the leading Digital Twin middleware for industry 4.0 Asset Administration Shells. Access detailed documentation or use the BaSyx Starter Kit to easily configure your own BaSyx setup.',
  ogDescription:
    'Discover Eclipse BaSyx, the leading Digital Twin middleware for industry 4.0 Asset Administration Shells. Access detailed documentation or use the BaSyx Starter Kit to easily configure your own BaSyx setup.',
  ogImage: 'https://basyx.org/Dataspace.jpg',
  ogType: 'website',
  ogSiteName: 'Eclipse BaSyx™',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Eclipse BaSyx™',
  twitterDescription:
    'Discover Eclipse BaSyx, the leading Digital Twin middleware for industry 4.0 Asset Administration Shells.',
  twitterImage: 'https://basyx.org/Dataspace.jpg',
});

const route = useRoute();
const requestUrl = useRequestURL();
const runtimeConfig = useRuntimeConfig();
const { gtag } = useGtag();

const canonicalUrl = computed(() => {
  const configuredSiteUrl = runtimeConfig.public.siteUrl?.trim();
  const siteUrlRaw = configuredSiteUrl || requestUrl.origin || 'https://basyx.org';
  const normalizedBase = siteUrlRaw.endsWith('/') ? siteUrlRaw : `${siteUrlRaw}/`;
  return new URL(route.path.replace(/^\//, ''), normalizedBase).toString();
});

useHead(() => ({
  htmlAttrs: { lang: current.value },
  link: [{ rel: 'canonical', href: canonicalUrl.value }],
  meta: [{ property: 'og:url', content: canonicalUrl.value }],
}));

// Cookie consent management
const consentCookie = useCookie('consent', { maxAge: 31536000 }); // 1 year

const showConsent = ref(consentCookie.value !== 'granted' && consentCookie.value !== 'denied');

function acceptConsent(consent: boolean): void {
  showConsent.value = false;

  if (typeof gtag === 'function') {
    if (!consent) {
      gtag('consent', 'update', {
        ad_storage: 'denied',
        analytics_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
      document.cookie = 'consent=denied; max-age=31536000'; // 1 year
    } else {
      gtag('consent', 'update', {
        ad_storage: 'granted',
        analytics_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
      });
      document.cookie = 'consent=granted; max-age=31536000'; // 1 year
    }
  }
}
</script>

<style>
div.v-switch__track {
  background-color: #424242 !important;
}

.setup-config-panels .v-expansion-panel-text__wrapper {
  padding-inline: 16px;
}
</style>
