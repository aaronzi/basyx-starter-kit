<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-4 text-header">{{ t('nav.branding') }}</h1>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('branding.description') }}</p>

    <ClientOnly>
      <v-switch
        v-model="syncBranding"
        class="mb-2"
        color="primary"
        :label="t('branding.sync')"
        :hint="t('branding.shared')"
        persistent-hint
        hide-details="auto"
      />

      <v-divider class="my-5 my-sm-6" />
      <h2 class="text-header">{{ t('branding.colors') }}</h2>
      <v-row class="mt-4" density="compact">
        <v-col cols="12" :md="syncBranding ? 12 : 6">
          <v-card variant="tonal" class="pa-4">
            <div class="text-subtitle-1 font-weight-medium mb-3">
              {{ syncBranding ? t('branding.sharedColor') : 'PRIMARY_LIGHT_COLOR' }}
            </div>
            <v-color-picker
              v-model="lightPrimaryColor"
              max-width="100%"
              mode="hex"
              :modes="['hex']"
              hide-inputs
              show-swatches
              @update:model-value="onLightColorPicked"
            />
            <v-text-field
              v-model="lightPrimaryColor"
              class="mt-4"
              :label="syncBranding ? 'PRIMARY_COLOR' : 'PRIMARY_LIGHT_COLOR'"
              variant="solo-filled"
              :error-messages="lightColorError"
              :hint="t('branding.hex')"
              persistent-hint
              hide-details="auto"
              @update:model-value="onLightColorInput"
            />
          </v-card>
        </v-col>
        <v-col v-if="!syncBranding" cols="12" md="6">
          <v-card variant="tonal" class="pa-4">
            <div class="text-subtitle-1 font-weight-medium mb-3">PRIMARY_DARK_COLOR</div>
            <v-color-picker
              v-model="darkPrimaryColor"
              max-width="100%"
              mode="hex"
              :modes="['hex']"
              hide-inputs
              show-swatches
              @update:model-value="onDarkColorPicked"
            />
            <v-text-field
              v-model="darkPrimaryColor"
              class="mt-4"
              label="PRIMARY_DARK_COLOR"
              variant="solo-filled"
              :error-messages="darkColorError"
              :hint="t('branding.hex')"
              persistent-hint
              hide-details="auto"
              @update:model-value="onDarkColorInput"
            />
          </v-card>
        </v-col>
      </v-row>

      <v-divider class="my-5 my-sm-6" />
      <h2 class="text-header">{{ t('branding.assets') }}</h2>
      <v-file-input
        v-model="iconFile"
        class="mt-4"
        variant="solo-filled"
        prepend-inner-icon="$file"
        prepend-icon=""
        :label="t('branding.icon')"
        density="compact"
        accept="image/x-icon"
        @update:model-value="addIcon"
      />
      <v-file-input
        v-model="logoLightFile"
        variant="solo-filled"
        prepend-inner-icon="$file"
        prepend-icon=""
        :label="syncBranding ? t('branding.both') : t('branding.light')"
        density="compact"
        accept="image/*"
        @update:model-value="addLogoLight"
      />
      <v-file-input
        v-if="!syncBranding"
        v-model="logoDarkFile"
        variant="solo-filled"
        prepend-inner-icon="$file"
        prepend-icon=""
        :label="t('branding.dark')"
        density="compact"
        accept="image/*"
        @update:model-value="addLogoDark"
      />
      <template #fallback>
        <v-alert color="primary" variant="outlined" class="bg-alertCard my-4">
          {{ t('branding.loading') }}
        </v-alert>
      </template>
    </ClientOnly>

    <h2 class="text-header mt-6">{{ t('common.apply') }}</h2>
    <v-btn
      class="mt-4"
      block
      variant="tonal"
      :disabled="hasColorValidationError"
      @click="updateConfig()"
    >
      {{ t('branding.apply') }}
    </v-btn>
    <v-btn
      color="error"
      append-icon="mdi-delete"
      block
      variant="tonal"
      class="mt-3 mb-4"
      @click="updateConfig(true)"
    >
      {{ t('branding.clear') }}
    </v-btn>

    <v-card-actions class="wizard-actions px-0 mb-4">
      <v-btn variant="tonal" prepend-icon="mdi-arrow-left" to="/get-started/visualization/ui">{{
        t('common.back')
      }}</v-btn>
      <v-spacer />
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-arrow-right"
        to="/get-started/deployment/integration"
      >
        {{ t('common.next') }}
      </v-btn>
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';

