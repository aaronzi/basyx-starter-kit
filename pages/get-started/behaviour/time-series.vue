<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-4 text-header">{{ t('nav.timeSeries') }}</h1>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('timeSeries.description') }}</p>
    <p class="text-normalText mt-3 mb-2 text-subtitle-1">
      <a
        class="text-primary"
        style="text-decoration: none"
        href="https://industrialdigitaltwin.org/wp-content/uploads/2023/03/IDTA-02008-1-1_Submodel_TimeSeriesData.pdf"
        target="_blank"
        >{{ t('nav.timeSeries') }}</a
      >
      {{ t('timeSeries.spec') }}
    </p>
    <p class="text-normalText mt-3 mb-2 text-subtitle-1">
      {{ t('timeSeries.here') }}
      <a
        class="text-primary"
        style="text-decoration: none"
        href="https://www.influxdata.com/"
        target="_blank"
        >InfluxDB</a
      >
      {{ t('timeSeries.database') }}
      <a
        class="text-primary"
        style="text-decoration: none"
        href="https://www.influxdata.com/time-series-platform/telegraf/"
        target="_blank"
        >Telegraf</a
      >
      {{ t('timeSeries.collect') }}
    </p>

    <v-alert color="primary" variant="outlined" class="bg-alertCard my-4">
      <v-radio-group
        v-model="selection"
        color="primary"
        hide-details
        class="text-normalText font-weight-medium"
      >
        <v-radio :label="t('timeSeries.exclude')" value="noTSD" />
        <v-radio :label="t('timeSeries.include')" value="addTSD" />
      </v-radio-group>
    </v-alert>

    <v-slide-y-transition>
      <div v-if="selection === 'addTSD'" class="mb-5">
        <v-divider class="my-5 my-sm-6" />
        <h2 class="text-header">{{ t('timeSeries.settings') }}</h2>
        <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('timeSeries.setup') }}</p>
        <v-switch
          v-model="includeLocalInfluxdb"
          :label="t('timeSeries.local')"
          color="primary"
          :hint="t('timeSeries.localHint')"
          persistent-hint
          @update:model-value="onInfluxModeChange"
        />

        <v-alert v-if="includeLocalInfluxdb" color="alertCard" class="mt-2 mb-4">
          <v-row align="center" density="compact">
            <v-col cols="auto" class="pr-0">
              <v-icon color="subheader">mdi-database-cog</v-icon>
            </v-col>
            <v-col>
              <div class="font-weight-medium text-header">{{ t('common.settings') }}</div>
            </v-col>
          </v-row>
          <ul class="text-subheader font-weight-medium mt-2 ps-5">
            <li>
              <v-kbd>DOCKER_INFLUXDB_INIT_USERNAME</v-kbd> {{ t('common.and') }}
              <v-kbd>DOCKER_INFLUXDB_INIT_PASSWORD</v-kbd> {{ t('timeSeries.bootstrap') }}
            </li>
            <li>
              <v-kbd>DOCKER_INFLUXDB_INIT_ORG</v-kbd> {{ t('common.and') }}
              <v-kbd>DOCKER_INFLUXDB_INIT_BUCKET</v-kbd> {{ t('timeSeries.workspace') }}
            </li>
            <li><v-kbd>DOCKER_INFLUXDB_INIT_ADMIN_TOKEN</v-kbd> {{ t('timeSeries.generated') }}</li>
          </ul>
        </v-alert>

        <v-row density="compact">
          <v-col v-if="includeLocalInfluxdb" cols="12" md="6">
            <v-text-field
              v-model="influxInitUsername"
              variant="solo-filled"
              label="DOCKER_INFLUXDB_INIT_USERNAME"
              hide-details="auto"
              :hint="t('timeSeries.user')"
              persistent-hint
            />
          </v-col>
          <v-col v-if="includeLocalInfluxdb" cols="12" md="6">
            <v-text-field
              v-model="influxInitPassword"
              variant="solo-filled"
              label="DOCKER_INFLUXDB_INIT_PASSWORD"
              :type="showInfluxPassword ? 'text' : 'password'"
              :append-inner-icon="showInfluxPassword ? 'mdi-eye-off' : 'mdi-eye'"
              hide-details="auto"
              :hint="t('timeSeries.password')"
              persistent-hint
              @click:append-inner="showInfluxPassword = !showInfluxPassword"
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="influxInitOrg"
              variant="solo-filled"
              :label="includeLocalInfluxdb ? 'DOCKER_INFLUXDB_INIT_ORG' : t('timeSeries.orgLabel')"
              hide-details="auto"
              :hint="t('timeSeries.org')"
              persistent-hint
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="influxInitBucket"
              variant="solo-filled"
              :label="
                includeLocalInfluxdb ? 'DOCKER_INFLUXDB_INIT_BUCKET' : t('timeSeries.bucketLabel')
              "
              hide-details="auto"
              :hint="t('timeSeries.bucket')"
              persistent-hint
            />
          </v-col>
          <v-col v-if="!includeLocalInfluxdb" cols="12">
            <v-text-field
              v-model="externalInfluxUrl"
              variant="solo-filled"
              :label="t('timeSeries.externalUrl')"
              placeholder="https://influx.example.org:8086"
              :hint="includeTelegraf ? t('timeSeries.telegrafUrl') : t('timeSeries.url')"
              persistent-hint
              :error="!externalInfluxUrl.trim()"
            />
          </v-col>
          <v-col cols="12">
            <v-text-field
              v-model="influxInitToken"
              variant="solo-filled"
              :type="showInfluxToken ? 'text' : 'password'"
              :append-inner-icon="showInfluxToken ? 'mdi-eye-off' : 'mdi-eye'"
              :label="
                includeLocalInfluxdb ? 'DOCKER_INFLUXDB_INIT_ADMIN_TOKEN' : t('timeSeries.apiToken')
              "
              hide-details="auto"
              :hint="includeLocalInfluxdb ? t('timeSeries.admin') : t('timeSeries.consumers')"
              persistent-hint
              :error="!includeLocalInfluxdb && !influxInitToken.trim()"
              @click:append-inner="showInfluxToken = !showInfluxToken"
            />
          </v-col>
        </v-row>

        <v-btn
          class="mt-4 mb-2"
          block
          variant="tonal"
          :disabled="!influxSettingsValid"
          @click="applyInfluxSettings()"
        >
          {{ t('timeSeries.apply') }}
        </v-btn>
        <v-btn
          v-if="includeLocalInfluxdb"
          class="mb-2"
          block
          variant="tonal"
          color="secondary"
          @click="regenerateInfluxToken()"
        >
          {{ t('timeSeries.regenerate') }}
        </v-btn>
        <v-btn
          v-if="includeLocalInfluxdb"
          class="mb-4"
          block
          color="secondary"
          variant="text"
          @click="resetInfluxDefaults()"
        >
          {{ t('timeSeries.reset') }}
        </v-btn>

        <v-alert color="secondary" variant="tonal" class="mb-4">
          <template v-if="includeLocalInfluxdb">
            {{ t('timeSeries.localOrigin') }} <strong>{{ t('ui.advanced') }}</strong>.
          </template>
          <template v-else>
            {{ t('timeSeries.next') }} <strong>{{ t('ui.advanced') }}</strong>
            {{ t('timeSeries.externalOrigin') }}
          </template>
        </v-alert>

        <v-divider class="my-5 my-sm-6" />
        <h2 class="text-header">{{ t('timeSeries.metrics') }}</h2>
        <v-switch
          v-model="includeTelegraf"
          :label="t('timeSeries.telegraf')"
          color="primary"
          :hint="t('timeSeries.telegrafHint')"
          persistent-hint
          @update:model-value="onTelegrafModeChange"
        />
        <div v-if="includeTelegraf">
          <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('timeSeries.config') }}</p>
          <p class="text-normalText mt-3 mb-4 text-subtitle-1">
            {{ t('timeSeries.edit') }} <code>telegraf.conf</code>{{ t('timeSeries.template') }}
          </p>
          <v-file-input
            v-model="telegrafConfigFile"
            variant="solo-filled"
            prepend-inner-icon="$file"
            prepend-icon=""
            :label="t('timeSeries.upload')"
            accept=".conf,.toml,text/plain"
            density="compact"
            hide-details
            @update:model-value="loadTelegrafConf()"
          />
          <label class="d-block mt-5 mb-2 text-body-2">{{ t('timeSeries.toml') }}</label>
          <TelegrafConfigEditor v-model="telegrafConfigText" :error="Boolean(telegrafError)" />
          <p v-if="telegrafError" class="text-error text-body-2 mt-2">{{ telegrafError }}</p>
          <p class="text-medium-emphasis text-caption mt-2">{{ t('timeSeries.validation') }}</p>
        </div>
      </div>
    </v-slide-y-transition>

    <v-card-actions class="wizard-actions px-0 mb-4">
      <v-btn variant="tonal" prepend-icon="mdi-arrow-left" to="/get-started/behaviour/eventing">{{
        t('common.back')
      }}</v-btn>
      <v-spacer />
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-arrow-right"
        :disabled="
          selection === 'addTSD' &&
          ((includeTelegraf && Boolean(telegrafError)) || !influxSettingsValid)
        "
        @click="goNext"
        >{{ t('common.next') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import { defaultTelegrafConfig, validateTelegrafConfig } from '@/utils/telegrafConfig';

const t = useTranslations();

interface BasyxConfigItem {
  id: string;
  title: string;
  children?: BasyxConfigChild[];
}

interface BasyxConfigChild {
  id: string;
  title: string;
  type: string;
}

interface DockerService {
  image?: string;
  container_name?: string;
  ports?: string[];
  volumes?: string[];
  restart?: string;
  depends_on?: string[];
  environment?: Record<string, string> | string[];
  hostname?: string;
}

interface DockerComposeConfigValue {
  [key: string]: unknown;
  services: Record<string, DockerService>;
}

interface InfluxSettings {
  username: string;
  password: string;
  org: string;
  bucket: string;
  token: string;
}

defineOptions({
  name: 'TimeSeries',
});

useSeoMeta({
  title: () => t('nav.timeSeries') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.timeSeries') + ' | Eclipse BaSyx™',
});

const INFLUX_DEFAULTS = {
  username: 'admin',
  password: 'influxpassword',
  org: 'basyx',
  bucket: 'basyx',
};

const appStore = useAppStore();

const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('nav.timeSeries'), to: '/get-started/behaviour/time-series' },
]);

