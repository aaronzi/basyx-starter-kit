<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-4 text-header">{{ t('nav.access') }}</h1>
    <p class="text-normalText mb-4 text-subtitle-1">{{ t('access.description') }}</p>
    <v-switch
      v-model="enabled"
      color="primary"
      :label="t('access.enable')"
      @update:model-value="onEnabledChanged"
    />
    <template v-if="enabled">
      <v-alert type="warning" variant="tonal" class="mb-4"> {{ t('access.warning') }} </v-alert>

      <h2 class="text-header mb-3">{{ t('access.policy') }}</h2>
      <p class="text-normalText mb-3">{{ t('access.edit') }}</p>
      <v-file-input
        :label="t('access.upload')"
        accept="application/json,.json"
        variant="solo-filled"
        @update:model-value="loadPolicyFile"
      />
      <label class="d-block mb-2 text-body-2">{{ t('access.json') }}</label>
      <SchemaJsonEditor
        v-model="policyJson"
        :label="t('access.json')"
        model-namespace="access-policy"
        :schema="policyEditorSchema"
        :error="Boolean(policyError)"
        height="320px"
      />
      <p v-if="policyError" class="text-error text-body-2 mt-2">{{ policyError }}</p>
      <p class="text-medium-emphasis text-caption mt-2">{{ t('access.location') }}</p>

      <h2 class="text-header mt-4 mb-3">{{ t('access.provider') }}</h2>
      <v-switch
        v-model="includeKeycloak"
        color="primary"
        density="compact"
        :label="t('access.local')"
        :hint="t('access.localHint')"
        persistent-hint
        class="mb-4"
        @update:model-value="onKeycloakSelected"
      />
      <v-alert v-if="includeKeycloak" type="info" variant="tonal" class="mb-4">
        {{ t('access.keycloak') }}
      </v-alert>
      <v-alert v-if="mcpEnabled" type="info" variant="tonal" class="mb-4">
        <template v-if="includeKeycloak">
          {{ t('access.https') }} {{ localIssuer }} {{ t('access.certificate') }}
        </template>
        <template v-else> {{ t('access.external') }} </template>
      </v-alert>
      <h2 class="text-header mb-3">{{ t('access.sharing') }}</h2>
      <p class="text-normalText mb-3">{{ t('access.rebac') }}</p>
      <v-switch
        v-model="rebacEnabled"
        color="primary"
        density="compact"
        :label="t('access.enableSharing')"
        @update:model-value="onReBACEnabledChanged"
      />
      <template v-if="rebacEnabled">
        <v-alert type="info" variant="tonal" class="mb-4"> {{ t('access.shared') }} </v-alert>
        <v-row density="compact" class="mb-4">
          <v-col cols="12">
            <v-text-field
              v-model="rebacAdministrators"
              :label="t('access.admins')"
              variant="solo-filled"
              :hint="t('access.adminHint')"
              persistent-hint
              :error-messages="rebacAdministratorsError"
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="rebacSubjectClaim"
              :label="t('access.subject')"
              variant="solo-filled"
              :hint="t('access.subjectHint')"
              persistent-hint
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="rebacGroupClaim"
              :label="t('access.group')"
              variant="solo-filled"
              :hint="t('access.groupHint')"
              persistent-hint
            />
          </v-col>
        </v-row>
      </template>

      <v-expansion-panels class="setup-config-panels mb-4">
        <v-expansion-panel :title="t('access.advanced')">
          <v-expansion-panel-text>
            <v-row density="compact">
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="issuer"
                  :label="t('access.issuer')"
                  :disabled="includeKeycloak"
                  variant="solo-filled"
                  :hint="t('access.issuerHint')"
                  persistent-hint
                  @update:model-value="updateDefaultTrustList"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="clientId"
                  :label="t('access.client')"
                  variant="solo-filled"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-select
                  v-model="importMode"
                  :items="['if_missing', 'always', 'never']"
                  :label="t('access.import')"
                  variant="solo-filled"
                  :hint="t('access.importHint')"
                  persistent-hint
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-switch v-model="managementApi" color="primary" :label="t('access.api')" />
              </v-col>
            </v-row>
            <label class="d-block mt-4 mb-2 text-body-2">{{ t('access.trust') }}</label>
            <SchemaJsonEditor
              v-model="trustListJson"
              :label="t('access.trust')"
              model-namespace="oidc-trust-list"
              :schema="trustListEditorSchema"
              :error="Boolean(trustListError)"
              height="180px"
            />
            <p v-if="trustListError" class="text-error text-body-2 mt-2">
              {{ trustListError }}
            </p>
            <p class="text-medium-emphasis text-caption mt-2">{{ t('access.trustHint') }}</p>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </template>

    <v-btn class="mb-2" block variant="tonal" :disabled="hasErrors" @click="applySettings">{{
      t('access.apply')
    }}</v-btn>
    <v-alert v-if="applied" type="success" variant="tonal" class="mb-4">{{
      t('access.applied')
    }}</v-alert>
    <v-card-actions class="wizard-actions px-0 mb-4">
      <v-btn
        variant="tonal"
        prepend-icon="mdi-arrow-left"
        to="/get-started/deployment/observability"
        >{{ t('common.back') }}</v-btn
      >
      <v-spacer />
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-flag-checkered"
        :disabled="hasErrors"
        @click="finalizeSettings"
        >{{ t('common.finish') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import {
  ACCESS_POLICY_MODEL_PATTERN,
  ACCESS_POLICY_SCHEMA_URI,
  accessPolicySchema,
  TRUST_LIST_MODEL_PATTERN,
  TRUST_LIST_SCHEMA_URI,
  trustListSchema,
} from '@/utils/accessSchemas';
import { envBoolean, readServiceEnvironment } from '@/utils/dockerEnvironment';
import {
  type ComposeService,
  getComposeServices,
  updateOptionalServices,
} from '@/utils/optionalServices';
import {
  defaultLocalKeycloakEndpoint,
  defaultReBACAdministrators,
  defaultTrustList,
  isLocalKeycloakAudience,
  LOCAL_KEYCLOAK_DISCOVERY_URL,
  localKeycloakEndpoint,
  localKeycloakEndpointOfIssuer,
  localKeycloakIssuer,
  localKeycloakService,
  parseReBACAdministrators,
  validatePolicy,
  validateReBACAdministrators,
  validateTrustList,
  withLocalKeycloakTrustList,
} from '@/utils/securitySetup';

const t = useTranslations();

defineOptions({ name: 'ABAC' });
useSeoMeta({
  title: () => t('nav.access') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.access') + ' | Eclipse BaSyx™',
});

const appStore = useAppStore();
const policyEditorSchema = {
  uri: ACCESS_POLICY_SCHEMA_URI,
  fileMatch: [ACCESS_POLICY_MODEL_PATTERN],
  schema: accessPolicySchema,
};
const trustListEditorSchema = {
  uri: TRUST_LIST_SCHEMA_URI,
  fileMatch: [TRUST_LIST_MODEL_PATTERN],
  schema: trustListSchema,
};
const compose = computed(() => appStore.getDockerComposeConfig?.value);
const mcpEnabled = computed(() => envBoolean(readServiceEnvironment(compose.value).MCP_ENABLED));
const localEndpoint = computed(() => {
  const services = (compose.value as { services?: Record<string, ComposeService> } | undefined)
    ?.services;
  const current = localKeycloakEndpoint(services?.keycloak);
  return current?.tls === mcpEnabled.value
    ? current
    : defaultLocalKeycloakEndpoint(mcpEnabled.value);
});
const localIssuer = computed(() => localKeycloakIssuer(localEndpoint.value));
const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('nav.access'), to: '/get-started/deployment/access-control' },
]);
const enabled = ref(false);
const includeKeycloak = ref(true);
const policyJson = ref(appStore.accessPolicyJson);
const trustListJson = ref(appStore.trustListJson);
const issuer = ref(localIssuer.value);
const clientId = ref('basyx-ui');
const importMode = ref('if_missing');
const managementApi = ref(false);
const rebacEnabled = ref(false);
const rebacAdministrators = ref('');
const rebacSubjectClaim = ref('sub');
const rebacGroupClaim = ref('groups');
const appliedSignature = ref('');
const settingsSignature = computed(() =>
  JSON.stringify({
    enabled: enabled.value,
    includeKeycloak: includeKeycloak.value,
    policyJson: policyJson.value,
    trustListJson: trustListJson.value,
    issuer: issuer.value,
    clientId: clientId.value,
    importMode: importMode.value,
    managementApi: managementApi.value,
    rebacEnabled: rebacEnabled.value,
    rebacAdministrators: rebacAdministrators.value,
    rebacSubjectClaim: rebacSubjectClaim.value,
    rebacGroupClaim: rebacGroupClaim.value,
  })
);
const applied = computed(
  () => Boolean(appliedSignature.value) && appliedSignature.value === settingsSignature.value
);
const policyError = computed(() => (enabled.value ? validatePolicy(policyJson.value) : undefined));
const trustListError = computed(() =>
  enabled.value ? validateTrustList(trustListJson.value) : undefined
);
const rebacActive = computed(() => enabled.value && rebacEnabled.value);
const rebacAdministratorsError = computed(() =>
  rebacActive.value ? validateReBACAdministrators(rebacAdministrators.value) : undefined
);
const hasErrors = computed(() =>
  Boolean(policyError.value || trustListError.value || rebacAdministratorsError.value)
);

