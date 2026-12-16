<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-4 text-header">{{ t('download.title') }}</h1>

    <ContactUs />

    <p class="text-normalText mt-2 mb-4 text-subtitle-1">
      {{ t('download.ready') }} <code class="text-subheader">{{ t('nav.download') }}</code>
      {{ t('download.extract') }}
    </p>
    <p class="text-normalText mt-3 mb-2 text-subtitle-1">{{ t('download.run') }}</p>
    <v-alert color="primary" variant="outlined" class="bg-alertCard my-4 pr-1 py-1">
      <v-row align="center" density="compact">
        <v-col>
          <code class="text-subheader font-weight-medium">docker compose up -d</code>
        </v-col>
        <v-fade-transition>
          <v-col v-if="copyIcon === 'mdi-clipboard-check-outline'" cols="auto" class="pr-0">
            <span class="text-subheader">{{ t('download.copied') }}</span>
          </v-col>
        </v-fade-transition>
        <v-col cols="auto">
          <v-btn
            variant="plain"
            :icon="copyIcon"
            :aria-label="t('download.copy')"
            color="normalText"
            @click="copyToClipboard()"
          />
        </v-col>
      </v-row>
    </v-alert>

    <template v-if="mcpSettings.enabled">
      <p class="text-normalText mt-3 mb-2 text-subtitle-1">
        {{ t('download.connect') }} <code class="text-subheader">{{ mcpSettings.url }}</code>:
      </p>
      <v-alert color="primary" variant="outlined" class="bg-alertCard mb-4">
        <div v-for="item in mcpCommands" :key="item.client" class="mb-1">
          <span class="text-caption text-medium-emphasis">{{ item.client }}</span>
          <code class="d-block text-subheader font-weight-medium">{{ item.command }}</code>
        </div>
        <p v-if="mcpSettings.signIn === 'local-keycloak'" class="text-body-2 mt-3 mb-0">
          {{ t('download.trust') }} <code>/mcp</code> {{ t('download.or') }}
          <code>codex mcp login basyx</code>.
        </p>
      </v-alert>
    </template>

    <v-btn
      class="mb-4"
      variant="tonal"
      block
      append-icon="mdi-download"
      color="success"
      @click="downloadAsZip()"
      >{{ t('download.button') }}</v-btn
    >

    <v-alert v-if="downloadError" class="mb-4" type="error" variant="tonal">
      {{ downloadError() }}
    </v-alert>

    <v-divider class="mb-4" />
    <h2 class="text-header">{{ t('download.share') }}</h2>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('download.shareHint') }}</p>
    <v-text-field
      v-model="shareConfigLink"
      class="mb-3"
      variant="solo-filled"
      readonly
      :label="t('download.url')"
      hide-details
    >
      <template #append-inner>
        <v-btn
          variant="plain"
          :icon="copyConfigLinkIcon"
          :aria-label="t('download.copyLink')"
          color="normalText"
          @click.stop="copyConfigLinkToClipboard()"
        />
      </template>
    </v-text-field>

    <v-card-actions class="wizard-actions px-0 mb-4">
      <v-btn
        variant="tonal"
        prepend-icon="mdi-arrow-left"
        to="/get-started/deployment/access-control"
        >{{ t('common.back') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useTranslations, useWizardBreadcrumbs } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import { addAasSuiteAssets } from '@/utils/aasSuiteAssets';
import { addDataLinkAssets } from '@/utils/dataLinkAssets';
import { readServiceEnvironment } from '@/utils/dockerEnvironment';
import { createMcpReadme, mcpClientCommands, readMcpSettings } from '@/utils/mcp';
import { getComposeServices } from '@/utils/optionalServices';
import { createPgAdminServersJson } from '@/utils/pgAdminServers';
import { generateRsaPrivateKeyPem } from '@/utils/rsaKey';
import { addOptionalSetupAssets } from '@/utils/setupAssets';
import { createSetupReadme } from '@/utils/setupReadme';
import { buildShareConfigUrl } from '@/utils/shareConfig';
import {
  loadThirdPartyServiceCatalog,
  validateThirdPartyServices,
} from '@/utils/thirdPartyServices';

const t = useTranslations();

defineOptions({
  name: 'Download',
});

const appStore = useAppStore();

const breadcrumbs = useWizardBreadcrumbs('nav.downloadBasyx');

const readmeFile = ref('');
const copyIcon = ref('mdi-clipboard-outline');
const shareConfigLink = ref('');
const copyConfigLinkIcon = ref('mdi-link-variant');
const downloadError = ref<() => string>();

const isTimeSeriesDataEnabled = computed(() => appStore.getTimeSeriesData);
const logoLightStore = computed(() => appStore.getLogoLight);
const logoDarkStore = computed(() => appStore.getLogoDark);
const iconStore = computed(() => appStore.getAppIcon);
const telegrafConfigStore = computed(() => appStore.getTelegrafConf);
const aasFilesStore = computed(() => appStore.getAasFiles);
const mcpSettings = computed(() =>
  readMcpSettings(
    readServiceEnvironment(appStore.getDockerComposeConfig?.value),
    getComposeServices() || {}
  )
);
const mcpCommands = computed(() => mcpClientCommands(mcpSettings.value.url));
const route = useRoute();

function updateShareConfigLink(): void {
  if (!import.meta.client) {
    return;
  }
  const pathWithQuery = route.fullPath.split('#')[0] || route.path;
  shareConfigLink.value = buildShareConfigUrl(
    window.location.origin,
    pathWithQuery,
    appStore.createSerializableSnapshot()
  );
}

function createReadme(): void {
  const thirdPartyServices = appStore.getThirdPartyServices;
  const additionalServicesNote = thirdPartyServices.length
    ? `\n## Additional services\n\nThis setup also starts: ${thirdPartyServices
        .map(service => `\`${service.id}\``)
        .join(
          ', '
        )}. Review their configuration in \`docker-compose.yml\` before starting the stack.\n`
    : '';
  readmeFile.value =
    createSetupReadme({
      externalBaseUrl: appStore.getExternalBaseUrl,
      aasEnvironmentExternalPort: appStore.getContainerPort('aas-environment'),
      aasEnvironmentContextPath: appStore.getContextPath('aas-environment'),
      aasUiExternalPort: appStore.getContainerPort('aas-ui'),
      aasUiBasePath: appStore.getContextPath('aas-ui'),
    }) +
    createMcpReadme(mcpSettings.value) +
    additionalServicesNote;
}

