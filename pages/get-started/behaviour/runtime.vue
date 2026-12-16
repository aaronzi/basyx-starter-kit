<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-8 px-md-12" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-8 text-header">{{ t('runtime.title') }}</h1>
    <p class="text-normalText mt-8 mb-5 text-subtitle-1">
      {{ t('runtime.description') }} <code>docker-compose.yml</code>.
    </p>

    <v-alert color="alertCard" class="mb-8">
      <div class="font-weight-medium text-header">{{ t('runtime.safe') }}</div>
      <p class="text-subheader font-weight-medium mt-2 mb-0">{{ t('runtime.defaults') }}</p>
    </v-alert>

    <v-expansion-panels class="setup-config-panels mb-8" multiple :model-value="[0]">
      <v-expansion-panel :title="t('runtime.http')">
        <v-expansion-panel-text>
          <v-row density="compact" class="runtime-field-row">
            <v-col cols="12" md="6">
              <v-select
                v-model="strictVerification"
                :items="verificationModes"
                label="SERVER_STRICTVERIFICATION"
                variant="solo-filled"
                :hint="t('runtime.verification')"
                persistent-hint
              >
                <template #append-inner><HelpTooltip :text="t('runtime.strict')" /></template>
              </v-select>
            </v-col>
            <v-col cols="12" md="6" class="runtime-field-stack">
              <v-switch
                v-model="verificationEndpointAvailable"
                color="primary"
                :label="t('runtime.endpoint')"
                hide-details
              />
              <v-switch
                v-model="cacheEnabled"
                color="primary"
                :label="t('runtime.cache')"
                hide-details
              />
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel :title="t('runtime.timeouts')">
        <v-expansion-panel-text>
          <v-row density="compact" class="runtime-field-row">
            <v-col
              v-for="(timeout, index) in timeoutFields"
              :key="timeout.key"
              cols="12"
              :md="index === timeoutFields.length - 1 ? 12 : 6"
            >
              <v-number-input
                v-model="timeout.model.value"
                :label="timeout.key"
                :min="1"
                variant="solo-filled"
                hide-details="auto"
                :hint="timeout.hint"
                persistent-hint
              />
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel title="CORS">
        <v-expansion-panel-text>
          <v-row density="compact" class="runtime-field-row">
            <v-col cols="12">
              <v-text-field
                v-model="corsOrigins"
                label="CORS_ALLOWEDORIGINS"
                variant="solo-filled"
                :hint="t('runtime.origins')"
                persistent-hint
              >
                <template #append-inner><HelpTooltip :text="t('runtime.corsHint')" /></template>
              </v-text-field>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="corsMethods"
                label="CORS_ALLOWEDMETHODS"
                variant="solo-filled"
                :hint="t('runtime.methods')"
                persistent-hint
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="corsHeaders"
                label="CORS_ALLOWEDHEADERS"
                variant="solo-filled"
                :hint="t('runtime.headers')"
                persistent-hint
              />
            </v-col>
            <v-col cols="12">
              <v-switch
                v-model="corsAllowCredentials"
                color="primary"
                :label="t('runtime.credentials')"
                hide-details
              />
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel :title="t('runtime.limits')">
        <v-expansion-panel-text>
          <v-row density="compact" class="runtime-field-row runtime-limits-row">
            <v-col cols="12" md="6" class="runtime-field-stack runtime-limit-main">
              <v-switch
                v-model="enableImplicitCasts"
                color="primary"
                :label="t('runtime.casts')"
                hide-details
              />
              <v-switch
                v-model="enableDescriptorDebug"
                color="primary"
                :label="t('runtime.diagnostics')"
                hide-details
              />
              <v-switch
                v-model="enableCustomHeaderInjection"
                color="primary"
                :label="t('runtime.middleware')"
                hide-details
              />
              <v-switch
                v-model="singularSupplementalSemanticId"
                color="primary"
                :label="t('runtime.singular')"
                hide-details
              />
              <v-switch
                v-model="trustProxyHeaders"
                color="primary"
                :label="t('runtime.proxy')"
                hide-details
              />
              <v-text-field
                v-if="trustProxyHeaders"
                v-model="trustedProxyCidrs"
                label="GENERAL_TRUSTEDPROXYCIDRS"
                variant="solo-filled"
                :hint="t('runtime.cidrs')"
                persistent-hint
              />
            </v-col>
            <v-col cols="12" md="6" class="runtime-field-stack runtime-limit-main">
              <v-number-input
                v-model="bulkBatchLimit"
                :label="t('runtime.batch')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                :hint="t('runtime.rows')"
                persistent-hint
              />
              <v-number-input
                v-model="paginationDefaultLimit"
                :label="t('runtime.pageSize')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                :hint="t('runtime.pageHint')"
                persistent-hint
              />
              <v-number-input
                v-model="paginationMaxLimit"
                :label="t('runtime.maxPage')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                :hint="t('runtime.maxPageHint')"
                persistent-hint
              />
              <v-number-input
                v-model="uploadMaxMiB"
                :label="t('runtime.upload')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                :hint="t('runtime.bytes')"
                persistent-hint
              />
              <v-number-input
                v-model="delegatedResponseMaxMiB"
                :label="t('runtime.response')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                :hint="t('runtime.responseHint')"
                persistent-hint
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-number-input
                v-model="aasxMaxPartCount"
                :label="t('runtime.parts')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                hide-details="auto"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-number-input
                v-model="aasxMaxTotalMiB"
                :label="t('runtime.expanded')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                :hint="t('runtime.minExpanded')"
                persistent-hint
              />
            </v-col>
            <v-col cols="12" md="4" class="runtime-limit-small">
              <v-number-input
                v-model="aasxMetadataMiB"
                :label="t('runtime.metadata')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                hide-details="auto"
              />
            </v-col>
            <v-col cols="12" md="4" class="runtime-limit-small">
              <v-number-input
                v-model="aasxPartMiB"
                :label="t('runtime.part')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                hide-details="auto"
              />
            </v-col>
            <v-col cols="12" md="4" class="runtime-limit-small">
              <v-number-input
                v-model="aasxThumbnailMiB"
                :label="t('runtime.thumbnail')"
                :min="1"
                variant="solo-filled"
                control-variant="stacked"
                hide-details="auto"
              />
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel>
        <v-expansion-panel-title>
          {{ t('runtime.mcp') }}
          <v-chip class="ml-2" size="x-small" color="warning" variant="tonal">{{
            t('runtime.experimental')
          }}</v-chip>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <p class="text-normalText mb-4">{{ t('runtime.mcpHint') }}</p>
          <v-row density="compact" class="runtime-field-row">
            <v-col cols="12" md="6">
              <v-switch
                v-model="mcpEnabled"
                color="primary"
                :label="t('runtime.enableMcp')"
                :hint="t('runtime.version')"
                persistent-hint
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-switch
                v-model="mcpWritesEnabled"
                color="primary"
                :label="t('runtime.writes')"
                :disabled="!mcpEnabled"
                :hint="t('runtime.writesHint')"
                persistent-hint
              />
            </v-col>
          </v-row>
          <template v-if="mcpEnabled">
            <p class="text-normalText mt-4 mb-2">
              {{ t('runtime.endpointLabel') }} <code>{{ mcpUrl }}</code>
            </p>
            <div v-for="item in mcpCommands" :key="item.client" class="mb-2">
              <span class="text-caption text-medium-emphasis">{{ item.client }}</span>
              <code class="d-block mcp-command">{{ item.command }}</code>
            </div>
            <v-alert type="info" variant="tonal" density="compact" class="mt-4">
              {{ t('runtime.security') }}
            </v-alert>
          </template>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <v-btn class="mb-2" block variant="tonal" @click="applySettings">{{
      t('runtime.apply')
    }}</v-btn>
    <v-btn class="mb-8" block color="secondary" variant="text" @click="resetToDefaults">
      {{ t('common.reset') }}
    </v-btn>

    <v-card-actions class="px-0 mb-8">
      <v-btn variant="tonal" prepend-icon="mdi-arrow-left" to="/get-started/application">{{
        t('common.back')
      }}</v-btn>
      <v-spacer />
      <v-btn variant="tonal" color="primary" append-icon="mdi-arrow-right" @click="goNext">{{
        t('common.next')
      }}</v-btn>
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import { envBoolean, envNumber, readServiceEnvironment } from '@/utils/dockerEnvironment';
import { mcpClientCommands, readMcpSettings } from '@/utils/mcp';