function onEnabledChanged(value: boolean | null): void {
  if (value) includeKeycloak.value = true;
}

function onKeycloakSelected(value: boolean | null): void {
  if (value) {
    issuer.value = localIssuer.value;
    trustListJson.value = defaultTrustList(issuer.value);
  }
}

function onReBACEnabledChanged(value: boolean | null): void {
  if (value && !rebacAdministrators.value.trim()) {
    rebacAdministrators.value = defaultReBACAdministrators(issuer.value);
  }
}

function reBACEnvironment(): Record<string, string> {
  return {
    REBAC_ENABLED: 'true',
    REBAC_SUBJECT_CLAIM: rebacSubjectClaim.value.trim() || 'sub',
    REBAC_GROUP_CLAIM: rebacGroupClaim.value.trim() || 'groups',
    REBAC_ADMINISTRATORS: parseReBACAdministrators(rebacAdministrators.value).join(','),
  };
}

function syncFromCompose(): void {
  const env = readServiceEnvironment(compose.value);
  enabled.value = envBoolean(env.ABAC_ENABLED);
  includeKeycloak.value = Boolean(getComposeServices()?.keycloak);
  importMode.value = env.ABAC_POLICY_FILE_IMPORT || 'if_missing';
  managementApi.value = envBoolean(env.ABAC_MANAGEMENT_API_ENABLED);
  rebacEnabled.value = envBoolean(env.REBAC_ENABLED);
  rebacAdministrators.value = parseReBACAdministrators(env.REBAC_ADMINISTRATORS || '').join(', ');
  rebacSubjectClaim.value = env.REBAC_SUBJECT_CLAIM || 'sub';
  rebacGroupClaim.value = env.REBAC_GROUP_CLAIM || 'groups';
  const config = appStore.getBasyxInfraConfig?.value as
    { infrastructures?: Record<string, unknown> } | undefined;
  const infrastructures = config?.infrastructures;
  const infra = infrastructures?.[String(infrastructures.default)] as
    { security?: { config?: { issuer?: string; clientId?: string } } } | undefined;
  issuer.value = infra?.security?.config?.issuer || localIssuer.value;
  clientId.value = infra?.security?.config?.clientId || 'basyx-ui';
  if (appStore.trustListJson === defaultTrustList()) {
    trustListJson.value = defaultTrustList(issuer.value);
  }
}

