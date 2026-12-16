<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container fluid class="pa-0">
    <div>
      <h2
        v-if="!props.compact"
        class="text-label-large font-weight-bold text-uppercase ma-0 px-4 pt-5"
      >
        {{ t('nav.components') }}
      </h2>
      <v-treeview
        v-model:activated="active"
        :items="items"
        item-value="id"
        activatable
        open-all
        :opened="openItems"
        :density="props.compact ? 'comfortable' : 'compact'"
        :aria-label="t('nav.components')"
        class="bg-background"
        rounded
        expand-icon="mdi-chevron-down"
        collapse-icon="mdi-chevron-up"
        slim
      >
        <template #prepend="{ item }">
          <v-icon :size="item.type ? 'small' : undefined">{{ getTreeIcon(item) }}</v-icon>
        </template>
        <template #title="{ item }">
          <v-list-item-title
            class="text-wrap text-break"
            :class="item.type ? 'text-body-medium' : 'text-title-medium'"
          >
            {{ treeTitle(item.title) }}
          </v-list-item-title>
        </template>
      </v-treeview>
    </div>

    <v-dialog
      v-model="outputDialog"
      :activator="fallbackActivator || dialogActivator"
      :open-on-click="false"
      :fullscreen="$vuetify.display.xs"
      :aria-label="treeTitle(dialogTitle)"
      width="1000"
      scrollable
      @update:model-value="active = undefined"
      @after-leave="revealDialogActivator"
    >
      <v-card>
        <v-card-title class="d-flex align-center ga-2 py-2 px-3 px-sm-4 bg-cardHeader text-wrap">
          <div class="flex-grow-1">
            <h2 class="text-title-medium text-sm-title-large ma-0">{{ treeTitle(dialogTitle) }}</h2>
            <div
              v-if="dialogSubtitle !== dialogTitle"
              class="text-body-medium text-medium-emphasis"
            >
              {{ treeTitle(dialogSubtitle) }}
            </div>
          </div>
          <v-btn
            icon="mdi-close"
            :aria-label="t('common.close')"
            variant="text"
            @click="
              outputDialog = false;
              active = undefined;
            "
          />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-3 pa-sm-4" tabindex="0">
          <template v-if="selectedItem?.type === 'config'">
            <v-alert
              variant="tonal"
              color="primary"
              density="compact"
              class="mb-3 text-body-medium"
            >
              <span class="text-normalText">{{ t('output.raw') }}</span>
            </v-alert>
            <v-textarea
              v-if="selectedRawConfig?.value"
              style="font-family: monospace"
              spellcheck="false"
              variant="outlined"
              :label="selectedRawConfig.name || t('output.config')"
              :model-value="selectedRawConfig.value"
              readonly
              bg-color="background"
              auto-grow
            />
          </template>

          <template v-else>
            <v-alert
              variant="tonal"
              color="primary"
              density="compact"
              class="mb-3 text-body-medium"
              :icon="summaryPayload?.icon || 'mdi-information-outline'"
            >
              <span class="text-normalText">{{
                summaryPayload?.description || t('output.empty')
              }}</span>
            </v-alert>

            <v-row density="compact">
              <v-col
                v-for="section in summaryPayload?.sections || []"
                :key="section.id"
                cols="12"
                md="6"
              >
                <v-card border rounded="lg" class="h-100 bg-background">
                  <v-card-title
                    class="text-title-medium text-wrap d-flex align-center ga-2 bg-cardHeader px-3 py-2"
                  >
                    <v-icon :icon="section.icon" size="18" />
                    {{ section.title }}
                  </v-card-title>
                  <v-divider />
                  <v-card-text class="pa-3 d-flex flex-column ga-2">
                    <template v-for="entry in section.entries" :key="`${section.id}-${entry.key}`">
                      <div v-if="entry.code">
                        <span class="text-body-medium text-medium-emphasis">{{ entry.key }}</span>
                        <code class="d-block summary-code">{{ entry.value }}</code>
                      </div>
                      <div
                        v-else
                        class="d-flex flex-column flex-sm-row flex-wrap align-start align-sm-center justify-space-between ga-1 ga-sm-2"
                      >
                        <span class="text-body-medium text-medium-emphasis">{{ entry.key }}</span>
                        <v-chip
                          class="text-wrap h-auto py-1"
                          size="small"
                          density="comfortable"
                          :color="entry.color || 'primary'"
                          variant="tonal"
                        >
                          <span class="text-normalText">{{ entry.value }}</span>
                        </v-chip>
                      </div>
                    </template>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import { publishedPort } from '@/utils/composePorts';
