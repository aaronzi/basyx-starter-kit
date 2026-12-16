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
      <v-footer
        v-if="consent !== 'granted' && consent !== 'denied'"
        :key="mdAndUp ? 'fixed' : 'inline'"
        :app="mdAndUp"
        :order="1"
        tag="aside"
        :aria-label="t('consent.policy')"
        color="cardHeader"
        class="consent-bar border-t flex-grow-0 pa-0"
        :class="{ 'position-sticky': !mdAndUp }"
      >
        <v-container
          fluid
          max-width="1200"
          class="d-flex flex-wrap align-center justify-end ga-2 py-2 px-3 px-sm-6"
        >
          <div class="flex-grow-1 text-body-medium">
            <div>{{ t('consent.analytics') }}</div>
            <div>{{ t('consent.explanation') }}</div>
          </div>
          <v-btn variant="outlined" min-height="44" class="px-3" @click="consent = 'denied'">{{
            t('consent.decline')
          }}</v-btn>
          <v-btn
            variant="flat"
            min-height="44"
            color="grey-darken-3"
            class="px-3"
            @click="consent = 'granted'"
            >{{ t('consent.accept') }}</v-btn
          >
        </v-container>
      </v-footer>
    </template>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useDisplay, useLocale } from 'vuetify';
import { useTranslations } from '@/i18n/language';
import { CONFIG_QUERY_KEY } from '@/utils/configPersistence';
import { pageHead } from '@/utils/seo';

defineOptions({
  name: 'App',
});

const t = useTranslations();
const { current } = useLocale();
const { mdAndUp } = useDisplay();
const route = useRoute();
const { siteUrl } = useRuntimeConfig().public;
const { $consent: consent } = useNuxtApp();

useHead(() =>
  pageHead(siteUrl, route.path, Object.hasOwn(route.query, CONFIG_QUERY_KEY), current.value, t)
);
</script>

<style>
.consent-bar.position-sticky {
  bottom: var(--wizard-actions-height, 0px);
  z-index: 5;
}

/* Allow for wrapped consent text on phones, where the bar is outside the Vuetify layout. */
.v-main:has(+ .consent-bar) :focus-visible {
  scroll-margin-bottom: max(var(--v-layout-bottom), 10rem);
}

.v-input--disabled .v-input__details {
  opacity: 1;
}

.v-input:not(.v-input--error) .v-messages {
  color: rgb(var(--v-theme-normalText));
  opacity: 0.85;
}

.v-field .v-field-label {
  --v-medium-emphasis-opacity: 0.72;
}

div.v-switch__track {
  background-color: #424242 !important;
}

.setup-config-panels .v-expansion-panel-text__wrapper {
  padding-inline: 16px;
}
</style>