const t = useTranslations();

interface DockerService {
  environment?: Record<string, string>;
  volumes?: string[];
}

const HEX_COLOR_PATTERN = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

defineOptions({
  name: 'CorporateDesign',
});

useSeoMeta({
  title: () => t('nav.branding') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.branding') + ' | Eclipse BaSyx™',
});

const appStore = useAppStore();

const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('nav.branding'), to: '/get-started/visualization/corporate-design' },
]);

const lightPrimaryColor = ref('');
const darkPrimaryColor = ref('');
const iconFile = ref<File | undefined>(undefined);
const logoLightFile = ref<File | undefined>(undefined);
const logoDarkFile = ref<File | undefined>(undefined);
const syncBranding = computed({
  get: () => appStore.getSyncBranding,
  set: value => {
    appStore.updateSyncBranding(value);
  },
});

const dockerComposeConfigObject = computed(() => appStore.getDockerComposeConfig);

function colorError(value: string): string {
  const color = value.trim();
  return color && !HEX_COLOR_PATTERN.test(color) ? t('branding.invalid') : '';
}

const lightColorError = computed(() => colorError(lightPrimaryColor.value));
const darkColorError = computed(() => colorError(darkPrimaryColor.value));
const hasColorValidationError = computed(() =>
  Boolean(lightColorError.value || darkColorError.value)
);

function sanitizeHexColor(value: string | null | undefined): string {
  const normalized = (value || '').trim();
  if (!normalized) {
    return '';
  }

  if (!normalized.startsWith('#')) {
    return '';
  }

  // Normalize accidental alpha values from pickers to non-alpha hex.
  if (normalized.length === 5) {
    return normalized.slice(0, 4).toUpperCase();
  }
  if (normalized.length === 9) {
    return normalized.slice(0, 7).toUpperCase();
  }
  return normalized.toUpperCase();
}

watch(
  () => appStore.getPrimaryLightColor,
  color => {
    lightPrimaryColor.value = color || '';
  },
  { immediate: true }
);

watch(
  () => appStore.getPrimaryDarkColor,
  color => {
    darkPrimaryColor.value = color || '';
  },
  { immediate: true }
);

watch(
  () => appStore.getAppIcon,
  icon => {
    iconFile.value = icon;
  },
  { immediate: true }
);

watch(
  () => appStore.getLogoLight,
  logoLight => {
    logoLightFile.value = logoLight;
  },
  { immediate: true }
);

watch(
  () => appStore.getLogoDark,
  logoDark => {
    logoDarkFile.value = logoDark;
  },
  { immediate: true }
);

watch(
  () => dockerComposeConfigObject.value?.value,
  compose => {
    if (compose && typeof compose === 'object' && 'services' in compose) {
      const services = compose.services as Record<string, DockerService>;
      const ui = services['aas-ui'];
      if (ui?.environment) {
        const envLight = ui.environment.PRIMARY_LIGHT_COLOR || lightPrimaryColor.value;
        const envDark = ui.environment.PRIMARY_DARK_COLOR || darkPrimaryColor.value;
        lightPrimaryColor.value = envLight;
        darkPrimaryColor.value = envDark;
      }
    }
  },
  { immediate: true }
);

watch(syncBranding, enabled => {
  if (enabled) {
    darkPrimaryColor.value = lightPrimaryColor.value;
    logoDarkFile.value = logoLightFile.value;
  }
});

function onLightColorPicked(value: string): void {
  const sanitized = sanitizeHexColor(value);
  if (sanitized) {
    lightPrimaryColor.value = sanitized;
    if (syncBranding.value) {
      darkPrimaryColor.value = sanitized;
    }
  }
}

function onDarkColorPicked(value: string): void {
  if (syncBranding.value) {
    return;
  }
  const sanitized = sanitizeHexColor(value);
  if (sanitized) {
    darkPrimaryColor.value = sanitized;
  }
}