const t = useTranslations();

defineOptions({ name: 'RuntimeConfiguration' });

useSeoMeta({
  title: () => t('runtime.title') + ' | Eclipse BaSyx™',
  ogTitle: () => t('runtime.title') + ' | Eclipse BaSyx™',
});

const MIB = 1024 * 1024;
const DEFAULTS = {
  strictVerification: 'permissive',
  verificationEndpointAvailable: true,
  cacheEnabled: false,
  readHeaderTimeout: 15,
  readTimeout: 300,
  writeTimeout: 300,
  idleTimeout: 60,
  shutdownTimeout: 10,
  paginationDefaultLimit: 100,
  paginationMaxLimit: 1000,
  corsOrigins: '*',
  corsMethods: 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  corsHeaders: '*',
  corsAllowCredentials: true,
  enableImplicitCasts: true,
  enableDescriptorDebug: false,
  enableCustomHeaderInjection: false,
  singularSupplementalSemanticId: false,
  trustProxyHeaders: false,
  trustedProxyCidrs: '',
  bulkBatchLimit: 1000,
  uploadMaxMiB: 128,
  delegatedResponseMaxMiB: 1,
  aasxMaxPartCount: 10000,
  aasxMetadataMiB: 16,
  aasxPartMiB: 128,
  aasxMaxTotalMiB: 512,
  aasxThumbnailMiB: 16,
  mcpEnabled: false,
  mcpWritesEnabled: false,
};

