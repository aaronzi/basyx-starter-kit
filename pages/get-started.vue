<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container
    fluid
    class="wizard d-flex align-start pa-0 mx-auto"
    :class="{ 'wizard-compact': !mdAndUp, 'flex-column': !mdAndUp }"
  >
    <div
      class="wizard-nav bg-background position-sticky"
      :class="mdAndUp ? 'wizard-sidebar d-flex flex-column border-e' : 'w-100'"
    >
      <div class="d-flex justify-space-between align-center px-1 px-sm-3">
        <v-bottom-sheet
          v-if="!mdAndUp"
          v-model="showSteps"
          scrollable
          max-height="85dvh"
          max-width="600"
          :aria-label="t('nav.steps')"
          @after-enter="revealStep"
        >
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              id="steps-button"
              variant="text"
              append-icon="mdi-chevron-down"
              min-height="46"
              height="auto"
              class="px-2 py-1 flex-shrink-1 text-none text-body-medium font-weight-medium"
              color="wizardLink"
              :aria-label="t('nav.steps') + ', ' + progress"
            >
              {{ progress }}
            </v-btn>
          </template>
          <v-card rounded="t-xl">
            <div class="d-flex align-center justify-space-between ps-5 pe-2 py-1 border-b">
              <h2 class="text-title-large ma-0">{{ t('nav.steps') }}</h2>
              <v-btn
                icon="mdi-close"
                variant="text"
                :aria-label="t('common.close')"
                @click="showSteps = false"
              />
            </div>
            <v-card-text
              ref="stepsBody"
              tabindex="-1"
              class="pa-0"
              @keydown.tab.stop.prevent="focusSheetClose"
            >
              <MenuList compact @select="showSteps = false" />
            </v-card-text>
          </v-card>
        </v-bottom-sheet>
        <v-bottom-sheet
          v-model="showComponents"
          eager
          scrollable
          max-height="85dvh"
          max-width="600"
          :aria-label="t('nav.components')"
        >
          <template #activator="{ props }">
            <v-btn
              v-if="!lgAndUp"
              v-bind="props"
              id="components-button"
              variant="text"
              prepend-icon="mdi-file-tree-outline"
              min-height="46"
              height="auto"
              class="px-2 py-1 flex-shrink-1 text-none text-body-medium font-weight-medium"
              color="wizardLink"
              :block="mdAndUp"
            >
              {{ t('nav.components') }}
            </v-btn>
          </template>
          <v-card rounded="t-xl">
            <div class="d-flex align-center justify-space-between ps-5 pe-2 py-1 border-b">
              <h2 class="text-title-large ma-0">{{ t('nav.components') }}</h2>
              <v-btn
                icon="mdi-close"
                variant="text"
                :aria-label="t('common.close')"
                @click="showComponents = false"
              />
            </div>
            <v-card-text
              ref="componentsBody"
              tabindex="-1"
              class="pa-0"
              @keydown.tab.stop.prevent="focusSheetClose"
            >
              <div ref="sheetTarget"></div>
            </v-card-text>
          </v-card>
        </v-bottom-sheet>
      </div>
      <v-progress-linear
        v-if="!mdAndUp"
        color="primary"
        :model-value="stepNumber"
        :max="wizardSteps.length"
        :aria-label="progress"
      />
      <div v-else ref="navigation" class="overflow-y-auto">
        <MenuList />
      </div>
    </div>

    <div ref="content" class="wizard-content flex-grow-1" tabindex="-1">
      <NuxtPage class="w-100" />
    </div>

    <aside v-show="lgAndUp" ref="output" class="wizard-sidebar wizard-output position-sticky">
      <ClientOnly>
        <!-- Move the existing tree so an open summary survives a resize. -->
        <Teleport v-if="sheetTarget" :to="sheetTarget" :disabled="lgAndUp">
          <OutputView
            :compact="!lgAndUp"
            :fallback-activator="!lgAndUp && !showComponents ? '#components-button' : undefined"
          />
        </Teleport>
      </ClientOnly>
    </aside>
  </v-container>
</template>