function onLightColorInput(value: string): void {
  const sanitized = sanitizeHexColor(value);
  if (sanitized || value.trim() === '') {
    lightPrimaryColor.value = sanitized;
    if (syncBranding.value) {
      darkPrimaryColor.value = sanitized;
    }
  }
}

function onDarkColorInput(value: string): void {
  if (syncBranding.value) {
    return;
  }
  const sanitized = sanitizeHexColor(value);
  if (sanitized || value.trim() === '') {
    darkPrimaryColor.value = sanitized;
  }
}

function addIcon(): void {
  appStore.setAppIcon(iconFile.value);
}

function addLogoLight(): void {
  appStore.setLogoLight(logoLightFile.value);
  if (syncBranding.value) {
    logoDarkFile.value = logoLightFile.value;
    appStore.setLogoDark(logoLightFile.value);
  }
}

function addLogoDark(): void {
  appStore.setLogoDark(logoDarkFile.value);
}

function updateConfig(clear = false): void {
  if (
    !dockerComposeConfigObject.value?.value ||
    typeof dockerComposeConfigObject.value.value !== 'object'
  ) {
    return;
  }

  const localDockerComposeConfig = { ...dockerComposeConfigObject.value };
  const dockerComposeConfig = localDockerComposeConfig.value as {
    services: Record<string, DockerService>;
  };
  const service = dockerComposeConfig.services['aas-ui'];
  if (!service) {
    return;
  }

  if (!service.environment) {
    service.environment = {};
  }

  if (clear) {
    lightPrimaryColor.value = '';
    darkPrimaryColor.value = '';
    iconFile.value = undefined;
    logoLightFile.value = undefined;
    logoDarkFile.value = undefined;

    appStore.setPrimaryLightColor('');
    appStore.setPrimaryDarkColor('');
    appStore.setAppIcon(undefined);
    appStore.setLogoLight(undefined);
    appStore.setLogoDark(undefined);

    delete service.environment.PRIMARY_LIGHT_COLOR;
    delete service.environment.PRIMARY_DARK_COLOR;
    delete service.environment.LOGO_LIGHT_PATH;
    delete service.environment.LOGO_DARK_PATH;

    if (service.volumes) {
      service.volumes = service.volumes.filter(vol => vol !== './logo:/usr/src/app/dist/Logo');
      if (service.volumes.length === 0) {
        delete service.volumes;
      }
    }
  } else {
    if (hasColorValidationError.value) {
      return;
    }

    const light = sanitizeHexColor(lightPrimaryColor.value);
    const dark = sanitizeHexColor(
      syncBranding.value ? lightPrimaryColor.value : darkPrimaryColor.value
    );
    lightPrimaryColor.value = light;
    darkPrimaryColor.value = dark;

    appStore.setPrimaryLightColor(light);
    appStore.setPrimaryDarkColor(dark);

    if (light) {
      service.environment.PRIMARY_LIGHT_COLOR = light;
    } else {
      delete service.environment.PRIMARY_LIGHT_COLOR;
    }

    if (dark) {
      service.environment.PRIMARY_DARK_COLOR = dark;
    } else {
      delete service.environment.PRIMARY_DARK_COLOR;
    }

    if (syncBranding.value && logoLightFile.value) {
      logoDarkFile.value = logoLightFile.value;
      appStore.setLogoDark(logoLightFile.value);
    }

    if (logoLightFile.value) {
      service.environment.LOGO_LIGHT_PATH = logoLightFile.value.name;
    } else {
      delete service.environment.LOGO_LIGHT_PATH;
    }

    if (logoDarkFile.value) {
      service.environment.LOGO_DARK_PATH = logoDarkFile.value.name;
    } else {
      delete service.environment.LOGO_DARK_PATH;
    }

    if (logoLightFile.value || logoDarkFile.value || iconFile.value) {
      const volume = './logo:/usr/src/app/dist/Logo';
      service.volumes = service.volumes || [];
      if (!service.volumes.includes(volume)) {
        service.volumes.push(volume);
      }
    }
  }

  localDockerComposeConfig.value = dockerComposeConfig;
  appStore.setDockerComposeConfig(localDockerComposeConfig);
}
</script>