import { mcpClientCommands, type McpSignIn, readMcpSettings } from '@/utils/mcp';

const t = useTranslations();

interface TreeItem {
  id: string;
  title: string;
  type?: string;
  children?: TreeItem[];
}

interface DockerService {
  image?: string;
  container_name?: string;
  ports?: string[];
  environment?: string[] | Record<string, string>;
  volumes?: string[];
  depends_on?: Record<string, { condition: string }> | string[];
  restart?: string;
}

interface SummaryEntry {
  key: string;
  value: string;
  color?: string;
  code?: boolean;
}

interface SummarySection {
  id: string;
  title: string;
  icon: string;
  entries: SummaryEntry[];
}

interface SummaryPayload {
  icon: string;
  description: string;
  sections: SummarySection[];
}

defineOptions({
  name: 'OutputView',
});

const props = withDefaults(
  defineProps<{
    compact?: boolean;
    fallbackActivator?: string;
  }>(),
  {
    compact: false,
    fallbackActivator: undefined,
  }
);

const appStore = useAppStore();

const items = ref<TreeItem[]>([]);
const openItems = ref<string[]>([]);
const outputDialog = ref(false);
const dialogActivator = ref<HTMLElement>();
const active = ref<string[] | undefined>(undefined);
const selectedItem = ref<TreeItem | undefined>(undefined);
const topLevelParent = ref<TreeItem | undefined>(undefined);

const basyxConfig = computed(() => appStore.getBasyxConfig);

const treeTitles = computed<Record<string, string>>(() => ({
  'Runtime & Endpoints': t('output.endpoints'),
  'History & Audit': t('output.history'),
  'Logging & OpenTelemetry': t('output.logging'),
  Integrations: t('output.integrations'),
  Security: t('output.protection'),
  'MCP Endpoint': t('runtime.mcp'),
  'Database Settings': t('output.settings'),
  'Connection Settings': t('output.connection'),
  'Runtime & Access': t('output.access'),
  'Behavior Settings': t('output.behavior'),
  'Corporate Design': t('nav.branding'),
  'Backend Connections': t('output.backend'),
  'Infrastructure Config': t('output.infrastructure'),
  'Additional Services': t('nav.services'),
  'Runtime & Storage': t('output.storage'),
  'Runtime & Assets': t('nav.datalink'),
  'Collector Setup': t('output.collector'),
}));
function treeTitle(title: string): string {
  return Object.hasOwn(treeTitles.value, title) ? treeTitles.value[title]! : title;
}

const dialogTitle = computed(
  () => selectedItem.value?.title || topLevelParent.value?.title || t('output.title')
);
const dialogSubtitle = computed(() => topLevelParent.value?.title || '');

const selectedRawConfig = computed(() => {
  const nodeId = selectedItem.value?.id;
  if (!nodeId) {
    return undefined;
  }
  switch (nodeId) {
    case 'cfg-aas-environment':
      return appStore.getDockerComposeConfigService('aas-environment');
    case 'cfg-postgres':
      return appStore.getDockerComposeConfigService('db');
    case 'cfg-basyx-configuration':
      return appStore.getDockerComposeConfigService('basyx_configuration');
    case 'cfg-aas-ui':
      return appStore.getDockerComposeConfigService('aas-ui');
    case 'cfg-influxdb':
      return appStore.getDockerComposeConfigService('influxdb');
    case 'cfg-telegraf':
      return appStore.getDockerComposeConfigService('telegraf');
    case 'cfg-datalink':
      return appStore.getDockerComposeConfigService('datalink');
    case 'cfg-basyx-infra':
      return appStore.getBasyxInfraConfigAsString;
    default:
      if (nodeId.startsWith('cfg-third-party-')) {
        return appStore.getDockerComposeConfigService(nodeId.slice('cfg-third-party-'.length));
      }
      return undefined;
  }
});

