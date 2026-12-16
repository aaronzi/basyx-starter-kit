<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-4 text-header">{{ t('nav.integration') }}</h1>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">
      {{ t('integration.description') }} <v-kbd>AASX</v-kbd>, <v-kbd>XML</v-kbd>
      {{ t('common.and') }} <v-kbd>JSON</v-kbd>.
    </p>
    <ClientOnly>
      <!-- AAS File Input -->
      <v-file-input
        v-model="aasFilesInput"
        variant="solo-filled"
        prepend-inner-icon="$file"
        prepend-icon=""
        :label="t('integration.files')"
        density="comfortable"
        multiple
        :accept="['.aasx', '.xml', '.json']"
        @update:model-value="uploadAasFiles()"
      >
        <template #append-inner>
          <v-btn
            class="d-none d-sm-inline-flex"
            variant="tonal"
            color="primary"
            @click.stop="uploadAasFiles()"
            >{{ t('integration.upload') }}</v-btn
          >
        </template>
      </v-file-input>
      <!-- Uploaded AAS Files -->
      <v-table v-if="uploadedAasFiles.length > 0" style="border-radius: 4px">
        <thead>
          <tr class="bg-tableOdd">
            <th class="text-subtitle-1">{{ t('integration.name') }}</th>
            <th class="d-none d-sm-table-cell text-no-wrap text-subtitle-1">
              {{ t('integration.format') }}
            </th>
            <th class="text-end text-no-wrap text-subtitle-1 px-1 px-sm-4">
              {{ t('integration.size') }}
            </th>
            <th class="pa-0" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(aasFile, index) in uploadedAasFiles"
            :key="aasFile.name"
            :class="index % 2 === 0 ? 'tableEven' : 'bg-tableOdd'"
          >
            <td class="text-break">
              <span class="d-sm-none">{{ aasFile.name }}</span>
              <span class="d-none d-sm-inline">{{
                aasFile.name.split('.').slice(0, -1).join('.')
              }}</span>
            </td>
            <td class="d-none d-sm-table-cell text-no-wrap">
              {{
                aasFile?.name && aasFile.name.includes('.')
                  ? aasFile.name.split('.').pop()?.toUpperCase()
                  : ''
              }}
            </td>
            <td class="text-end text-no-wrap px-1 px-sm-4">
              {{ Math.round(aasFile.size / 1024) }} KB
            </td>
            <td class="text-end pa-0">
              <v-btn
                icon
                variant="plain"
                :aria-label="t('services.remove') + ' ' + aasFile.name"
                @click="uploadedAasFiles.splice(index, 1)"
              >
                <v-icon>mdi-delete</v-icon>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
      <template #fallback>
        <v-alert color="primary" variant="outlined" class="bg-alertCard my-4">
          {{ t('integration.loading') }}
        </v-alert>
      </template>
    </ClientOnly>
    <v-divider class="my-5 my-sm-6" />
    <!-- BaSyx Component Integrations -->
    <h2 class="text-header">{{ t('integration.components') }}</h2>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('integration.benefits') }}</p>
    <!-- Alert for Integrations -->
    <v-alert color="alertCard" class="mb-4">
      <v-row align="center" density="compact">
        <v-col cols="auto" class="pr-0">
          <v-icon color="subheader">mdi-alert-circle-outline</v-icon>
        </v-col>
        <v-col>
          <div class="font-weight-medium text-header">{{ t('integration.note') }}</div>
        </v-col>
      </v-row>
      <p class="text-subheader font-weight-medium ms-0 ms-sm-8 mt-2">
        {{ t('integration.defaults') }}
      </p>
    </v-alert>
    <!-- Navigation to previous and next page -->
    <v-card-actions class="wizard-actions px-0 mb-4">
      <v-btn
        variant="tonal"
        prepend-icon="mdi-arrow-left"
        to="/get-started/visualization/corporate-design"
        >{{ t('common.back') }}</v-btn
      >
      <v-spacer />
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-arrow-right"
        to="/get-started/deployment/additional-services"
        >{{ t('common.next') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';

const t = useTranslations();

defineOptions({
  name: 'Integration',
});

useSeoMeta({
  title: () => t('nav.integration') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.integration') + ' | Eclipse BaSyx™',
});

const appStore = useAppStore();

const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('nav.integration'), to: '/get-started/deployment/integration' },
]);

const aasFilesInput = ref<File[] | undefined>(undefined);
const uploadedAasFiles = ref<File[]>([]);

const aasFilesStore = computed(() => appStore.getAasFiles);

function areFilesEqual(left: File, right: File): boolean {
  return (
    left.name === right.name &&
    left.size === right.size &&
    left.type === right.type &&
    left.lastModified === right.lastModified
  );
}

function areFileListsEqual(left: File[] | undefined, right: File[] | undefined): boolean {
  if (!left && !right) {
    return true;
  }
  const leftFiles = left || [];
  const rightFiles = right || [];

  if (leftFiles.length !== rightFiles.length) {
    return false;
  }

  return leftFiles.every((file, index) => {
    const rightFile = rightFiles[index];
    return rightFile ? areFilesEqual(file, rightFile) : false;
  });
}

watch(
  uploadedAasFiles,
  newVal => {
    const nextStoreFiles = newVal.length > 0 ? [...newVal] : undefined;
    if (!areFileListsEqual(aasFilesStore.value, nextStoreFiles)) {
      appStore.setAasFiles(nextStoreFiles);
    }
  },
  { deep: true }
);

watch(
  aasFilesStore,
  files => {
    const nextLocalFiles = files ? [...files] : [];
    if (!areFileListsEqual(uploadedAasFiles.value, nextLocalFiles)) {
      uploadedAasFiles.value = nextLocalFiles;
    }
  },
  { immediate: true }
);

function uploadAasFiles(): void {
  if (aasFilesInput.value) {
    uploadedAasFiles.value.push(...aasFilesInput.value);
    aasFilesInput.value = undefined;
  }
}
</script>