const appStore = useAppStore();
const compose = computed(() => appStore.getDockerComposeConfig?.value);
const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('runtime.title'), to: '/get-started/behaviour/runtime' },
]);
const verificationModes = ['off', 'permissive', 'strict'];

const strictVerification = ref(DEFAULTS.strictVerification);
const verificationEndpointAvailable = ref(DEFAULTS.verificationEndpointAvailable);
const cacheEnabled = ref(DEFAULTS.cacheEnabled);
const readHeaderTimeout = ref(DEFAULTS.readHeaderTimeout);
const readTimeout = ref(DEFAULTS.readTimeout);
const writeTimeout = ref(DEFAULTS.writeTimeout);
const idleTimeout = ref(DEFAULTS.idleTimeout);
const shutdownTimeout = ref(DEFAULTS.shutdownTimeout);
const paginationDefaultLimit = ref(DEFAULTS.paginationDefaultLimit);
const paginationMaxLimit = ref(DEFAULTS.paginationMaxLimit);
const corsOrigins = ref(DEFAULTS.corsOrigins);
const corsMethods = ref(DEFAULTS.corsMethods);
const corsHeaders = ref(DEFAULTS.corsHeaders);
const corsAllowCredentials = ref(DEFAULTS.corsAllowCredentials);
const enableImplicitCasts = ref(DEFAULTS.enableImplicitCasts);
const enableDescriptorDebug = ref(DEFAULTS.enableDescriptorDebug);
const enableCustomHeaderInjection = ref(DEFAULTS.enableCustomHeaderInjection);
const singularSupplementalSemanticId = ref(DEFAULTS.singularSupplementalSemanticId);
const trustProxyHeaders = ref(DEFAULTS.trustProxyHeaders);
const trustedProxyCidrs = ref(DEFAULTS.trustedProxyCidrs);
const bulkBatchLimit = ref(DEFAULTS.bulkBatchLimit);
const uploadMaxMiB = ref(DEFAULTS.uploadMaxMiB);
const delegatedResponseMaxMiB = ref(DEFAULTS.delegatedResponseMaxMiB);
const aasxMaxPartCount = ref(DEFAULTS.aasxMaxPartCount);
const aasxMetadataMiB = ref(DEFAULTS.aasxMetadataMiB);
const aasxPartMiB = ref(DEFAULTS.aasxPartMiB);
const aasxMaxTotalMiB = ref(DEFAULTS.aasxMaxTotalMiB);
const aasxThumbnailMiB = ref(DEFAULTS.aasxThumbnailMiB);
const mcpEnabled = ref(DEFAULTS.mcpEnabled);
const mcpWritesEnabled = ref(DEFAULTS.mcpWritesEnabled);
const mcpUrl = computed(() => readMcpSettings(readServiceEnvironment(compose.value), {}).url);
const mcpCommands = computed(() => mcpClientCommands(mcpUrl.value));

