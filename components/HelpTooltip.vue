<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-tooltip :text="text" :aria-label="text" location="top" max-width="320">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        icon="mdi-help-circle-outline"
        size="small"
        class="ms-2"
        type="button"
        variant="text"
        :aria-label="t('contact.help')"
        @mousedown.stop
        @keydown="$event.key !== 'Escape' && $event.stopPropagation()"
        @click.stop
      />
    </template>
  </v-tooltip>
</template>

<script setup lang="ts">
import { useTranslations } from '@/i18n/language';

defineProps<{ text: string }>();
const t = useTranslations();
</script>
