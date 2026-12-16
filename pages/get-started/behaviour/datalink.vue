<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-4 text-header">{{ t('nav.datalink') }}</h1>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('datalink.description') }}</p>

    <v-switch
      v-model="enabled"
      color="primary"
      :label="t('datalink.enable')"
      hide-details
      class="my-4"
      @update:model-value="setEnabled"
    />
    <template v-if="enabled">
      <v-combobox
        v-model="allowlist"
        :items="ALLOWLIST_SUGGESTIONS"
        :label="t('datalink.allowlist')"
        :hint="t('datalink.allowlistHint')"
        :error-messages="rejected ? [t('datalink.invalid', rejected)] : []"
        :delimiters="[',', ' ']"
        placeholder="plc.local:4840"
        multiple
        chips
        closable-chips
        persistent-hint
        variant="solo-filled"
        class="mb-4"
      />
      <v-alert color="alertCard" class="mb-4">
        <p class="text-subheader font-weight-medium mb-0">
          {{ feedEnabled ? t('datalink.feed') : t('datalink.resync') }}
          {{ t('datalink.token') }}
        </p>
      </v-alert>
      <v-alert v-if="accessControl" type="warning" variant="tonal" class="mb-4">
        {{ t('datalink.access') }}
      </v-alert>
    </template>

    <v-card-actions class="wizard-actions px-0 mb-4">
      <v-btn
        variant="tonal"
        prepend-icon="mdi-arrow-left"
        to="/get-started/behaviour/time-series"
        >{{ t('common.back') }}</v-btn
      >
      <v-spacer />
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-arrow-right"
        to="/get-started/visualization/ui"
        >{{ t('common.next') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTranslations, useWizardBreadcrumbs } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import { ALLOWLIST_SUGGESTIONS, dataLinkService, isAllowlistEntry } from '@/utils/dataLinkAssets';
import { envBoolean, readServiceEnvironment } from '@/utils/dockerEnvironment';
import { getComposeServices, updateOptionalServices } from '@/utils/optionalServices';

const t = useTranslations();

defineOptions({ name: 'DataLinkConfiguration' });

const appStore = useAppStore();
const breadcrumbs = useWizardBreadcrumbs('nav.datalink');
const compose = computed(() => appStore.getDockerComposeConfig?.value);
const environment = computed(() => readServiceEnvironment(compose.value));
const feedEnabled = computed(() => envBoolean(environment.value.BASYX_EVENTING_FEED_ENABLED));
const accessControl = computed(() => envBoolean(environment.value.ABAC_ENABLED));

const enabled = ref(false);
const rejected = ref('');
const allowlist = computed({
  get: () => appStore.getDataLinkAllowlist,
  set: (value: string[] | null) => {
    const entries = [...new Set((value || []).map(entry => entry.trim()).filter(Boolean))];
    rejected.value = entries.filter(entry => !isAllowlistEntry(entry)).join(', ');
    appStore.setDataLinkAllowlist(entries.filter(isAllowlistEntry));
  },
});

function setEnabled(value: boolean | null): void {
  updateOptionalServices(value ? { datalink: dataLinkService() } : {}, ['datalink']);
  // A fresh service has the default port; keep the one set under Container Config.
  if (value) appStore.setContainerPort('datalink', appStore.getContainerPort('datalink'));
  appStore.updateBasyxConfig([
    ...appStore.getBasyxConfig.filter(item => item.id !== 'comp-datalink'),
    ...(value
      ? [
          {
            id: 'comp-datalink',
            title: 'DataLink',
            children: [
              { id: 'ovw-datalink-summary', title: 'Runtime & Assets', type: 'overview' },
              { id: 'cfg-datalink', title: 'Docker', type: 'config' },
            ],
          },
        ]
      : []),
  ]);
}

watch(compose, () => (enabled.value = Boolean(getComposeServices()?.datalink)), {
  immediate: true,
});
</script>