const timeoutFields = computed(() => [
  {
    key: 'SERVER_READ_HEADER_TIMEOUT_SECONDS',
    model: readHeaderTimeout,
    hint: t('runtime.header'),
  },
  {
    key: 'SERVER_READ_TIMEOUT_SECONDS',
    model: readTimeout,
    hint: t('runtime.read'),
  },
  { key: 'SERVER_WRITE_TIMEOUT_SECONDS', model: writeTimeout, hint: t('runtime.write') },
  { key: 'SERVER_IDLE_TIMEOUT_SECONDS', model: idleTimeout, hint: t('runtime.idle') },
  {
    key: 'SERVER_SHUTDOWN_TIMEOUT_SECONDS',
    model: shutdownTimeout,
    hint: t('runtime.shutdown'),
  },
]);

function syncFromCompose(): void {
  const env = readServiceEnvironment(compose.value);
  strictVerification.value = env.SERVER_STRICTVERIFICATION || DEFAULTS.strictVerification;
  verificationEndpointAvailable.value = envBoolean(
    env.SERVER_VERIFICATIONENDPOINTAVAILABLE,
    DEFAULTS.verificationEndpointAvailable
  );
  cacheEnabled.value = envBoolean(env.SERVER_CACHEENABLED, DEFAULTS.cacheEnabled);
  readHeaderTimeout.value = envNumber(
    env.SERVER_READ_HEADER_TIMEOUT_SECONDS,
    DEFAULTS.readHeaderTimeout
  );
  readTimeout.value = envNumber(env.SERVER_READ_TIMEOUT_SECONDS, DEFAULTS.readTimeout);
  writeTimeout.value = envNumber(env.SERVER_WRITE_TIMEOUT_SECONDS, DEFAULTS.writeTimeout);
  idleTimeout.value = envNumber(env.SERVER_IDLE_TIMEOUT_SECONDS, DEFAULTS.idleTimeout);
  shutdownTimeout.value = envNumber(env.SERVER_SHUTDOWN_TIMEOUT_SECONDS, DEFAULTS.shutdownTimeout);
  paginationDefaultLimit.value = envNumber(
    env.SERVER_PAGINATION_DEFAULT_LIMIT,
    DEFAULTS.paginationDefaultLimit
  );
  paginationMaxLimit.value = envNumber(
    env.SERVER_PAGINATION_MAX_LIMIT,
    DEFAULTS.paginationMaxLimit
  );
  corsOrigins.value = env.CORS_ALLOWEDORIGINS || DEFAULTS.corsOrigins;
  corsMethods.value = env.CORS_ALLOWEDMETHODS || DEFAULTS.corsMethods;
  corsHeaders.value = env.CORS_ALLOWEDHEADERS || DEFAULTS.corsHeaders;
  corsAllowCredentials.value = envBoolean(env.CORS_ALLOWCREDENTIALS, DEFAULTS.corsAllowCredentials);
  enableImplicitCasts.value = envBoolean(
    env.GENERAL_ENABLEIMPLICITCASTS,
    DEFAULTS.enableImplicitCasts
  );
  enableDescriptorDebug.value = envBoolean(
    env.GENERAL_ENABLEDESCRIPTORDEBUG,
    DEFAULTS.enableDescriptorDebug
  );
  enableCustomHeaderInjection.value = envBoolean(
    env.GENERAL_ENABLECUSTOMMIDDLEWAREHEADERINJECTION,
    DEFAULTS.enableCustomHeaderInjection
  );
  singularSupplementalSemanticId.value = envBoolean(
    env.GENERAL_SUPPORTSSINGULARSUPPLEMENTALSEMANTICID,
    DEFAULTS.singularSupplementalSemanticId
  );
  trustProxyHeaders.value = envBoolean(env.GENERAL_TRUSTPROXYHEADERS, DEFAULTS.trustProxyHeaders);
  trustedProxyCidrs.value = env.GENERAL_TRUSTEDPROXYCIDRS || DEFAULTS.trustedProxyCidrs;
  bulkBatchLimit.value = envNumber(env.GENERAL_BULK_BATCH_LIMIT, DEFAULTS.bulkBatchLimit);
  uploadMaxMiB.value = Math.round(
    envNumber(env.GENERAL_UPLOADMAXSIZEBYTES, DEFAULTS.uploadMaxMiB * MIB) / MIB
  );
  delegatedResponseMaxMiB.value = Math.round(
    envNumber(
      env.GENERAL_DELEGATEDOPERATIONRESPONSEMAXSIZEBYTES,
      DEFAULTS.delegatedResponseMaxMiB * MIB
    ) / MIB
  );
  aasxMaxPartCount.value = envNumber(env.GENERAL_AASXMAXPARTCOUNT, DEFAULTS.aasxMaxPartCount);
  aasxMetadataMiB.value = Math.round(
    envNumber(env.GENERAL_AASXMAXOPCMETADATASIZEBYTES, DEFAULTS.aasxMetadataMiB * MIB) / MIB
  );
  aasxPartMiB.value = Math.round(
    envNumber(env.GENERAL_AASXMAXPARTEXPANDEDSIZEBYTES, DEFAULTS.aasxPartMiB * MIB) / MIB
  );
  aasxMaxTotalMiB.value = Math.round(
    envNumber(env.GENERAL_AASXMAXTOTALEXPANDEDSIZEBYTES, DEFAULTS.aasxMaxTotalMiB * MIB) / MIB
  );
  aasxThumbnailMiB.value = Math.round(
    envNumber(env.GENERAL_AASXMAXTHUMBNAILSIZEBYTES, DEFAULTS.aasxThumbnailMiB * MIB) / MIB
  );
  mcpEnabled.value = envBoolean(env.MCP_ENABLED, DEFAULTS.mcpEnabled);
  mcpWritesEnabled.value = envBoolean(env.MCP_WRITESENABLED, DEFAULTS.mcpWritesEnabled);
}