const selection = computed({
  get: () => (appStore.getTimeSeriesData ? 'addTSD' : 'noTSD'),
  set: value => {
    appStore.updateTimeSeriesData(value === 'addTSD');
  },
});

const telegrafConfigFile = ref<File | undefined>(undefined);
const telegrafConfigText = ref('');
const telegrafError = computed(() => {
  if (!hasMounted.value || !includeTelegraf.value) return;
  const message = validateTelegrafConfig(telegrafConfigText.value).message;
  if (message === 'Enable at least one [[inputs.*]] plugin.') return t('timeSeries.inputs');
  if (message === 'Enable at least one [[outputs.*]] plugin.') return t('timeSeries.outputs');
  return message;
});
const initialServices = (() => {
  const value = appStore.getDockerComposeConfig?.value;
  return value && typeof value === 'object' && 'services' in value
    ? (value.services as Record<string, DockerService>)
    : {};
})();
const storedExternalInfluxSettings = appStore.getExternalInfluxSettings;
const initialExternalEnv =
  initialServices.telegraf && !initialServices.influxdb
    ? getInfluxEnvAsArray(initialServices.telegraf)
    : [];
const initialLocalEnv = initialServices.influxdb
  ? getInfluxEnvAsArray(initialServices.influxdb)
  : [];