const summaryPayload = computed(() => {
  const nodeId = selectedItem.value?.id;
  const parentId = topLevelParent.value?.id;
  if (!nodeId || !parentId) {
    return undefined;
  }

  switch (parentId) {
    case 'comp-aas-environment':
      return buildAasEnvironmentSummary(nodeId);
    case 'comp-postgres':
      return buildPostgresSummary();
    case 'comp-basyx-configuration':
      return buildBasyxConfigurationSummary();
    case 'comp-aas-ui':
      return buildUiSummary(nodeId);
    case 'comp-influxdb':
      return buildInfluxdbSummary();
    case 'comp-telegraf':
      return buildTelegrafSummary();
    case 'comp-datalink':
      return buildDataLinkSummary();
    default:
      return undefined;
  }
});

// The tree may have resized while Vuetify kept focus inside the summary.
function revealDialogActivator(): void {
  if (dialogActivator.value === document.activeElement) {
    dialogActivator.value?.scrollIntoView({ block: 'nearest' });
  }
}

function openOutputDialog(id: string): void {
  const result = findItem(items.value, id);
  if (result) {
    const trigger = document.activeElement;
    dialogActivator.value =
      trigger instanceof HTMLElement && trigger.matches('[role="treeitem"]') ? trigger : undefined;
    selectedItem.value = result.item;
    topLevelParent.value = result.parent || result.item;
    outputDialog.value = true;
  }
}

