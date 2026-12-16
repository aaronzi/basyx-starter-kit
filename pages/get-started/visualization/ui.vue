<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-8 px-md-12" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-8 text-header">{{ t('ui.title') }}</h1>
    <p class="text-normalText mt-8 mb-5 text-subtitle-1">{{ t('ui.description') }}</p>
    <p class="text-normalText mt-3 mb-2 text-subtitle-1">
      {{ t('ui.endpoints') }} <code>basyx-infra.yml</code> {{ t('ui.environment') }}
    </p>

    <v-divider class="mt-8 mb-8" />
    <h2 class="text-header">{{ t('ui.actions') }}</h2>
    <v-alert color="primary" variant="outlined" class="bg-alertCard mt-4 mb-8">
      <v-switch
        v-model="allowEditing"
        color="primary"
        :label="t('ui.edit')"
        :hint="t('ui.editHint')"
        persistent-hint
        @update:model-value="applyBehaviorSettings"
      />
      <v-switch
        v-model="allowUploading"
        color="primary"
        :label="t('ui.upload')"
        :hint="t('ui.uploadHint')"
        persistent-hint
        @update:model-value="applyBehaviorSettings"
      />
      <v-switch
        v-model="smViewerEditor"
        color="primary"
        :label="t('ui.viewer')"
        :hint="t('ui.workspace')"
        persistent-hint
        @update:model-value="applyBehaviorSettings"
      />
    </v-alert>

    <h2 class="text-header">{{ t('ui.navigation') }}</h2>
    <v-alert color="primary" variant="outlined" class="bg-alertCard mt-4 mb-8">
      <v-switch
        v-model="allowLogout"
        color="primary"
        :label="t('ui.logout')"
        :hint="t('ui.logoutHint')"
        persistent-hint
        @update:model-value="applyBehaviorSettings"
      />
      <v-select
        v-model="startPageRouteName"
        class="mt-6"
        variant="solo-filled"
        :items="['AASViewer', 'AASEditor']"
        :label="t('ui.start')"
        :hint="t('ui.startHint')"
        persistent-hint
        @update:model-value="applyBehaviorSettings"
      />
    </v-alert>

    <v-expansion-panels class="mb-8">
      <v-expansion-panel :title="t('ui.advanced')">
        <v-expansion-panel-text>
          <p class="text-normalText mb-3">
            {{ t('ui.manage') }} <code>basyx-infra.yml</code> {{ t('ui.authoritative') }}
          </p>
          <v-switch
            v-model="endpointConfigAvailable"
            color="primary"
            :label="t('ui.allow')"
            @update:model-value="applyBehaviorSettings"
          />
          <v-divider class="my-6" />
          <v-textarea
            v-model="trustedOriginsText"
            variant="solo-filled"
            :label="t('ui.origins')"
            :hint="t('ui.originHint')"
            persistent-hint
            :error-messages="trustedOriginsAreValid ? [] : t('ui.invalid')"
          />
          <p class="text-normalText mt-3 mb-3 text-body-2">{{ t('ui.trust') }}</p>
          <v-alert
            v-if="isTimeSeriesDataEnabled"
            color="secondary"
            variant="tonal"
            class="mt-4 mb-3"
          >
            <template v-if="hasLocalInfluxDb && configuredInfluxOrigin">
              {{ t('ui.prefill') }} <code>{{ configuredInfluxOrigin }}</code> {{ t('ui.update') }}
            </template>
            <template v-else-if="configuredInfluxOrigin">
              {{ t('ui.configured') }} <code>{{ configuredInfluxOrigin }}</code>{{
                t('ui.browser')
              }}
              <code>INFLUXDB_TOKEN</code> {{ t('ui.token') }}
            </template>
            <template v-else> {{ t('ui.external') }} </template>
          </v-alert>
          <v-btn
            v-if="configuredInfluxOrigin && (!hasLocalInfluxDb || !configuredInfluxOriginTrusted)"
            class="mr-3"
            variant="tonal"
            color="secondary"
            :disabled="configuredInfluxOriginTrusted || !trustedOriginsAreValid"
            @click="addConfiguredInfluxOrigin"
          >
            {{ configuredInfluxOriginTrusted ? t('ui.added') : t('ui.add') }}
          </v-btn>
          <v-btn
            variant="tonal"
            color="primary"
            :disabled="!trustedOriginsAreValid"
            @click="applyTrustedOrigins"
          >
            {{ t('ui.apply') }}
          </v-btn>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <v-card-actions class="px-0 mb-8">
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
        to="/get-started/visualization/corporate-design"
        >{{ t('common.next') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import { getComposeServices } from '@/utils/optionalServices';
import { parseTrustedOriginsText } from '@/utils/trustedOrigins';

const t = useTranslations();

interface BasyxConfigItem {
  id: string;
  title?: string;
  type?: string;
  children?: BasyxConfigItem[];
}

interface DockerService {
  image?: string;
  container_name?: string;
  ports?: string[];
  environment?: Record<string, string> | string[];
  volumes?: string[];
  restart?: string;
  pull_policy?: string;
  depends_on?: Record<string, { condition: string }>;
}

defineOptions({
  name: 'UI',
});

useSeoMeta({
  title: () => t('nav.ui') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.ui') + ' | Eclipse BaSyx™',
});

const appStore = useAppStore();

const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('nav.ui'), to: '/get-started/visualization/ui' },
]);