const initialExternalSettings = appStore.getIncludeLocalInfluxDb
  ? { url: '', org: '', bucket: '', token: '' }
  : storedExternalInfluxSettings;
const includeLocalInfluxdb = ref(appStore.getIncludeLocalInfluxDb);
const includeTelegraf = ref(appStore.getIncludeTelegraf);
const externalInfluxUrl = ref(
  initialExternalSettings.url || getEnvVar(initialExternalEnv, 'INFLUX_URL', '')
);
const influxSettingsValid = computed(
  () =>
    includeLocalInfluxdb.value ||
    (Boolean(externalInfluxUrl.value.trim()) && Boolean(influxInitToken.value.trim()))
);
const influxInitUsername = ref(
  getEnvVar(initialLocalEnv, 'DOCKER_INFLUXDB_INIT_USERNAME', INFLUX_DEFAULTS.username)
);
const influxInitPassword = ref(
  getEnvVar(initialLocalEnv, 'DOCKER_INFLUXDB_INIT_PASSWORD', INFLUX_DEFAULTS.password)
);
const influxInitOrg = ref(
  getEnvVar(
    initialLocalEnv,
    'DOCKER_INFLUXDB_INIT_ORG',
    initialExternalSettings.org || getEnvVar(initialExternalEnv, 'INFLUX_ORG', INFLUX_DEFAULTS.org)
  )
);
const influxInitBucket = ref(
  getEnvVar(
    initialLocalEnv,
    'DOCKER_INFLUXDB_INIT_BUCKET',
    initialExternalSettings.bucket ||
      getEnvVar(initialExternalEnv, 'INFLUX_BUCKET', INFLUX_DEFAULTS.bucket)
  )
);
const influxInitToken = ref(
  getEnvVar(
    initialLocalEnv,
    'DOCKER_INFLUXDB_INIT_ADMIN_TOKEN',
    initialExternalSettings.token || getEnvVar(initialExternalEnv, 'INFLUX_TOKEN', '')
  )
);
const showInfluxPassword = ref(false);
const showInfluxToken = ref(false);
const hasMounted = ref(false);