function applySettings(): void {
  appStore.updateServiceEnvironment(
    'aas-environment',
    {
      SERVER_CACHEENABLED: String(cacheEnabled.value),
      SERVER_STRICTVERIFICATION: strictVerification.value,
      SERVER_VERIFICATIONENDPOINTAVAILABLE: String(verificationEndpointAvailable.value),
      SERVER_READ_HEADER_TIMEOUT_SECONDS: String(Math.max(1, readHeaderTimeout.value)),
      SERVER_READ_TIMEOUT_SECONDS: String(Math.max(1, readTimeout.value)),
      SERVER_WRITE_TIMEOUT_SECONDS: String(Math.max(1, writeTimeout.value)),
      SERVER_IDLE_TIMEOUT_SECONDS: String(Math.max(1, idleTimeout.value)),
      SERVER_SHUTDOWN_TIMEOUT_SECONDS: String(Math.max(1, shutdownTimeout.value)),
      SERVER_PAGINATION_DEFAULT_LIMIT: String(Math.max(1, paginationDefaultLimit.value)),
      SERVER_PAGINATION_MAX_LIMIT: String(
        Math.max(paginationDefaultLimit.value, paginationMaxLimit.value, 1)
      ),
      CORS_ALLOWEDORIGINS: corsOrigins.value.trim() || DEFAULTS.corsOrigins,
      CORS_ALLOWEDMETHODS: corsMethods.value.trim() || DEFAULTS.corsMethods,
      CORS_ALLOWEDHEADERS: corsHeaders.value.trim() || DEFAULTS.corsHeaders,
      CORS_ALLOWCREDENTIALS: String(corsAllowCredentials.value),
      GENERAL_ENABLEIMPLICITCASTS: String(enableImplicitCasts.value),
      GENERAL_ENABLEDESCRIPTORDEBUG: String(enableDescriptorDebug.value),
      GENERAL_ENABLECUSTOMMIDDLEWAREHEADERINJECTION: String(enableCustomHeaderInjection.value),
      GENERAL_SUPPORTSSINGULARSUPPLEMENTALSEMANTICID: String(singularSupplementalSemanticId.value),
      GENERAL_TRUSTPROXYHEADERS: String(trustProxyHeaders.value),
      GENERAL_TRUSTEDPROXYCIDRS: trustProxyHeaders.value ? trustedProxyCidrs.value.trim() : '',
      GENERAL_BULK_BATCH_LIMIT: String(Math.max(1, bulkBatchLimit.value)),
      GENERAL_UPLOADMAXSIZEBYTES: String(Math.max(1, uploadMaxMiB.value) * MIB),
      GENERAL_DELEGATEDOPERATIONRESPONSEMAXSIZEBYTES: String(
        Math.max(1, delegatedResponseMaxMiB.value) * MIB
      ),
      GENERAL_AASXMAXPARTCOUNT: String(Math.max(1, aasxMaxPartCount.value)),
      GENERAL_AASXMAXOPCMETADATASIZEBYTES: String(Math.max(1, aasxMetadataMiB.value) * MIB),
      GENERAL_AASXMAXPARTEXPANDEDSIZEBYTES: String(Math.max(1, aasxPartMiB.value) * MIB),
      GENERAL_AASXMAXTOTALEXPANDEDSIZEBYTES: String(
        Math.max(aasxPartMiB.value, aasxMaxTotalMiB.value) * MIB
      ),
      GENERAL_AASXMAXTHUMBNAILSIZEBYTES: String(
        Math.min(Math.max(1, aasxThumbnailMiB.value), Math.max(1, aasxPartMiB.value)) * MIB
      ),
      MCP_ENABLED: String(mcpEnabled.value),
      MCP_WRITESENABLED: String(mcpEnabled.value && mcpWritesEnabled.value),
    },
    ['CORS_ALLOWEDCREDENTIALS']
  );
  appStore.syncLocalKeycloak();
}