<script setup lang="ts">
import { type ComponentPublicInstance, computed, nextTick, ref, watch, watchPostEffect } from 'vue';
import { useRoute } from 'vue-router';
import { useDisplay } from 'vuetify';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import { normalizeWizardPath, wizardSteps } from '@/utils/wizardSteps';

const t = useTranslations();

defineOptions({
  name: 'GetStarted',
});

definePageMeta({
  middleware: [
    to => {
      if (normalizeWizardPath(to.path) === '/get-started') {
        return navigateTo(
          { path: '/get-started/introduction', query: to.query, hash: to.hash },
          { replace: true }
        );
      }
    },
  ],
});

const route = useRoute();
const currentPath = computed(() => normalizeWizardPath(route.path));
const appStore = useAppStore();
appStore.initializeStarterDefaults();

const { mdAndUp, lgAndUp } = useDisplay();
const showSteps = ref(false);
const showComponents = ref(false);
const stepsBody = ref<ComponentPublicInstance>();
const componentsBody = ref<ComponentPublicInstance>();
const sheetTarget = ref<HTMLElement>();
const content = ref<HTMLElement>();
const navigation = ref<HTMLElement>();
const output = ref<HTMLElement>();
const stepNumber = computed(
  () => wizardSteps.findIndex(step => step.path === currentPath.value) + 1
);
const progress = computed(() =>
  t('nav.step', String(stepNumber.value), String(wizardSteps.length))
);

// Vuetify removes the list from the tab order while a row has focus.
// Close is the only other tab stop in either sheet.
function focusSheetClose(event: KeyboardEvent): void {
  const panel = event.currentTarget as HTMLElement;
  panel.previousElementSibling?.querySelector('button')?.focus();
}

function revealStep(): void {
  document.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'center' });
}

// Scroll only the step list, leaving the form and Components button in place.
function revealSidebarStep(): void {
  const sidebar = navigation.value;
  const item = sidebar?.querySelector<HTMLElement>('[aria-current="step"]');
  if (!sidebar || !item) return;
  const { top, bottom } = sidebar.getBoundingClientRect();
  const bounds = item.getBoundingClientRect();
  if (bounds.top < top || bounds.bottom > bottom) {
    sidebar.scrollTop += bounds.top - top - sidebar.clientHeight / 2;
  }
}

watchPostEffect(onCleanup => {
  const observer = new ResizeObserver(entries => {
    // Keyboard users may be exploring a different row from the current step.
    const focused = document.activeElement;
    for (const { target } of entries) {
      if (focused && target.contains(focused)) {
        focused.scrollIntoView({ block: 'nearest' });
      } else if (target === navigation.value) {
        revealSidebarStep();
      }
    }
  });
  for (const panel of [
    navigation.value,
    output.value,
    stepsBody.value?.$el,
    componentsBody.value?.$el,
  ]) {
    if (panel) observer.observe(panel);
  }
  onCleanup(() => observer.disconnect());
});
watch(stepNumber, revealSidebarStep, { flush: 'post' });

// Move keyboard focus with a control when its layout disappears.
watch(mdAndUp, async wide => {
  const active = document.activeElement;
  const restore =
    showSteps.value || navigation.value?.contains(active) || active?.id === 'steps-button';
  showSteps.value = false;
  if (!restore) return;
  await nextTick();
  const target = wide
    ? navigation.value?.querySelector<HTMLElement>('[aria-current="step"]')
    : document.getElementById('steps-button');
  target?.focus({ preventScroll: true });
});

watch(lgAndUp, async wide => {
  const active = document.activeElement;
  const restore =
    active?.id === 'components-button' ||
    output.value?.contains(active) ||
    (showComponents.value && active?.closest('.v-bottom-sheet'));
  showComponents.value = false;
  if (!restore) return;
  await nextTick();
  // Reveal the first row without scrolling the form.
  if (wide && output.value) output.value.scrollTop = 0;
  const target = wide
    ? output.value?.querySelector<HTMLElement>('[role="treeitem"]')
    : document.getElementById('components-button');
  target?.focus({ preventScroll: true });
});
watch(
  () => route.path,
  () => {
    showSteps.value = false;
    showComponents.value = false;
    content.value?.focus({ preventScroll: true });
  },
  { flush: 'post' }
);