const basyxConfig = computed(() => appStore.getBasyxConfig);
const isUIEnabled = computed(() => appStore.getUserInterface);
const telegrafConfigStore = computed(() => appStore.getTelegrafConf);
const dockerComposeConfigObject = computed(() => appStore.getDockerComposeConfig);

watch(
  () => appStore.getTimeSeriesData,
  enabled => {
    updateConfig(enabled);
  },
  { immediate: true }
);

watch(telegrafConfigText, text => {
  appStore.setTelegrafConf(
    !includeTelegraf.value || validateTelegrafConfig(text).message
      ? undefined
      : new File([text], 'telegraf.conf', { type: 'text/plain' })
  );
});

watch(
  () => dockerComposeConfigObject.value?.value,
  () => {
    syncInfluxSettingsFromCompose();
  },
  { immediate: true }
);

onMounted(async () => {
  hasMounted.value = true;
  ensureInfluxTokenAfterHydration();
  if (telegrafConfigStore.value) {
    telegrafConfigFile.value = telegrafConfigStore.value;
    telegrafConfigText.value = await telegrafConfigStore.value.text();
  } else {
    telegrafConfigText.value = defaultTelegrafConfig();
  }
  if (!includeTelegraf.value) {
    appStore.setTelegrafConf(undefined);
  }
});