function goNext(): void {
  applySettings();
  navigateTo('/get-started/behaviour/persistence');
}

function resetToDefaults(): void {
  strictVerification.value = DEFAULTS.strictVerification;
  verificationEndpointAvailable.value = DEFAULTS.verificationEndpointAvailable;
  cacheEnabled.value = DEFAULTS.cacheEnabled;
  readHeaderTimeout.value = DEFAULTS.readHeaderTimeout;
  readTimeout.value = DEFAULTS.readTimeout;
  writeTimeout.value = DEFAULTS.writeTimeout;
  idleTimeout.value = DEFAULTS.idleTimeout;
  shutdownTimeout.value = DEFAULTS.shutdownTimeout;
  paginationDefaultLimit.value = DEFAULTS.paginationDefaultLimit;
  paginationMaxLimit.value = DEFAULTS.paginationMaxLimit;
  corsOrigins.value = DEFAULTS.corsOrigins;
  corsMethods.value = DEFAULTS.corsMethods;
  corsHeaders.value = DEFAULTS.corsHeaders;
  corsAllowCredentials.value = DEFAULTS.corsAllowCredentials;
  enableImplicitCasts.value = DEFAULTS.enableImplicitCasts;
  enableDescriptorDebug.value = DEFAULTS.enableDescriptorDebug;
  enableCustomHeaderInjection.value = DEFAULTS.enableCustomHeaderInjection;
  singularSupplementalSemanticId.value = DEFAULTS.singularSupplementalSemanticId;
  trustProxyHeaders.value = DEFAULTS.trustProxyHeaders;
  trustedProxyCidrs.value = DEFAULTS.trustedProxyCidrs;
  bulkBatchLimit.value = DEFAULTS.bulkBatchLimit;
  uploadMaxMiB.value = DEFAULTS.uploadMaxMiB;
  delegatedResponseMaxMiB.value = DEFAULTS.delegatedResponseMaxMiB;
  aasxMaxPartCount.value = DEFAULTS.aasxMaxPartCount;
  aasxMetadataMiB.value = DEFAULTS.aasxMetadataMiB;
  aasxPartMiB.value = DEFAULTS.aasxPartMiB;
  aasxMaxTotalMiB.value = DEFAULTS.aasxMaxTotalMiB;
  aasxThumbnailMiB.value = DEFAULTS.aasxThumbnailMiB;
  mcpEnabled.value = DEFAULTS.mcpEnabled;
  mcpWritesEnabled.value = DEFAULTS.mcpWritesEnabled;
  applySettings();
}

watch(compose, syncFromCompose, { immediate: true });
</script>

<style scoped>
.runtime-field-row {
  row-gap: 12px;
}

.runtime-field-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.runtime-field-stack > :deep(.v-number-input) {
  flex: 0 0 auto;
}

.runtime-limits-row {
  container-type: inline-size;
}

.mcp-command {
  white-space: pre-wrap;
  word-break: break-all;
}

@container (max-width: 700px) {
  .runtime-limits-row > .runtime-limit-small {
    flex: 0 0 100%;
    max-width: 100%;
  }
}

@container (max-width: 600px) {
  .runtime-limits-row > .runtime-limit-main {
    flex: 0 0 100%;
    max-width: 100%;
  }
}
</style>