const endpointConfigAvailable = ref(false);
const allowEditing = ref(true);
const allowUploading = ref(true);
const allowLogout = ref(true);
const smViewerEditor = ref(true);
const startPageRouteName = ref('AASViewer');
const trustedOriginsText = ref('');

const basyxConfig = computed(() => appStore.getBasyxConfig);
const isTimeSeriesDataEnabled = computed(() => appStore.getTimeSeriesData);
const dockerComposeConfigObject = computed(() => appStore.getDockerComposeConfig);
const basyxInfraConfigObject = computed(() => appStore.getBasyxInfraConfig);
const configuredInfluxOrigin = computed(() => appStore.getConfiguredInfluxDbOrigin);
const hasLocalInfluxDb = computed(() => Boolean(getComposeServices()?.influxdb));
const trustedOriginsAreValid = computed(
  () => parseTrustedOriginsText(trustedOriginsText.value) !== null
);
const configuredInfluxOriginTrusted = computed(() => {
  const origins = parseTrustedOriginsText(trustedOriginsText.value);
  return Boolean(configuredInfluxOrigin.value && origins?.includes(configuredInfluxOrigin.value));
});

watch(
  () => dockerComposeConfigObject.value?.value,
  () => {
    ensureUIService();
    syncBehaviorSettingsFromCompose();
  },
  { immediate: true }
);

watch(
  () => basyxInfraConfigObject.value?.value,
  () => syncTrustedOriginsFromInfra(),
  { immediate: true, deep: true }
);

function syncBehaviorSettingsFromCompose(): void {
  const compose = dockerComposeConfigObject.value?.value;
  if (compose && typeof compose === 'object' && 'services' in compose) {
    const services = compose.services as Record<string, DockerService>;
    const ui = services['aas-ui'];
    if (ui?.environment && !Array.isArray(ui.environment)) {
      endpointConfigAvailable.value = ui.environment.ENDPOINT_CONFIG_AVAILABLE === 'true';
      allowEditing.value = ui.environment.ALLOW_EDITING !== 'false';
      allowUploading.value = ui.environment.ALLOW_UPLOADING !== 'false';
      allowLogout.value = ui.environment.ALLOW_LOGOUT !== 'false';
      smViewerEditor.value = ui.environment.SM_VIEWER_EDITOR !== 'false';
      startPageRouteName.value = ui.environment.START_PAGE_ROUTE_NAME || 'AASViewer';
    }
  }
}

function syncTrustedOriginsFromInfra(): void {
  const config = basyxInfraConfigObject.value?.value;
  if (!config || typeof config !== 'object' || !('infrastructures' in config)) {
    trustedOriginsText.value = '';
    return;
  }

  const infrastructures = config.infrastructures;
  if (!infrastructures || typeof infrastructures !== 'object' || Array.isArray(infrastructures)) {
    trustedOriginsText.value = '';
    return;
  }
  const infrastructureRecords = infrastructures as Record<string, unknown>;
  const defaultKey = infrastructureRecords.default;
  const infrastructure =
    typeof defaultKey === 'string' ? infrastructureRecords[defaultKey] : undefined;
  if (!infrastructure || typeof infrastructure !== 'object') {
    trustedOriginsText.value = '';
    return;
  }

  const trustedOrigins = (infrastructure as Record<string, unknown>).trustedOrigins;
  trustedOriginsText.value = Array.isArray(trustedOrigins)
    ? trustedOrigins.filter(origin => typeof origin === 'string').join('\n')
    : '';
}

function applyTrustedOrigins(): void {
  const origins = parseTrustedOriginsText(trustedOriginsText.value);
  if (origins === null) {
    return;
  }
  appStore.updateDefaultInfrastructureTrustedOrigins(origins);
}