function createInfluxToken(): string {
  const bytes = new Uint8Array(32);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function getEnvVar(env: string[], key: string, fallback: string): string {
  const prefix = `${key}=`;
  const entry = env.find(item => item.startsWith(prefix));
  if (!entry) {
    return fallback;
  }
  return entry.slice(prefix.length);
}

function setEnvVar(env: string[], key: string, value: string): void {
  const prefix = `${key}=`;
  const index = env.findIndex(item => item.startsWith(prefix));
  if (index >= 0) {
    env[index] = `${key}=${value}`;
    return;
  }
  env.push(`${key}=${value}`);
}

function getDockerServices(): {
  localDockerComposeConfig: { name?: string; value?: string | Record<string, unknown> };
  dockerComposeConfig: DockerComposeConfigValue;
  services: Record<string, DockerService>;
} | null {
  if (!dockerComposeConfigObject.value) {
    return null;
  }

  const localDockerComposeConfig = { ...dockerComposeConfigObject.value };
  const dockerComposeConfig = localDockerComposeConfig.value;
  if (
    !dockerComposeConfig ||
    typeof dockerComposeConfig === 'string' ||
    !dockerComposeConfig.services
  ) {
    return null;
  }

  const typedDockerComposeConfig = dockerComposeConfig as DockerComposeConfigValue;
  return {
    localDockerComposeConfig,
    dockerComposeConfig: typedDockerComposeConfig,
    services: typedDockerComposeConfig.services,
  };
}

function getInfluxEnvAsArray(service: DockerService): string[] {
  if (Array.isArray(service.environment)) {
    return service.environment;
  }

  if (service.environment && typeof service.environment === 'object') {
    const envArray = Object.entries(service.environment).map(([key, value]) => `${key}=${value}`);
    service.environment = envArray;
    return envArray;
  }

  const envArray: string[] = [];
  service.environment = envArray;
  return envArray;
}

function normalizeInfluxSettings(): InfluxSettings {
  const token = influxInitToken.value.trim();
  influxInitToken.value = token;

  return {
    username: influxInitUsername.value.trim() || INFLUX_DEFAULTS.username,
    password: influxInitPassword.value || INFLUX_DEFAULTS.password,
    org: influxInitOrg.value.trim() || INFLUX_DEFAULTS.org,
    bucket: influxInitBucket.value.trim() || INFLUX_DEFAULTS.bucket,
    token,
  };
}

function syncAasUiInfluxToken(services: Record<string, DockerService>, token: string): void {
  if (!isUIEnabled.value || !services['aas-ui']) {
    return;
  }

  const aasUi = services['aas-ui'];
  if (!aasUi.environment) {
    aasUi.environment = {};
  }

  if (Array.isArray(aasUi.environment)) {
    setEnvVar(aasUi.environment, 'INFLUXDB_TOKEN', token);
    return;
  }

  aasUi.environment.INFLUXDB_TOKEN = token;
}

function syncTelegrafInfluxSettings(services: Record<string, DockerService>, token: string): void {
  const telegraf = services.telegraf;
  if (!telegraf) return;
  const environment = getInfluxEnvAsArray(telegraf);
  setEnvVar(
    environment,
    'INFLUX_URL',
    includeLocalInfluxdb.value ? 'http://influxdb:8086' : externalInfluxUrl.value.trim()
  );
  setEnvVar(environment, 'INFLUX_TOKEN', token);
  setEnvVar(environment, 'INFLUX_ORG', influxInitOrg.value.trim());
  setEnvVar(environment, 'INFLUX_BUCKET', influxInitBucket.value.trim());
  if (includeLocalInfluxdb.value) telegraf.depends_on = ['influxdb'];
  else delete telegraf.depends_on;
}

function removeAasUiInfluxToken(services: Record<string, DockerService>): void {
  if (!isUIEnabled.value || !services['aas-ui']?.environment) {
    return;
  }

  const aasUiEnv = services['aas-ui'].environment;
  if (Array.isArray(aasUiEnv)) {
    const tokenVarIndex = aasUiEnv.findIndex(item => item.startsWith('INFLUXDB_TOKEN='));
    if (tokenVarIndex >= 0) {
      aasUiEnv.splice(tokenVarIndex, 1);
    }
    return;
  }

  delete aasUiEnv.INFLUXDB_TOKEN;
}

function upsertInfluxService(
  services: Record<string, DockerService>,
  settings: InfluxSettings,
  createFreshTokenIfMissing: boolean
): void {
  if (!services['influxdb']) {
    if (createFreshTokenIfMissing && hasMounted.value) {
      settings.token = createInfluxToken();
      influxInitToken.value = settings.token;
    }

    services['influxdb'] = {
      image: 'influxdb:2',
      container_name: 'influxdb',
      ports: ['8086:8086', '9999:9999'],
      volumes: ['./influxdb/data:/var/lib/influxdb2', './influxdb/config:/etc/influxdb2'],
      environment: [
        'DOCKER_INFLUXDB_INIT_MODE=setup',
        `DOCKER_INFLUXDB_INIT_USERNAME=${settings.username}`,
        `DOCKER_INFLUXDB_INIT_PASSWORD=${settings.password}`,
        `DOCKER_INFLUXDB_INIT_ORG=${settings.org}`,
        `DOCKER_INFLUXDB_INIT_BUCKET=${settings.bucket}`,
        `DOCKER_INFLUXDB_INIT_ADMIN_TOKEN=${settings.token}`,
      ],
      restart: 'always',
    };
    return;
  }

  const influxdbService = services['influxdb'];
  if (!influxdbService.ports) {
    influxdbService.ports = ['8086:8086', '9999:9999'];
  }
  if (!influxdbService.volumes) {
    influxdbService.volumes = [
      './influxdb/data:/var/lib/influxdb2',
      './influxdb/config:/etc/influxdb2',
    ];
  }
  if (!influxdbService.restart) {
    influxdbService.restart = 'always';
  }

  const env = getInfluxEnvAsArray(influxdbService);
  const currentToken = getEnvVar(env, 'DOCKER_INFLUXDB_INIT_ADMIN_TOKEN', '');
  const finalToken =
    settings.token ||
    currentToken ||
    (createFreshTokenIfMissing && hasMounted.value ? createInfluxToken() : '');
  influxInitToken.value = finalToken;

  setEnvVar(env, 'DOCKER_INFLUXDB_INIT_MODE', 'setup');
  setEnvVar(env, 'DOCKER_INFLUXDB_INIT_USERNAME', settings.username);
  setEnvVar(env, 'DOCKER_INFLUXDB_INIT_PASSWORD', settings.password);
  setEnvVar(env, 'DOCKER_INFLUXDB_INIT_ORG', settings.org);
  setEnvVar(env, 'DOCKER_INFLUXDB_INIT_BUCKET', settings.bucket);
  setEnvVar(env, 'DOCKER_INFLUXDB_INIT_ADMIN_TOKEN', finalToken);
}

function syncInfluxSettingsFromCompose(): void {
  const compose = getDockerServices();
  if (!compose) {
    return;
  }

  const influxService = compose.services['influxdb'];
  if (!influxService) {
    const stored = appStore.getExternalInfluxSettings;
    const env = compose.services.telegraf ? getInfluxEnvAsArray(compose.services.telegraf) : [];
    const url = stored.url || getEnvVar(env, 'INFLUX_URL', '');
    externalInfluxUrl.value = url;
    influxInitOrg.value = stored.org || getEnvVar(env, 'INFLUX_ORG', INFLUX_DEFAULTS.org);
    influxInitBucket.value =
      stored.bucket || getEnvVar(env, 'INFLUX_BUCKET', INFLUX_DEFAULTS.bucket);
    influxInitToken.value = stored.token || getEnvVar(env, 'INFLUX_TOKEN', '');
    return;
  }

  includeLocalInfluxdb.value = true;

  const env = getInfluxEnvAsArray(influxService);
  influxInitUsername.value = getEnvVar(
    env,
    'DOCKER_INFLUXDB_INIT_USERNAME',
    INFLUX_DEFAULTS.username
  );
  influxInitPassword.value = getEnvVar(
    env,
    'DOCKER_INFLUXDB_INIT_PASSWORD',
    INFLUX_DEFAULTS.password
  );
  influxInitOrg.value = getEnvVar(env, 'DOCKER_INFLUXDB_INIT_ORG', INFLUX_DEFAULTS.org);
  influxInitBucket.value = getEnvVar(env, 'DOCKER_INFLUXDB_INIT_BUCKET', INFLUX_DEFAULTS.bucket);
  influxInitToken.value = getEnvVar(env, 'DOCKER_INFLUXDB_INIT_ADMIN_TOKEN', '');
}

function addInfluxDBToDockerCompose(createFreshTokenIfMissing = true): void {
  const compose = getDockerServices();
  if (!compose) {
    return;
  }

  const settings = normalizeInfluxSettings();
  if (includeLocalInfluxdb.value)
    upsertInfluxService(compose.services, settings, createFreshTokenIfMissing);
  else {
    delete compose.services.influxdb;
    appStore.updateExternalInfluxSettings({
      url: externalInfluxUrl.value,
      org: settings.org,
      bucket: settings.bucket,
      token: settings.token,
    });
  }

  const influxService = compose.services.influxdb;
  const env = influxService ? getInfluxEnvAsArray(influxService) : [];
  const token = includeLocalInfluxdb.value
    ? getEnvVar(env, 'DOCKER_INFLUXDB_INIT_ADMIN_TOKEN', settings.token)
    : settings.token;
  syncAasUiInfluxToken(compose.services, token);
  syncTelegrafInfluxSettings(compose.services, token);

  compose.localDockerComposeConfig.value = compose.dockerComposeConfig;
  appStore.setDockerComposeConfig(compose.localDockerComposeConfig);
}

function ensureInfluxTokenAfterHydration(): void {
  if (!appStore.getTimeSeriesData || !includeLocalInfluxdb.value || influxInitToken.value.trim()) {
    return;
  }

  influxInitToken.value = createInfluxToken();
  addInfluxDBToDockerCompose(false);
}

function removeInfluxDBFromDockerCompose(): void {
  const compose = getDockerServices();
  if (!compose) {
    return;
  }

  if (compose.services['influxdb']) {
    delete compose.services['influxdb'];
  }

  removeAasUiInfluxToken(compose.services);

  compose.localDockerComposeConfig.value = compose.dockerComposeConfig;
  appStore.setDockerComposeConfig(compose.localDockerComposeConfig);
}

function addTelegrafToDockerCompose(): void {
  const compose = getDockerServices();
  if (!compose) {
    return;
  }

  if (!compose.services['telegraf']) {
    compose.services['telegraf'] = {
      image: 'telegraf:1.29.1',
      container_name: 'telegraf',
      volumes: ['./telegraf/telegraf.conf:/etc/telegraf/telegraf.conf:ro'],
      hostname: 'basyx_host',
      restart: 'always',
      ...(includeLocalInfluxdb.value ? { depends_on: ['influxdb'] } : {}),
      environment: [],
    };
  }
  syncTelegrafInfluxSettings(compose.services, influxInitToken.value);
  compose.localDockerComposeConfig.value = compose.dockerComposeConfig;
  appStore.setDockerComposeConfig(compose.localDockerComposeConfig);
}

function removeTelegrafFromDockerCompose(): void {
  const compose = getDockerServices();
  if (!compose) {
    return;
  }

  if (compose.services['telegraf']) {
    delete compose.services['telegraf'];
    compose.localDockerComposeConfig.value = compose.dockerComposeConfig;
    appStore.setDockerComposeConfig(compose.localDockerComposeConfig);
  }
}

function applyInfluxSettings(): void {
  if (!influxSettingsValid.value) return;
  if (!appStore.getTimeSeriesData) {
    appStore.updateTimeSeriesData(true);
  }
  addInfluxDBToDockerCompose(false);
}

function goNext(): void {
  if (selection.value === 'addTSD') {
    if ((includeTelegraf.value && telegrafError.value) || !influxSettingsValid.value) return;
    applyInfluxSettings();
  }
  navigateTo('/get-started/visualization/ui');
}

function onInfluxModeChange(): void {
  // An external provider must supply its own token; never reuse a generated local admin token.
  appStore.updateIncludeLocalInfluxDb(includeLocalInfluxdb.value);
  influxInitToken.value = includeLocalInfluxdb.value ? createInfluxToken() : '';
  if (appStore.getTimeSeriesData) {
    addInfluxDBToDockerCompose(false);
    if (includeTelegraf.value) addTelegrafToDockerCompose();
    else removeTelegrafFromDockerCompose();
    updateInfluxConfigItem();
  }
}

function onTelegrafModeChange(): void {
  appStore.updateIncludeTelegraf(includeTelegraf.value);
  if (!appStore.getTimeSeriesData) return;

  addInfluxDBToDockerCompose(false);
  if (includeTelegraf.value) {
    addTelegrafToDockerCompose();
    if (!telegrafConfigText.value) telegrafConfigText.value = defaultTelegrafConfig();
    if (!validateTelegrafConfig(telegrafConfigText.value).message) {
      appStore.setTelegrafConf(
        new File([telegrafConfigText.value], 'telegraf.conf', { type: 'text/plain' })
      );
    }
  } else {
    removeTelegrafFromDockerCompose();
    appStore.setTelegrafConf(undefined);
  }
  updateTelegrafConfigItem();
}

function regenerateInfluxToken(): void {
  influxInitToken.value = createInfluxToken();
  if (appStore.getTimeSeriesData) {
    addInfluxDBToDockerCompose(false);
  }
}

function resetInfluxDefaults(): void {
  influxInitUsername.value = INFLUX_DEFAULTS.username;
  influxInitPassword.value = INFLUX_DEFAULTS.password;
  influxInitOrg.value = INFLUX_DEFAULTS.org;
  influxInitBucket.value = INFLUX_DEFAULTS.bucket;
  influxInitToken.value = createInfluxToken();
  if (appStore.getTimeSeriesData) {
    addInfluxDBToDockerCompose(false);
  }
}

function updateInfluxConfigItem(): void {
  const items = basyxConfig.value.filter((item: BasyxConfigItem) => item.id !== 'comp-influxdb');
  if (appStore.getTimeSeriesData && includeLocalInfluxdb.value) {
    items.push({
      id: 'comp-influxdb',
      title: 'InfluxDB',
      children: [
        { id: 'ovw-influxdb-summary', title: 'Runtime & Storage', type: 'overview' },
        { id: 'cfg-influxdb', title: 'Docker', type: 'config' },
      ],
    });
  }
  appStore.updateBasyxConfig(items);
}

function updateTelegrafConfigItem(): void {
  const items = basyxConfig.value.filter((item: BasyxConfigItem) => item.id !== 'comp-telegraf');
  if (appStore.getTimeSeriesData && includeTelegraf.value) {
    items.push({
      id: 'comp-telegraf',
      title: 'Telegraf',
      children: [
        { id: 'ovw-telegraf-summary', title: 'Collector Setup', type: 'overview' },
        { id: 'cfg-telegraf', title: 'Docker', type: 'config' },
      ],
    });
  }
  appStore.updateBasyxConfig(items);
}

async function loadTelegrafConf(): Promise<void> {
  const file = telegrafConfigFile.value;
  if (file) telegrafConfigText.value = await file.text();
}

function updateConfig(enabled = appStore.getTimeSeriesData): void {
  if (enabled) {
    addInfluxDBToDockerCompose(true);
    if (includeTelegraf.value) addTelegrafToDockerCompose();
    else removeTelegrafFromDockerCompose();

    const basyxConfigCopy = [...basyxConfig.value];

    if (
      includeLocalInfluxdb.value &&
      !basyxConfigCopy.some((item: BasyxConfigItem) => item.id === 'comp-influxdb')
    ) {
      basyxConfigCopy.push({
        id: 'comp-influxdb',
        title: 'InfluxDB',
        children: [
          {
            id: 'ovw-influxdb-summary',
            title: 'Runtime & Storage',
            type: 'overview',
          },
          {
            id: 'cfg-influxdb',
            title: 'Docker',
            type: 'config',
          },
        ],
      });
    }
    if (!includeLocalInfluxdb.value) {
      const index = basyxConfigCopy.findIndex(item => item.id === 'comp-influxdb');
      if (index !== -1) basyxConfigCopy.splice(index, 1);
    }

    if (
      includeTelegraf.value &&
      !basyxConfigCopy.some((item: BasyxConfigItem) => item.id === 'comp-telegraf')
    ) {
      basyxConfigCopy.push({
        id: 'comp-telegraf',
        title: 'Telegraf',
        children: [
          {
            id: 'ovw-telegraf-summary',
            title: 'Collector Setup',
            type: 'overview',
          },
          {
            id: 'cfg-telegraf',
            title: 'Docker',
            type: 'config',
          },
        ],
      });
    }
    if (!includeTelegraf.value) {
      const index = basyxConfigCopy.findIndex(item => item.id === 'comp-telegraf');
      if (index !== -1) basyxConfigCopy.splice(index, 1);
    }

    appStore.updateBasyxConfig(basyxConfigCopy);
  } else {
    removeInfluxDBFromDockerCompose();
    removeTelegrafFromDockerCompose();

    let basyxConfigCopy = [...basyxConfig.value];
    basyxConfigCopy = basyxConfigCopy.filter(
      (item: BasyxConfigItem) => item.id !== 'comp-influxdb'
    );
    basyxConfigCopy = basyxConfigCopy.filter(
      (item: BasyxConfigItem) => item.id !== 'comp-telegraf'
    );

    appStore.updateBasyxConfig(basyxConfigCopy);
  }
}
</script>