async function downloadAsZip(): Promise<void> {
  downloadError.value = undefined;
  const composeServices = getComposeServices() || {};
  const composeEnvironment = readServiceEnvironment(appStore.getDockerComposeConfig?.value);
  if (!composeServices.db && !composeEnvironment.POSTGRES_PASSWORD?.trim()) {
    downloadError.value = () => t('download.postgres');
    return;
  }
  if (
    composeEnvironment.BASYX_EVENTING_SINKS?.split(',').includes('amqp') &&
    !composeServices.rabbitmq &&
    composeEnvironment.BASYX_EVENTING_AMQP_USERNAME?.trim() &&
    !composeEnvironment.BASYX_EVENTING_AMQP_PASSWORD
  ) {
    downloadError.value = () => t('download.amqp');
    return;
  }
  if (composeServices.telegraf && !telegrafConfigStore.value) {
    downloadError.value = () => t('download.telegraf');
    return;
  }
  if (isTimeSeriesDataEnabled.value && !composeServices.influxdb) {
    const { url, token } = appStore.getExternalInfluxSettings;
    if (!url.trim() || !token.trim()) {
      downloadError.value = () => t('download.influx');
      return;
    }
  }

  try {
    const catalog = appStore.getThirdPartyServices.length
      ? await loadThirdPartyServiceCatalog()
      : [];
    const refreshErrors = appStore.refreshThirdPartyServices(catalog);
    const additionalErrors = [
      ...refreshErrors,
      ...validateThirdPartyServices(
        catalog,
        appStore.getThirdPartyServices,
        getComposeServices() || {},
        appStore.thirdPartyArchitecture
      ),
    ];
    if (additionalErrors.length) {
      downloadError.value = () => t('download.review', additionalErrors.join(' '));
      return;
    }
    const privateKeyPem = await generateRsaPrivateKeyPem();
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();

    const aasFolder = zip.folder('aas');
    if (aasFilesStore.value && aasFilesStore.value.length > 0) {
      aasFilesStore.value.forEach((file: File) => {
        aasFolder?.file(file.name, file);
      });
    }

    const basyxFolder = zip.folder('basyx');
    basyxFolder?.file('rsa-key.pem', privateKeyPem);
    const services = getComposeServices() || {};
    const environment = readServiceEnvironment(appStore.getDockerComposeConfig?.value);
    const infraValue = appStore.getBasyxInfraConfig?.value as
      { infrastructures?: Record<string, unknown> } | undefined;
    const infrastructures = infraValue?.infrastructures;
    const selectedInfra = infrastructures?.[String(infrastructures.default)] as
      { security?: { config?: { clientId?: string } } } | undefined;
    const passwordBytes =
      services.keycloak && environment.ABAC_ENABLED === 'true'
        ? crypto.getRandomValues(new Uint8Array(18))
        : undefined;
    const adminPassword = passwordBytes
      ? Array.from(passwordBytes, byte => byte.toString(16).padStart(2, '0')).join('')
      : undefined;
    const dataLinkSecret =
      services.datalink && adminPassword
        ? Array.from(crypto.getRandomValues(new Uint8Array(32)), byte =>
            byte.toString(16).padStart(2, '0')
          ).join('')
        : undefined;
    const aasSuiteReadme = addAasSuiteAssets(zip, services);
    const supplementalReadme =
      aasSuiteReadme +
      addDataLinkAssets(zip, services, environment, appStore.getDataLinkAllowlist, dataLinkSecret) +
      addOptionalSetupAssets(zip, {
        services,
        environment,
        policyJson: appStore.accessPolicyJson,
        trustListJson: appStore.trustListJson,
        uiUrl: appStore.getAasWebUiExternalUrl,
        uiClientId: selectedInfra?.security?.config?.clientId || 'basyx-ui',
        adminPassword,
        dataLinkSecret,
      });

    if (services.telegraf) {
      const telegrafFolder = zip.folder('telegraf');
      if (telegrafConfigStore.value) {
        telegrafFolder?.file('telegraf.conf', telegrafConfigStore.value);
      }
    }

    if (services.pgadmin) {
      const pgAdminFolder = zip.folder('pgadmin');
      pgAdminFolder?.file(
        'servers.json',
        createPgAdminServersJson(
          services.db
            ? readServiceEnvironment(appStore.getDockerComposeConfig?.value, 'db')
            : undefined
        )
      );
    }

    if (logoLightStore.value || logoDarkStore.value || iconStore.value) {
      const logoFolder = zip.folder('logo');
      if (logoLightStore.value) {
        logoFolder?.file(logoLightStore.value.name, logoLightStore.value);
      }
      if (logoDarkStore.value) {
        logoFolder?.file(logoDarkStore.value.name, logoDarkStore.value);
      }
      if (iconStore.value) {
        logoFolder?.file(iconStore.value.name, iconStore.value);
      }
    }

    const dockerComposeConfig = appStore.getDockerComposeConfigAsString.value;
    if (dockerComposeConfig && typeof dockerComposeConfig === 'string') {
      zip.file('docker-compose.yml', dockerComposeConfig);
    }

    const basyxInfraConfig = appStore.getBasyxInfraConfigAsString.value;
    if (basyxInfraConfig && typeof basyxInfraConfig === 'string') {
      zip.file('basyx-infra.yml', basyxInfraConfig);
    }

    zip.file('README.md', readmeFile.value + supplementalReadme);

    const content = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(content);
    a.href = url;
    a.download = 'basyx-setup.zip';
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Could not generate setup archive', error);
    downloadError.value = () => t('download.key');
  }
}

function copyToClipboard(): void {
  navigator.clipboard.writeText('docker compose up -d');
  copyIcon.value = 'mdi-clipboard-check-outline';
  setTimeout(() => {
    copyIcon.value = 'mdi-clipboard-outline';
  }, 2000);
}

function copyConfigLinkToClipboard(): void {
  if (!shareConfigLink.value) {
    return;
  }
  navigator.clipboard.writeText(shareConfigLink.value);
  copyConfigLinkIcon.value = 'mdi-check';
  setTimeout(() => {
    copyConfigLinkIcon.value = 'mdi-link-variant';
  }, 2000);
}

onMounted(() => {
  createReadme();
  updateShareConfigLink();
});

watch(
  () => route.fullPath,
  () => {
    updateShareConfigLink();
  }
);

watch(
  () => appStore.createSerializableSnapshot(),
  () => {
    createReadme();
    updateShareConfigLink();
  }
);
</script>