useSeoMeta({
  title: () => t('nav.getStarted') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.getStarted') + ' | Eclipse BaSyx™',
  description:
    'Start a new project with BaSyx. Access detailed documentation or use the BaSyx Starter Kit to easily configure your own BaSyx setup.',
  ogDescription:
    'Start a new project with BaSyx. Access detailed documentation or use the BaSyx Starter Kit to easily configure your own BaSyx setup.',
  ogImage: 'https://basyx.org/Dataspace.jpg',
});
</script>

<style scoped>
.wizard {
  max-width: 1600px;
}
.wizard-sidebar,
.wizard-nav {
  top: var(--v-layout-top);
}
.wizard-nav {
  z-index: 4;
}
.wizard-sidebar {
  flex: 0 0 clamp(224px, 17vw, 260px);
  max-height: calc(100dvh - var(--v-layout-top) - var(--v-layout-bottom));
  overflow-y: auto;
}
.wizard-output {
  flex-basis: clamp(292px, 23vw, 360px);
}
.wizard-content {
  min-width: 0;
  width: 100%;
  max-width: 1040px;
  margin-inline: auto;
  overflow-wrap: anywhere;
}
.wizard-content :deep(h1) {
  font-size: clamp(1.5rem, 1.15rem + 1vw, 2rem);
  line-height: 1.25;
}
.wizard-content :deep(h2) {
  font-size: clamp(1.2rem, 1rem + 0.6vw, 1.5rem);
  line-height: 1.35;
}
.wizard-content :deep(.v-btn--block) {
  white-space: normal;
  height: auto;
  min-height: 44px;
  padding-block: 6px;
}
.wizard-compact .wizard-nav :deep(.v-btn__content),
.wizard-compact :deep(.wizard-actions .v-btn__content),
.wizard-content :deep(.v-btn--block .v-btn__content) {
  overflow-wrap: anywhere;
  min-width: 0;
  white-space: normal;
}
/* Allow long setting names to grow above the input instead of truncating. */
.wizard-content :deep(.v-field--variant-solo-filled .v-field-label) {
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.25;
}
.wizard-content
  :deep(
    .v-field--variant-solo-filled.v-field--active .v-field__field:has(.v-field-label--floating)
  ) {
  flex-direction: column;
  justify-content: center;
  padding-block: 6px;
}
.wizard-content :deep(.v-field--variant-solo-filled .v-field-label--floating) {
  position: static;
}
.wizard-content
  :deep(.v-field--variant-solo-filled.v-field--active .v-field-label--floating ~ .v-field__input) {
  min-height: 24px;
  padding-block: 0;
  flex: none;
}
.wizard-content :deep(.v-breadcrumbs) {
  hyphens: auto;
  overflow-wrap: anywhere;
}
.wizard-compact :deep(.v-breadcrumbs) {
  display: none;
}
.wizard-compact .wizard-content {
  padding-top: 4px;
  max-width: 800px;
}
.wizard-compact :deep(.wizard-actions) {
  position: fixed;
  inset: auto 0 0;
  z-index: 4;
  height: var(--wizard-actions-height);
  padding: 8px max(12px, (100% - 752px) / 2) calc(8px + env(safe-area-inset-bottom)) !important;
  margin: 0 !important;
  background: rgb(var(--v-theme-background));
  border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.wizard-compact :deep(.wizard-actions .v-spacer) {
  display: none;
}
.wizard-compact :deep(.wizard-actions .v-btn) {
  flex: 1 1 0;
  min-width: 0;
  height: 100%;
  min-height: 46px;
  border-radius: 8px;
  padding-inline: 8px;
  font-size: 1rem;
}
.wizard-compact :deep(.wizard-actions .v-btn.text-primary) {
  background: #0074a6;
  color: white !important;
}
:global(html:has(.wizard)) {
  scroll-padding-block: 78px 64px;
}
:global(html:has(.wizard-compact)) {
  --wizard-actions-height: calc(max(64px, 2.5rem + 18px) + env(safe-area-inset-bottom));
  scroll-padding-block: 132px calc(var(--wizard-actions-height) + 24px);
}
</style>
