<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-4 text-header">{{ t('nav.introduction') }}</h1>
    <v-alert color="alertCard" class="mb-4">
      <v-row align="center" density="compact">
        <v-col cols="auto" class="pr-0">
          <v-icon color="subheader">mdi-alert-circle-outline</v-icon>
        </v-col>
        <v-col>
          <div class="font-weight-medium text-header">{{ t('intro.interactive') }}</div>
        </v-col>
      </v-row>
      <ul class="ps-5 mt-2">
        <li class="font-weight-medium text-subheader">
          {{ t('intro.migration') }}
          <a
            class="text-primary"
            style="text-decoration: none"
            href="mailto:basyx-dev@eclipse.org"
            >{{ t('intro.mail') }}</a>.
        </li>
        <li class="font-weight-medium text-subheader">{{ t('intro.welcome') }}</li>
      </ul>
    </v-alert>
    <ContactUs class="mt-3" />
    <v-divider class="my-5 my-sm-6" />
    <h2 class="text-header">BaSyx Starter Kit</h2>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('intro.description') }}</p>
    <v-card-actions class="wizard-actions px-0 mb-4 justify-center">
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-rocket-launch"
        size="large"
        to="/get-started/application"
        >{{ t('intro.start') }}</v-btn
      >
    </v-card-actions>
    <v-divider class="my-5 my-sm-6" />
    <!-- What is BaSyx -->
    <h2 class="text-header">{{ t('intro.what') }}</h2>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('intro.framework') }}</p>
    <p class="text-normalText mt-3 mb-2 text-subtitle-1">
      {{ t('intro.interoperability') }}
      <a
        class="text-primary"
        style="text-decoration: none"
        href="https://industrialdigitaltwin.org/en/content-hub/aasspecifications"
        target="_blank"
        >{{ t('intro.aas') }}</a>{{ t('intro.aasHint') }}
    </p>
    <v-divider class="my-5 my-sm-6" />
    <!-- Off the Shelf Components -->
    <h2 class="text-header">{{ t('intro.components') }}</h2>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">
      {{ t('intro.componentsHint') }}
      <a
        class="text-primary"
        style="text-decoration: none"
        href="https://hub.docker.com/u/eclipsebasyx"
        target="_blank"
        >Docker Hub</a
      >{{ t('intro.customise') }}
    </p>
    <p class="text-normalText mt-3 mb-4 text-subtitle-1">{{ t('intro.portable') }}</p>
    <h2 class="text-header">{{ t('intro.prerequisites') }}</h2>
    <v-alert color="primary" variant="outlined" class="bg-alertCard my-4">
      <v-row align="center" density="compact">
        <v-col cols="auto" class="pr-0">
          <v-icon color="primary">mdi-alert-circle-outline</v-icon>
        </v-col>
        <v-col>
          <div class="font-weight-medium text-header">{{ t('intro.required') }}</div>
        </v-col>
      </v-row>
      <p class="text-subheader font-weight-medium ms-0 ms-sm-8 mt-2">
        {{ t('intro.install') }}
        <a
          class="text-primary"
          style="text-decoration: none"
          href="https://docs.docker.com/get-docker/"
          target="_blank"
          >Docker</a
        >
        {{ t('intro.first') }}
      </p>
    </v-alert>
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';

const t = useTranslations();

defineOptions({
  name: 'Introduction',
});

useSeoMeta({
  title: () => t('nav.introduction') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.introduction') + ' | Eclipse BaSyx™',
});

const appStore = useAppStore();

const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('nav.introduction'), to: '/get-started/introduction' },
]);

onMounted(() => {
  appStore.initializeStarterDefaults();
});
</script>