function addConfiguredInfluxOrigin(): void {
  const origins = parseTrustedOriginsText(trustedOriginsText.value);
  const influxOrigin = configuredInfluxOrigin.value;
  if (origins === null || !influxOrigin) {
    return;
  }

  const updatedOrigins = [...new Set([...origins, influxOrigin])];
  if (appStore.updateDefaultInfrastructureTrustedOrigins(updatedOrigins)) {
    trustedOriginsText.value = updatedOrigins.join('\n');
  }
}

function readInfluxTokenFromCompose(services: Record<string, DockerService>): string | undefined {
  const influxService = services.influxdb;
  if (!influxService?.environment) {
    return appStore.getExternalInfluxSettings.token || readTelegrafInfluxToken(services.telegraf);
  }

  if (Array.isArray(influxService.environment)) {
    const entry = influxService.environment.find(item =>
      item.startsWith('DOCKER_INFLUXDB_INIT_ADMIN_TOKEN=')
    );
    return entry ? entry.split('=').slice(1).join('=') : undefined;
  }

  return influxService.environment.DOCKER_INFLUXDB_INIT_ADMIN_TOKEN;
}

function readTelegrafInfluxToken(service: DockerService | undefined): string | undefined {
  if (!service?.environment) return undefined;
  if (Array.isArray(service.environment)) {
    const entry = service.environment.find(item => item.startsWith('INFLUX_TOKEN='));
    return entry ? entry.split('=').slice(1).join('=') : undefined;
  }
  return service.environment.INFLUX_TOKEN;
}

function ensureUIService(): void {
  if (
    dockerComposeConfigObject.value?.value &&
    typeof dockerComposeConfigObject.value.value === 'object'
  ) {
    const localDockerComposeConfig = { ...dockerComposeConfigObject.value };
    const dockerComposeConfig = localDockerComposeConfig.value as {
      services: Record<string, DockerService>;
    };

    if (!dockerComposeConfig.services['aas-ui']) {
      const env: Record<string, string> = {
        ENDPOINT_CONFIG_AVAILABLE: 'false',
        ALLOW_EDITING: 'true',
        ALLOW_UPLOADING: 'true',
        ALLOW_LOGOUT: 'true',
        SM_VIEWER_EDITOR: 'true',
      };

      if (isTimeSeriesDataEnabled.value) {
        const token = readInfluxTokenFromCompose(dockerComposeConfig.services);
        if (token) {
          env.INFLUXDB_TOKEN = token;
        }
      }

      dockerComposeConfig.services['aas-ui'] = {
        image: 'eclipsebasyx/aas-gui:latest',
        container_name: 'aas-web-ui',
        pull_policy: 'always',
        ports: ['3000:3000'],
        volumes: ['./basyx-infra.yml:/basyx-infra.yml:ro'],
        environment: env,
        restart: 'unless-stopped',
        depends_on: {
          'aas-environment': {
            condition: 'service_started',
          },
        },
      };

      localDockerComposeConfig.value = dockerComposeConfig;
      appStore.setDockerComposeConfig(localDockerComposeConfig);
    }
  }

  appStore.updateUserInterface(true);

  const updatedBasyxConfig = [...basyxConfig.value];
  if (!updatedBasyxConfig.some((item: BasyxConfigItem) => item.id === 'comp-aas-ui')) {
    updatedBasyxConfig.push({
      id: 'comp-aas-ui',
      title: 'AAS Web UI',
      children: [
        { id: 'ovw-aas-ui-summary', title: 'Runtime & Access', type: 'overview' },
        { id: 'ovw-aas-ui-behavior', title: 'Behavior Settings', type: 'overview' },
        { id: 'ovw-aas-ui-branding', title: 'Corporate Design', type: 'overview' },
        {
          id: 'ovw-aas-ui-infra',
          title: 'Backend Connections',
          type: 'overview',
        },
        { id: 'cfg-aas-ui', title: 'Docker', type: 'config' },
        { id: 'cfg-basyx-infra', title: 'Infrastructure Config', type: 'config' },
      ],
    });
    appStore.updateBasyxConfig(updatedBasyxConfig);
  }
}

function applyBehaviorSettings(): void {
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
  if (Array.isArray(service.environment)) {
    service.environment = {};
  }

  service.environment.ENDPOINT_CONFIG_AVAILABLE = String(endpointConfigAvailable.value);
  service.environment.ALLOW_EDITING = String(allowEditing.value);
  service.environment.ALLOW_UPLOADING = String(allowUploading.value);
  service.environment.ALLOW_LOGOUT = String(allowLogout.value);
  service.environment.SM_VIEWER_EDITOR = String(smViewerEditor.value);
  service.environment.START_PAGE_ROUTE_NAME = startPageRouteName.value;

  localDockerComposeConfig.value = dockerComposeConfig;
  appStore.setDockerComposeConfig(localDockerComposeConfig);
}
</script>