function findItem(
  searchItems: TreeItem[],
  id: string,
  parent: TreeItem | null = null
): { item: TreeItem; parent: TreeItem | null } | null {
  for (const item of searchItems) {
    if (item.id === id) {
      return { item, parent };
    }
    if (item.children && item.children.length) {
      const found = findItem(item.children, id, parent || item);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function getTreeIcon(item: TreeItem): string {
  switch (item.id) {
    case 'comp-aas-environment':
      return 'mdi-server-outline';
    case 'comp-postgres':
      return 'mdi-database';
    case 'comp-basyx-configuration':
      return 'mdi-tune-variant';
    case 'comp-aas-ui':
      return 'mdi-monitor-dashboard';
    case 'comp-influxdb':
      return 'mdi-chart-line';
    case 'comp-telegraf':
      return 'mdi-radar';
    case 'comp-datalink':
      return 'mdi-transit-connection-variant';
    case 'ovw-aas-environment-summary':
      return 'mdi-server-network-outline';
    case 'ovw-aas-environment-integrations':
      return 'mdi-link-variant';
    case 'ovw-aas-environment-history':
      return 'mdi-history';
    case 'ovw-aas-environment-observability':
      return 'mdi-chart-timeline-variant-shimmer';
    case 'ovw-aas-environment-security':
      return 'mdi-shield-lock-outline';
    case 'ovw-aas-environment-mcp':
      return 'mdi-robot-outline';
    case 'ovw-postgres-summary':
      return 'mdi-database-cog-outline';
    case 'ovw-basyx-configuration-summary':
      return 'mdi-database-sync-outline';
    case 'ovw-aas-ui-summary':
      return 'mdi-monitor-eye';
    case 'ovw-aas-ui-behavior':
      return 'mdi-cog-outline';
    case 'ovw-aas-ui-branding':
      return 'mdi-palette-outline';
    case 'ovw-aas-ui-infra':
      return 'mdi-lan-connect';
    case 'ovw-influxdb-summary':
      return 'mdi-chart-timeline-variant';
    case 'ovw-telegraf-summary':
      return 'mdi-access-point-network';
    case 'ovw-datalink-summary':
      return 'mdi-lan-connect';
    case 'cfg-aas-environment':
    case 'cfg-postgres':
    case 'cfg-basyx-configuration':
    case 'cfg-aas-ui':
    case 'cfg-influxdb':
    case 'cfg-telegraf':
    case 'cfg-datalink':
      return 'mdi-docker';
    case 'cfg-basyx-infra':
      return 'mdi-file-tree-outline';
    default:
      if (item.type === 'overview') {
        return 'mdi-view-dashboard-outline';
      }
      if (item.type === 'config') {
        return 'mdi-file-cog-outline';
      }
      if (item.type === 'db') {
        return 'mdi-database';
      }
      if (item.type === 'integration') {
        return 'mdi-link-variant';
      }
      if (item.type === 'design') {
        return 'mdi-palette';
      }
      return 'mdi-cube-outline';
  }
}

function boolChip(value: string | undefined): SummaryEntry {
  const enabled = value === 'true';
  return {
    key: '',
    value: enabled ? t('output.enabled') : t('output.disabled'),
    color: enabled ? 'success' : 'error',
  };
}

function readComposeServices(): Record<string, DockerService> {
  const compose = appStore.getDockerComposeConfig?.value;
  if (!compose || typeof compose !== 'object' || !('services' in compose)) {
    return {};
  }
  return (compose.services || {}) as Record<string, DockerService>;
}

function readServiceEnvironment(service?: DockerService): Record<string, string> {
  if (!service?.environment) {
    return {};
  }
  if (Array.isArray(service.environment)) {
    return service.environment.reduce(
      (acc, entry) => {
        const [key, ...rest] = entry.split('=');
        if (!key) {
          return acc;
        }
        acc[key] = rest.join('=');
        return acc;
      },
      {} as Record<string, string>
    );
  }
  return service.environment;
}

function readExternalPort(service?: DockerService): string {
  const mapping = service?.ports?.[0];
  if (!mapping) {
    return t('output.notExposed');
  }
  const parts = mapping.split(':');
  return parts[0] || mapping;
}

function readInfraComponents(): Record<string, Record<string, unknown>> {
  const infra = appStore.getBasyxInfraConfig?.value;
  if (!infra || typeof infra !== 'object' || !('infrastructures' in infra)) {
    return {};
  }
  const infrastructures = infra.infrastructures as Record<string, unknown>;
  const defaultKey = infrastructures.default as string;
  const defaultInfra = infrastructures[defaultKey] as {
    components?: Record<string, Record<string, unknown>>;
  };
  return defaultInfra?.components || {};
}

function buildAasEnvironmentSummary(nodeId: string): SummaryPayload {
  const services = readComposeServices();
  const service = services['aas-environment'];
  const env = readServiceEnvironment(service);

  const runtimeSection: SummarySection = {
    id: 'aas-env-runtime',
    title: t('output.runtime'),
    icon: 'mdi-server-outline',
    entries: [
      { key: t('output.container'), value: service?.container_name || t('output.unavailable') },
      { key: t('output.image'), value: service?.image || t('output.unavailable') },
      { key: t('output.port'), value: readExternalPort(service) },
      { key: t('output.url'), value: env.GENERAL_EXTERNALURL || t('output.unavailable') },
      {
        key: t('output.preconfig'),
        value: env.GENERAL_AAS_PRECONFIG_PATHS || t('output.unavailable'),
      },
    ],
  };

  const integrationSection: SummarySection = {
    id: 'aas-env-integrations',
    title: t('output.integrations'),
    icon: 'mdi-link-variant',
    entries: [
      {
        key: t('output.registry'),
        value: boolChip(env.GENERAL_AASREGISTRYINTEGRATION).value,
        color: boolChip(env.GENERAL_AASREGISTRYINTEGRATION).color,
      },
      {
        key: t('output.submodel'),
        value: boolChip(env.GENERAL_SUBMODELREGISTRYINTEGRATION).value,
        color: boolChip(env.GENERAL_SUBMODELREGISTRYINTEGRATION).color,
      },
      {
        key: t('application.discovery'),
        value: boolChip(env.GENERAL_DISCOVERYINTEGRATION).value,
        color: boolChip(env.GENERAL_DISCOVERYINTEGRATION).color,
      },
    ],
  };

  const securitySection: SummarySection = {
    id: 'aas-env-security',
    title: t('output.security'),
    icon: 'mdi-shield-lock-outline',
    entries: [
      {
        key: 'ABAC',
        value: boolChip(env.ABAC_ENABLED).value,
        color: boolChip(env.ABAC_ENABLED).color,
      },
      {
        key: 'ReBAC',
        value: boolChip(env.REBAC_ENABLED).value,
        color: boolChip(env.REBAC_ENABLED).color,
      },
      { key: t('output.origins'), value: env.CORS_ALLOWEDORIGINS || '*' },
      { key: t('output.methods'), value: env.CORS_ALLOWEDMETHODS || t('output.unavailable') },
    ],
  };

  const historySection: SummarySection = {
    id: 'aas-env-history',
    title: t('output.history'),
    icon: 'mdi-history',
    entries: [
      { key: t('output.mode'), value: env.BASYX_HISTORY_MODE || 'off' },
      { key: t('output.snapshots'), value: env.BASYX_HISTORY_FULL_SNAPSHOT_INTERVAL || '1' },
      { key: t('output.immutable'), value: env.BASYX_HISTORY_IMMUTABILITY || 'none' },
      { key: t('output.identity'), value: env.BASYX_AUDIT_IDENTITY_MODE || 'none' },
      {
        key: t('output.evidence'),
        value: boolChip(env.BASYX_HISTORY_EVIDENCE_ENABLED).value,
        color: boolChip(env.BASYX_HISTORY_EVIDENCE_ENABLED).color,
      },
    ],
  };

  const observabilitySection: SummarySection = {
    id: 'aas-env-observability',
    title: t('output.logging'),
    icon: 'mdi-chart-timeline-variant-shimmer',
    entries: [
      { key: t('output.format'), value: env.LOGGING_FORMAT || 'text' },
      { key: t('output.level'), value: env.LOGGING_LEVEL || 'info' },
      { key: t('output.trace'), value: env.OTEL_TRACES_EXPORTER || 'none' },
      { key: t('output.metrics'), value: env.OTEL_METRICS_EXPORTER || 'none' },
      { key: t('output.otlp'), value: env.OTEL_EXPORTER_OTLP_ENDPOINT || t('output.unavailable') },
    ],
  };

  const mcpSection = buildMcpSection(env, services);

  const sections =
    nodeId === 'ovw-aas-environment-mcp'
      ? [mcpSection]
      : nodeId === 'ovw-aas-environment-integrations'
        ? [integrationSection]
        : nodeId === 'ovw-aas-environment-security'
          ? [securitySection]
          : nodeId === 'ovw-aas-environment-history'
            ? [historySection]
            : nodeId === 'ovw-aas-environment-observability'
              ? [observabilitySection]
              : nodeId === 'ovw-aas-environment-summary'
                ? [runtimeSection]
                : [
                    runtimeSection,
                    integrationSection,
                    securitySection,
                    historySection,
                    observabilitySection,
                    mcpSection,
                  ];

  return {
    icon: 'mdi-server-outline',
    description: t('output.aas'),
    sections,
  };
}

const signInLabels = computed<Record<McpSignIn, string>>(() => ({
  none: t('output.none'),
  'local-keycloak': t('output.local'),
  external: t('output.provider'),
}));

function buildMcpSection(
  env: Record<string, string>,
  services: Record<string, DockerService>
): SummarySection {
  const settings = readMcpSettings(env, services);
  const entries: SummaryEntry[] = [
    {
      key: t('output.mcp'),
      value: boolChip(env.MCP_ENABLED).value,
      color: boolChip(env.MCP_ENABLED).color,
    },
  ];
  if (settings.enabled) {
    entries.push(
      {
        key: t('output.tools'),
        value: boolChip(env.MCP_WRITESENABLED).value,
        color: settings.writesEnabled ? 'warning' : 'success',
      },
      { key: t('output.login'), value: signInLabels.value[settings.signIn] },
      { key: t('output.mcpUrl'), value: settings.url, code: true },
      ...mcpClientCommands(settings.url).map(({ client, command }) => ({
        key: client,
        value: command,
        code: true,
      }))
    );
  }
  return { id: 'aas-env-mcp', title: t('runtime.mcp'), icon: 'mdi-robot-outline', entries };
}

function buildPostgresSummary(): SummaryPayload {
  const services = readComposeServices();
  const service = services.db;
  const env = readServiceEnvironment(service);

  return {
    icon: 'mdi-database',
    description: t('output.postgres'),
    sections: [
      {
        id: 'postgres-runtime',
        title: t('output.settings'),
        icon: 'mdi-database-cog-outline',
        entries: [
          { key: t('output.container'), value: service?.container_name || t('output.unavailable') },
          { key: t('output.image'), value: service?.image || t('output.unavailable') },
          { key: t('output.database'), value: env.POSTGRES_DB || 'basyxTestDB' },
          { key: t('output.user'), value: env.POSTGRES_USER || 'admin' },
          { key: t('output.port'), value: readExternalPort(service) },
        ],
      },
    ],
  };
}

function buildBasyxConfigurationSummary(): SummaryPayload {
  const services = readComposeServices();
  const service = services.basyx_configuration;
  const env = readServiceEnvironment(service);

  return {
    icon: 'mdi-tune-variant',
    description: t('output.service'),
    sections: [
      {
        id: 'basyx-config-service',
        title: t('output.connection'),
        icon: 'mdi-database-sync-outline',
        entries: [
          { key: t('output.container'), value: service?.container_name || t('output.unavailable') },
          { key: t('output.image'), value: service?.image || t('output.unavailable') },
          { key: t('output.postgresHost'), value: env.POSTGRES_HOST || 'db' },
          { key: t('output.postgresPort'), value: env.POSTGRES_PORT || '5432' },
          { key: t('output.database'), value: env.POSTGRES_DBNAME || 'basyxTestDB' },
        ],
      },
    ],
  };
}

function buildUiSummary(nodeId: string): SummaryPayload {
  const services = readComposeServices();
  const service = services['aas-ui'];
  const env = readServiceEnvironment(service);
  const infraComponents = readInfraComponents();

  const summarySection: SummarySection = {
    id: 'aas-ui-runtime',
    title: t('output.access'),
    icon: 'mdi-monitor-dashboard',
    entries: [
      { key: t('output.container'), value: service?.container_name || t('output.unavailable') },
      { key: t('output.image'), value: service?.image || t('output.unavailable') },
      { key: t('output.port'), value: readExternalPort(service) },
      { key: 'BASE_PATH', value: env.BASE_PATH || '/' },
      {
        key: 'ENDPOINT_CONFIG_AVAILABLE',
        value: boolChip(env.ENDPOINT_CONFIG_AVAILABLE).value,
        color: boolChip(env.ENDPOINT_CONFIG_AVAILABLE).color,
      },
    ],
  };

  const behaviorSection: SummarySection = {
    id: 'aas-ui-behavior',
    title: t('output.behavior'),
    icon: 'mdi-cog-outline',
    entries: [
      {
        key: 'ALLOW_EDITING',
        value: boolChip(env.ALLOW_EDITING).value,
        color: boolChip(env.ALLOW_EDITING).color,
      },
      {
        key: 'ALLOW_UPLOADING',
        value: boolChip(env.ALLOW_UPLOADING).value,
        color: boolChip(env.ALLOW_UPLOADING).color,
      },
      {
        key: 'ALLOW_LOGOUT',
        value: boolChip(env.ALLOW_LOGOUT).value,
        color: boolChip(env.ALLOW_LOGOUT).color,
      },
      {
        key: 'SM_VIEWER_EDITOR',
        value: boolChip(env.SM_VIEWER_EDITOR).value,
        color: boolChip(env.SM_VIEWER_EDITOR).color,
      },
      { key: 'START_PAGE_ROUTE_NAME', value: env.START_PAGE_ROUTE_NAME || 'AASViewer' },
    ],
  };

  const brandingSection: SummarySection = {
    id: 'aas-ui-branding',
    title: t('nav.branding'),
    icon: 'mdi-palette-outline',
    entries: [
      { key: 'PRIMARY_LIGHT_COLOR', value: env.PRIMARY_LIGHT_COLOR || t('output.defaultValue') },
      { key: 'PRIMARY_DARK_COLOR', value: env.PRIMARY_DARK_COLOR || t('output.defaultValue') },
      { key: 'LOGO_LIGHT_PATH', value: env.LOGO_LIGHT_PATH || t('output.defaultValue') },
      { key: 'LOGO_DARK_PATH', value: env.LOGO_DARK_PATH || t('output.defaultValue') },
      {
        key: t('output.logo'),
        value: service?.volumes?.includes('./logo:/usr/src/app/dist/Logo')
          ? t('output.mounted')
          : t('output.unmounted'),
        color: service?.volumes?.includes('./logo:/usr/src/app/dist/Logo') ? 'success' : 'default',
      },
    ],
  };

  const infraSection: SummarySection = {
    id: 'aas-ui-infra',
    title: t('output.infra'),
    icon: 'mdi-lan-connect',
    entries: [
      {
        key: 'AAS Discovery',
        value: String(infraComponents.aasDiscovery?.['baseUrl'] || t('output.unavailable')),
      },
      {
        key: 'AAS Registry',
        value: String(infraComponents.aasRegistry?.['baseUrl'] || t('output.unavailable')),
      },
      {
        key: 'Submodel Registry',
        value: String(infraComponents.submodelRegistry?.['baseUrl'] || t('output.unavailable')),
      },
      {
        key: 'AAS Repository',
        value: String(infraComponents.aasRepository?.['baseUrl'] || t('output.unavailable')),
      },
      {
        key: 'Submodel Repository',
        value: String(infraComponents.submodelRepository?.['baseUrl'] || t('output.unavailable')),
      },
      {
        key: t('application.registry'),
        value: String(
          infraComponents.aasRepository?.['hasRegistryIntegration'] ?? t('output.unavailable')
        ),
      },
      {
        key: t('application.discovery'),
        value: String(
          infraComponents.aasRegistry?.['hasDiscoveryIntegration'] ?? t('output.unavailable')
        ),
      },
    ],
  };

  const sections =
    nodeId === 'ovw-aas-ui-behavior'
      ? [behaviorSection]
      : nodeId === 'ovw-aas-ui-branding'
        ? [brandingSection]
        : nodeId === 'ovw-aas-ui-infra'
          ? [infraSection]
          : nodeId === 'ovw-aas-ui-summary'
            ? [summarySection]
            : [summarySection, behaviorSection, brandingSection, infraSection];

  return {
    icon: 'mdi-monitor-dashboard',
    description: t('output.ui'),
    sections,
  };
}

function buildInfluxdbSummary(): SummaryPayload {
  const services = readComposeServices();
  const service = services.influxdb;
  const env = readServiceEnvironment(service);

  return {
    icon: 'mdi-chart-line',
    description: t('output.influx'),
    sections: [
      {
        id: 'influxdb-summary',
        title: t('output.storage'),
        icon: 'mdi-database-outline',
        entries: [
          { key: t('output.container'), value: service?.container_name || t('output.unavailable') },
          { key: t('output.image'), value: service?.image || t('output.unavailable') },
          { key: t('output.port'), value: readExternalPort(service) },
          { key: t('output.org'), value: env.DOCKER_INFLUXDB_INIT_ORG || t('output.unavailable') },
          {
            key: t('output.bucket'),
            value: env.DOCKER_INFLUXDB_INIT_BUCKET || t('output.unavailable'),
          },
        ],
      },
    ],
  };
}

function buildDataLinkSummary(): SummaryPayload {
  const services = readComposeServices();
  const service = services.datalink;
  const feed = readServiceEnvironment(services['aas-environment']).BASYX_EVENTING_FEED_ENABLED;
  return {
    icon: 'mdi-transit-connection-variant',
    description: t('output.datalink'),
    sections: [
      {
        id: 'datalink-summary',
        title: t('nav.datalink'),
        icon: 'mdi-lan-connect',
        entries: [
          { key: t('output.image'), value: service?.image || t('output.unavailable') },
          {
            key: t('output.port'),
            value: String(publishedPort(service?.ports?.[0]) ?? t('output.notExposed')),
          },
          {
            key: t('nav.eventing'),
            value: feed === 'true' ? t('datalink.eventFeed') : t('datalink.rescan'),
          },
          {
            key: t('datalink.allowlist'),
            value: appStore.getDataLinkAllowlist.join(', ') || t('datalink.denyAll'),
          },
        ],
      },
    ],
  };
}

function buildTelegrafSummary(): SummaryPayload {
  const services = readComposeServices();
  const service = services.telegraf;

  return {
    icon: 'mdi-pulse',
    description: t('output.telegraf'),
    sections: [
      {
        id: 'telegraf-summary',
        title: t('output.collector'),
        icon: 'mdi-radar',
        entries: [
          { key: t('output.container'), value: service?.container_name || t('output.unavailable') },
          { key: t('output.image'), value: service?.image || t('output.unavailable') },
          {
            key: t('output.mount'),
            value: service?.volumes?.includes(
              './telegraf/telegraf.conf:/etc/telegraf/telegraf.conf:ro'
            )
              ? t('output.configured')
              : t('output.missing'),
            color: service?.volumes?.includes(
              './telegraf/telegraf.conf:/etc/telegraf/telegraf.conf:ro'
            )
              ? 'success'
              : 'warning',
          },
          {
            key: t('output.depends'),
            value: Array.isArray(service?.depends_on)
              ? service.depends_on.join(', ')
              : t('output.unavailable'),
          },
        ],
      },
    ],
  };
}

watch(
  () => basyxConfig.value,
  newConfig => {
    items.value = newConfig;
    openItems.value = newConfig.map((item: TreeItem) => item.id);
  },
  { immediate: true }
);

watch(
  () => active.value,
  newActive => {
    if (newActive && newActive.length > 0 && newActive[0]) {
      openOutputDialog(newActive[0]);
    }
  },
  { immediate: true }
);
</script>

<style scoped>
:deep(.v-treeview-item .v-list-item-action > .v-btn--icon) {
  min-width: 44px;
  min-height: 44px;
}

.v-card-title,
.v-card-text {
  overflow-wrap: anywhere;
}

.summary-code {
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
