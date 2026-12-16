<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-app-bar flat class="bg-appBar border-b-thin" :height="54">
    <v-container class="d-flex align-center pa-0 px-sm-4" fluid max-width="1600">
      <!-- BaSyx Logo -->
      <v-btn variant="text" :to="pagePath('/')" :active="false" height="44" class="px-3">
        <img src="@/assets/Logo_BaSyx_wide.svg" width="120" height="28" :alt="t('links.logo')" />
      </v-btn>
      <v-spacer />
      <v-divider vertical length="24" class="align-self-center mr-2 d-none d-sm-flex" />
      <Theme class="mx-sm-2" />
      <v-menu location="bottom end">
        <template #activator="{ props }">
          <v-btn
            v-bind="props"
            icon="mdi-translate"
            variant="plain"
            :aria-label="t('nav.language')"
            :title="t('nav.language')"
          />
        </template>
        <v-list min-width="200">
          <v-list-item
            :title="t('nav.automatic')"
            :subtitle="automatic && isLanguage(current) ? languages[current] : undefined"
            :active="automatic"
            :append-icon="automatic ? 'mdi-check' : undefined"
            @click="preference = null"
          />
          <v-divider />
          <v-list-item
            v-for="(name, code) in languages"
            :key="code"
            :lang="code"
            :title="name"
            :active="preference === code"
            :append-icon="preference === code ? 'mdi-check' : undefined"
            @click="preference = code"
          />
        </v-list>
      </v-menu>
      <v-btn
        class="d-none d-sm-inline-flex"
        icon="mdi-github"
        variant="plain"
        href="https://github.com/eclipse-basyx"
        target="_blank"
        :aria-label="t('links.github')"
      />
      <v-btn
        class="d-none d-sm-inline-flex"
        icon="mdi-docker"
        variant="plain"
        href="https://hub.docker.com/u/eclipsebasyx"
        target="_blank"
        :aria-label="t('links.docker')"
      />
      <v-btn
        class="d-none d-sm-inline-flex"
        icon="mdi-email"
        variant="plain"
        href="mailto:basyx-dev@eclipse.org"
        :aria-label="t('links.email')"
      />
    </v-container>
  </v-app-bar>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useLocale } from 'vuetify';
import { isLanguage, languages, usePagePath, useTranslations } from '@/i18n/language';

const t = useTranslations();
const pagePath = usePagePath();

const { current } = useLocale();
const { $language: preference } = useNuxtApp();
const automatic = computed(() => !isLanguage(preference.value));

defineOptions({
  name: 'AppBar',
});
</script>