function updateDefaultTrustList(newIssuer: string): void {
  try {
    const entries = JSON.parse(trustListJson.value) as {
      issuer: string;
      audience: string;
      discoveryUrl?: string;
    }[];
    const entry = entries[0];
    if (entries.length === 1 && entry && isLocalKeycloakAudience(entry.audience)) {
      entry.issuer = newIssuer;
      if (entry.discoveryUrl === LOCAL_KEYCLOAK_DISCOVERY_URL) delete entry.discoveryUrl;
      const updated = JSON.stringify(entries, null, 2);
      // The local Keycloak issues the current audience; an external provider keeps its own.
      const local = localKeycloakEndpointOfIssuer(newIssuer);
      trustListJson.value = local ? withLocalKeycloakTrustList(updated, local) : updated;
    }
  } catch {
    /* Keep user-entered JSON visible for correction. */
  }
}

async function loadPolicyFile(value: File | File[] | null): Promise<void> {
  const file = Array.isArray(value) ? value[0] : value;
  if (file) policyJson.value = await file.text();
}

function applySettings(): void {
  if (hasErrors.value) return;
  const securityEnabled = enabled.value;
  const rebacKeys = [
    'REBAC_ENABLED',
    'REBAC_SUBJECT_CLAIM',
    'REBAC_GROUP_CLAIM',
    'REBAC_ADMINISTRATORS',
  ];
  const local = securityEnabled && includeKeycloak.value;
  appStore.accessPolicyJson = policyJson.value;
  appStore.trustListJson = trustListJson.value;
  appStore.updateServiceEnvironment(
    'aas-environment',
    {
      ABAC_ENABLED: String(securityEnabled),
      ...(securityEnabled
        ? {
            ABAC_MODELPATH: '/security_env/access-rules.json',
            OIDC_TRUSTLISTPATH: '/security_env/trustlist.json',
            ABAC_POLICY_FILE_IMPORT: importMode.value,
            ABAC_MANAGEMENT_API_ENABLED: String(managementApi.value),
          }
        : {}),
      ...(rebacActive.value ? reBACEnvironment() : {}),
    },
    [
      ...(securityEnabled
        ? []
        : [
            'ABAC_MODELPATH',
            'OIDC_TRUSTLISTPATH',
            'ABAC_POLICY_FILE_IMPORT',
            'ABAC_MANAGEMENT_API_ENABLED',
          ]),
      ...(rebacActive.value ? [] : rebacKeys),
    ]
  );

  const databaseEnv = readServiceEnvironment(appStore.getDockerComposeConfig?.value);
  updateOptionalServices(
    local
      ? localKeycloakService(
          {
            host: databaseEnv.POSTGRES_HOST || 'db',
            port: databaseEnv.POSTGRES_PORT || '5432',
            name: databaseEnv.POSTGRES_DBNAME || 'basyxTestDB',
            user: databaseEnv.POSTGRES_USER || 'admin',
            password: databaseEnv.POSTGRES_PASSWORD || 'admin123',
            local: Boolean(getComposeServices()?.db),
          },
          localEndpoint.value.tls,
          localEndpoint.value.port
        )
      : {},
    ['keycloak', 'keycloak-certificate']
  );
  const config = appStore.getDockerComposeConfig;
  if (config?.value && typeof config.value === 'object' && 'services' in config.value) {
    const updated = JSON.parse(JSON.stringify(config)) as typeof config;
    const services = (
      updated.value as { services: Record<string, { volumes?: string[]; extra_hosts?: string[] }> }
    ).services;
    const service = services['aas-environment'];
    if (service) {
      service.volumes = (service.volumes || []).filter(item => !item.startsWith('./security_env:'));
      if (securityEnabled) service.volumes.push('./security_env:/security_env:ro');
    }
    for (const name of ['aas-environment', 'aas-ui']) {
      const item = services[name];
      if (!item) continue;
      item.extra_hosts = (item.extra_hosts || []).filter(
        host => !host.startsWith('keycloak.localhost:')
      );
      if (!item.extra_hosts.length) delete item.extra_hosts;
    }
    appStore.setDockerComposeConfig(updated);
  }

  const infraConfig = appStore.getBasyxInfraConfig;
  if (
    infraConfig?.value &&
    typeof infraConfig.value === 'object' &&
    'infrastructures' in infraConfig.value
  ) {
    const updated = JSON.parse(JSON.stringify(infraConfig)) as typeof infraConfig;
    const infrastructures = (updated.value as { infrastructures: Record<string, unknown> })
      .infrastructures;
    const infra = infrastructures[String(infrastructures.default)] as Record<string, unknown>;
    infra.security = securityEnabled
      ? {
          type: 'oauth2',
          config: {
            flow: 'auth_code',
            issuer: issuer.value.trim(),
            clientId: clientId.value.trim(),
          },
        }
      : { type: 'none' };
    appStore.setBasyxInfraConfig(updated);
  }
  appStore.syncLocalKeycloak();
  appliedSignature.value = settingsSignature.value;
}

function finalizeSettings(): void {
  if (hasErrors.value) return;
  applySettings();
  navigateTo('/get-started/download');
}

watch(issuer, (newIssuer, oldIssuer) => {
  if (rebacAdministrators.value.trim() === defaultReBACAdministrators(oldIssuer)) {
    rebacAdministrators.value = defaultReBACAdministrators(newIssuer);
  }
});
watch(compose, syncFromCompose, { immediate: true });
</script>
