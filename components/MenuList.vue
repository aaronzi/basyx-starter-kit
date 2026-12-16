<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container :class="props.compact ? 'pt-4 px-2' : 'pt-8'">
    <v-list
      nav
      slim
      :width="props.compact ? undefined : 228"
      rounded
      color="primary"
      :lines="false"
      density="compact"
      class="bg-background"
    >
      <v-list-subheader class="text-high-emphasis font-weight-black text-uppercase">{{
        t('nav.gettingStarted')
      }}</v-list-subheader>
      <v-list-item
        :title="t('nav.introduction')"
        to="/get-started/introduction"
        :class="isActive('/get-started/introduction') ? 'text-primary' : 'text-subheader'"
      />
      <v-list-item
        :title="t('nav.application')"
        to="/get-started/application"
        :class="isActive('/get-started/application') ? 'text-primary' : 'text-subheader'"
      />

      <v-list-subheader class="text-high-emphasis font-weight-black text-uppercase mt-5">{{
        t('nav.behaviour')
      }}</v-list-subheader>
      <v-list-item
        :title="t('nav.runtime')"
        to="/get-started/behaviour/runtime"
        :class="isActive('/get-started/behaviour/runtime') ? 'text-primary' : 'text-subheader'"
      />
      <v-list-item
        :title="t('nav.persistence')"
        to="/get-started/behaviour/persistence"
        :class="isActive('/get-started/behaviour/persistence') ? 'text-primary' : 'text-subheader'"
      />
      <v-list-item
        :title="t('nav.history')"
        to="/get-started/behaviour/history"
        :class="isActive('/get-started/behaviour/history') ? 'text-primary' : 'text-subheader'"
      />
      <v-list-item
        :title="t('nav.eventing')"
        to="/get-started/behaviour/eventing"
        :class="isActive('/get-started/behaviour/eventing') ? 'text-primary' : 'text-subheader'"
      />
      <v-list-item
        :title="t('nav.timeSeries')"
        to="/get-started/behaviour/time-series"
        :class="isActive('/get-started/behaviour/time-series') ? 'text-primary' : 'text-subheader'"
      />

      <v-list-subheader class="text-high-emphasis font-weight-black text-uppercase mt-5">{{
        t('nav.visualisation')
      }}</v-list-subheader>
      <v-list-item
        :title="t('nav.ui')"
        to="/get-started/visualization/ui"
        :class="isActive('/get-started/visualization/ui') ? 'text-primary' : 'text-subheader'"
      />
      <v-list-item
        :title="t('nav.branding')"
        to="/get-started/visualization/corporate-design"
        :class="
          isActive('/get-started/visualization/corporate-design')
            ? 'text-primary'
            : 'text-subheader'
        "
      />

      <v-list-subheader class="text-high-emphasis font-weight-black text-uppercase mt-5">{{
        t('nav.deployment')
      }}</v-list-subheader>
      <v-list-item
        :title="t('nav.integration')"
        to="/get-started/deployment/integration"
        :class="isActive('/get-started/deployment/integration') ? 'text-primary' : 'text-subheader'"
      />
      <v-list-item
        :title="t('nav.services')"
        to="/get-started/deployment/additional-services"
        :class="
          isActive('/get-started/deployment/additional-services')
            ? 'text-primary'
            : 'text-subheader'
        "
      />
      <v-list-item
        :title="t('nav.containers')"
        to="/get-started/deployment/container-config"
        :class="
          isActive('/get-started/deployment/container-config') ? 'text-primary' : 'text-subheader'
        "
      />
      <v-list-item
        :title="t('nav.observability')"
        to="/get-started/deployment/observability"
        :class="
          isActive('/get-started/deployment/observability') ? 'text-primary' : 'text-subheader'
        "
      />
      <v-list-item
        :title="t('nav.access')"
        to="/get-started/deployment/access-control"
        :class="
          isActive('/get-started/deployment/access-control') ? 'text-primary' : 'text-subheader'
        "
      />

      <v-list-subheader class="text-high-emphasis font-weight-black text-uppercase mt-5">{{
        t('nav.download')
      }}</v-list-subheader>
      <v-list-item
        :title="t('nav.downloadBasyx')"
        to="/get-started/download"
        :class="isActive('/get-started/download') ? 'text-primary' : 'text-subheader'"
      />
    </v-list>
  </v-container>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useTranslations } from '@/i18n/language';

const t = useTranslations();

defineOptions({
  name: 'MenuList',
});

const props = withDefaults(
  defineProps<{
    compact?: boolean;
  }>(),
  {
    compact: false,
  }
);

const route = useRoute();

function isActive(path: string): boolean {
  return route.path === path;
}
</script>
<style scoped>
:deep(.v-list-item-title),
:deep(.v-list-subheader__text) {
  white-space: normal;
  overflow-wrap: anywhere;
}
</style>
