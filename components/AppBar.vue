<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-app-bar flat class="bg-appBar border-b-thin" :height="54">
    <v-container class="py-0 pl-0 pl-sm-7 pr-0" fluid style="max-width: 1300px; display: flex">
      <!-- BaSyx Logo -->
      <v-btn variant="plain" to="/" style="margin-top: 6px">
        <v-img src="@/assets/Logo_BaSyx_wide.svg" contain :width="120" :alt="t('links.logo')" />
      </v-btn>
      <v-spacer />
      <v-divider vertical style="height: 24px; margin-top: 11px" class="mr-2 d-none d-sm-flex" />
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
        <v-list density="compact" min-width="200">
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
import { isLanguage, languages, useTranslations } from '@/i18n/language';

const t = useTranslations();

const { current } = useLocale();
const { $language: preference } = useNuxtApp();
const automatic = computed(() => !isLanguage(preference.value));

defineOptions({
  name: 'AppBar',
});
</script>
