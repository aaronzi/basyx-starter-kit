<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-list
    tag="nav"
    role="navigation"
    :aria-label="t('nav.navigation')"
    nav
    slim
    color="wizardLink"
    :lines="false"
    :density="compact ? 'default' : 'compact'"
    class="bg-background pa-2"
  >
    <template v-for="(step, index) in wizardSteps" :key="step.path">
      <v-list-subheader
        v-if="'group' in step"
        class="text-high-emphasis font-weight-bold text-uppercase"
        :class="{ 'mt-2': index }"
        >{{ t(step.group) }}</v-list-subheader
      >
      <v-list-item
        :title="t(step.title)"
        :to="pagePath(step.path)"
        :aria-current="currentPath === step.path ? 'step' : undefined"
        :min-height="compact ? 46 : 36"
        @click="$emit('select')"
      >
        <template #prepend>
          <span
            aria-hidden="true"
            class="step-number text-body-medium me-2 text-center text-no-wrap"
            >{{ index + 1 }}</span
          >
        </template>
      </v-list-item>
    </template>
  </v-list>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { usePagePath, useTranslations } from '@/i18n/language';
import { normalizeWizardPath, wizardSteps } from '@/utils/wizardSteps';

defineProps<{ compact?: boolean }>();
defineEmits<{ select: [] }>();
const t = useTranslations();
const pagePath = usePagePath();
const route = useRoute();
const currentPath = computed(() => normalizeWizardPath(route.path));
</script>

<style scoped>
.step-number {
  width: 1.5rem;
  font-variant-numeric: tabular-nums;
}
:deep(.v-list-item-title) {
  font-size: 0.875rem;
  line-height: 1.35;
}
:deep(.v-list-item-title),
:deep(.v-list-subheader__text) {
  white-space: normal;
  overflow-wrap: anywhere;
}
</style>
