<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-3 text-header">{{ t('nav.services') }}</h1>
    <p class="text-normalText mb-4">{{ t('services.description') }}</p>

    <v-alert variant="tonal" type="info" class="mb-4">
      {{ t('services.containerHint') }}
      <NuxtLink
        class="text-primary font-weight-medium"
        to="/get-started/deployment/container-config"
      >
        {{ t('nav.containers') }}
      </NuxtLink>
      {{ t('services.scope') }}
    </v-alert>

    <div class="mb-4">
      <div id="cpu-architecture-label" class="text-subtitle-2 mb-2">{{ t('services.cpu') }}</div>
      <v-btn-toggle
        :model-value="architecture"
        :disabled="restoring"
        mandatory
        divided
        color="primary"
        variant="outlined"
        aria-labelledby="cpu-architecture-label"
        @update:model-value="setArchitecture"
      >
        <v-btn value="amd64">AMD64</v-btn>
        <v-btn value="arm64">ARM64</v-btn>
      </v-btn-toggle>
      <p class="text-caption text-medium-emphasis mt-2 mb-0">
        {{
          detectedArchitecture === 'unknown'
            ? t('services.unknown')
            : t('services.detected', detectedArchitecture.toUpperCase())
        }}
        {{ t('services.choose') }}
      </p>
    </div>

    <v-alert v-if="loadError" type="error" variant="tonal" class="mb-4">{{ loadError() }}</v-alert>

    <template v-else>
      <v-text-field
        v-model="search"
        :label="t('services.filter')"
        prepend-inner-icon="mdi-magnify"
        variant="solo-filled"
        hide-details
        class="mb-4"
      />

      <v-alert v-if="portConflicts.length" type="warning" variant="tonal" class="mb-4">
        {{ portConflicts.join(' ') }} {{ t('services.conflict') }}
      </v-alert>

      <v-alert v-if="referenceResolution.errors.length" type="error" variant="tonal" class="mb-4">
        <div class="font-weight-medium">{{ t('services.references') }}</div>
        <ul class="mt-2 pl-4">
          <li v-for="error in referenceResolution.errors" :key="error">{{ error }}</li>
        </ul>
      </v-alert>

      <v-alert v-if="missingRequiredFields.length" type="warning" variant="tonal" class="mb-4">
        <div class="font-weight-medium">{{ t('services.required') }}</div>
        <ul class="mt-2 pl-4">
          <li
            v-for="issue in missingRequiredFields"
            :key="`${issue.service.id}.${issue.field.key}`"
          >
            {{ issue.service.name }}: {{ localize(issue.field.label) }} —
            {{ fieldError(issue.service.id, issue.field) }}
          </li>
        </ul>
      </v-alert>

      <v-alert v-if="unavailableSelections.length" type="warning" variant="tonal" class="mb-4">
        {{ t('services.unavailable') }}
      </v-alert>

      <h2 class="text-header mb-4">{{ t('services.available') }}</h2>
      <v-list class="bg-background border rounded-lg mb-4" :lines="false">
        <v-list-item v-for="service in filteredServices" :key="service.id" class="py-3">
          <div class="d-flex flex-column flex-sm-row align-sm-center ga-2 ga-sm-4">
            <div class="flex-grow-1">
              <v-list-item-title class="text-wrap text-break text-subtitle-1 font-weight-medium">
                {{ service.name }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-body-2 mt-1">
                {{ localize(service.description) }}
              </v-list-item-subtitle>
              <div class="d-flex flex-wrap ga-1 mt-2">
                <v-chip v-for="tag in service.tags" :key="tag" size="small" variant="tonal">
                  {{ tag }}
                </v-chip>
              </div>
              <p v-if="architectureError(service)" class="text-body-2 text-warning mt-2 mb-0">
                {{ architectureError(service) }}
              </p>
            </div>
            <v-btn
              class="align-self-end align-self-sm-center"
              min-height="44"
              :disabled="
                restoring || (Boolean(architectureError(service)) && !isSelected(service.id))
              "
              :color="isSelected(service.id) ? 'secondary' : 'primary'"
              :prepend-icon="isSelected(service.id) ? 'mdi-minus' : 'mdi-plus'"
              :variant="isSelected(service.id) ? 'text' : 'tonal'"
              @click="isSelected(service.id) ? removeService(service.id) : addService(service)"
            >
              {{
                isSelected(service.id)
                  ? t('services.remove')
                  : architectureError(service)
                    ? t('services.disabled')
                    : t('services.add')
              }}
            </v-btn>
          </div>
        </v-list-item>
      </v-list>

      <template v-if="configuredServices.length">
        <h2 class="text-header mb-4">{{ t('services.added') }}</h2>
        <v-expansion-panels v-model="expanded" multiple class="setup-config-panels mb-4">
          <v-expansion-panel
            v-for="service in configuredServices"
            :key="service.id"
            :value="service.id"
          >
            <v-expansion-panel-title>{{ service.name }}</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="text-subtitle-2 mb-4">{{ t('services.settings') }}</div>
              <p class="text-caption text-medium-emphasis mb-4">
                {{ t('services.example') }} <code v-pre>{{ services.redis.host }}</code>
                {{ t('common.or') }} <code v-pre>{{ services.redis.config.database }}</code>.
              </p>
              <v-row density="compact">
                <v-col
                  v-for="field in service.configuration.filter(field => !field.generate)"
                  :key="field.key"
                  cols="12"
                  md="6"
                >
                  <v-switch
                    v-if="field.type === 'switch'"
                    :id="configurationFieldId(service.id, field.key)"
                    v-model="valuesFor(service.id)[field.key]"
                    :label="localize(field.label)"
                    color="primary"
                    :error="Boolean(fieldError(service.id, field))"
                    :error-messages="fieldError(service.id, field)"
                    hide-details="auto"
                  />
                  <v-select
                    v-else-if="field.type === 'select'"
                    :id="configurationFieldId(service.id, field.key)"
                    v-model="valuesFor(service.id)[field.key]"
                    :items="field.options || []"
                    item-title="title"
                    item-value="value"
                    :label="localize(field.label)"
                    variant="solo-filled"
                    :error="Boolean(fieldError(service.id, field))"
                    :error-messages="fieldError(service.id, field)"
                    :hint="field.description && localize(field.description)"
                    :persistent-hint="Boolean(field.description)"
                  />
                  <v-number-input
                    v-else-if="field.type === 'number'"
                    :id="configurationFieldId(service.id, field.key)"
                    :model-value="numberValueFor(service.id, field.key)"
                    :label="localize(field.label)"
                    variant="solo-filled"
                    :error="Boolean(fieldError(service.id, field))"
                    :error-messages="fieldError(service.id, field)"
                    :hint="field.description && localize(field.description)"
                    :persistent-hint="Boolean(field.description)"
                    @update:model-value="setValue(service.id, field.key, $event)"
                  />
                  <v-text-field
                    v-else
                    :id="configurationFieldId(service.id, field.key)"
                    v-model="valuesFor(service.id)[field.key]"
                    :label="localize(field.label)"
                    :type="field.type === 'password' ? 'password' : 'text'"
                    variant="solo-filled"
                    :error="Boolean(fieldError(service.id, field))"
                    :error-messages="fieldError(service.id, field)"
                    :hint="field.description && localize(field.description)"
                    :persistent-hint="Boolean(field.description)"
                  >
                    <template v-if="field.type === 'text'" #append-inner>
                      <v-menu
                        v-model="referenceMenus[referenceMenuKey(service.id, field.key)]"
                        location="bottom end"
                      >
                        <template #activator="{ props }">
                          <v-btn
                            v-bind="props"
                            :aria-label="t('services.placeholders')"
                            :title="t('services.placeholders')"
                            icon="mdi-help-circle-outline"
                            size="small"
                            variant="text"
                          />
                        </template>
                        <v-list density="compact" min-width="min(300px, 90vw)" :lines="false">
                          <v-list-subheader>{{ t('services.placeholders') }}</v-list-subheader>
                          <v-list-item-subtitle class="px-4 pb-2 text-wrap">
                            {{ t('services.insert') }}
                          </v-list-item-subtitle>
                          <template v-if="referenceOptions(service.id).length">
                            <v-list-item
                              v-for="reference in referenceOptions(service.id)"
                              :key="reference.value"
                              :title="reference.title"
                              :subtitle="reference.value"
                              @click="selectReference(service.id, field.key, reference.value)"
                            />
                          </template>
                          <v-list-item
                            v-else
                            :title="t('services.empty')"
                            :subtitle="t('services.addHint')"
                          />
                        </v-list>
                      </v-menu>
                    </template>
                  </v-text-field>
                </v-col>
              </v-row>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </template>

      <v-alert v-if="!filteredServices.length" variant="tonal" class="mb-4">
        {{ t('services.noMatches') }}
      </v-alert>
    </template>

    <v-card-actions class="wizard-actions px-0 mb-4">
      <v-btn
        variant="tonal"
        prepend-icon="mdi-arrow-left"
        to="/get-started/deployment/integration"
        >{{ t('common.back') }}</v-btn
      >
      <v-spacer />
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-arrow-right"
        :disabled="restoring || !isConfigurationComplete"
        @click="goNext"
        >{{ t('common.next') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import type { ComposeService } from '@/utils/optionalServices';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useTranslations, useWizardBreadcrumbs } from '@/i18n/language';
import { catalogue } from '@/i18n/locales/en.json';
import { type ThirdPartyServiceSelection, useAppStore } from '@/stores/app';
import { type ClientArchitecture, detectClientArchitecture } from '@/utils/clientArchitecture';
import { findComposePortConflicts } from '@/utils/composePorts';
import { isSensitiveKey, readConfigHashFromUrl } from '@/utils/configPersistence';
import {
  buildThirdPartyServiceCompose,
  defaultThirdPartyValues,
  initializeThirdPartyValues,
  loadThirdPartyServiceCatalog,
  resolveThirdPartyServiceReferences,
  thirdPartyArchitectureError,
  thirdPartyFieldError,
  thirdPartyManagedServiceIds,
  type ThirdPartyService,
  type ThirdPartyServiceField,
  thirdPartyValuesForArchitecture,
} from '@/utils/thirdPartyServices';

const t = useTranslations();

defineOptions({ name: 'AdditionalServices' });

type FieldValues = Record<string, string | number | boolean | undefined>;
type ReferenceOption = { title: string; value: string };

const appStore = useAppStore();
// Render the public catalogue on first paint. Only the browser can restore CPU-specific choices.
const catalogRequest = useAsyncData('third-party-catalog', () => loadThirdPartyServiceCatalog(), {
  default: () => [] as ThirdPartyService[],
});
const services = catalogRequest.data;
const restoring = ref(true);
const architecture = ref<'amd64' | 'arm64'>(appStore.thirdPartyArchitecture || 'amd64');
const detectedArchitecture = ref<ClientArchitecture>('unknown');
const selected = ref<Record<string, FieldValues>>({});
const expanded = ref<string[]>([]);
const referenceMenus = ref<Record<string, boolean>>({});
const search = ref('');
const loadError = ref<() => string>();
const breadcrumbs = useWizardBreadcrumbs('nav.services');

// The YAML catalogue can also contain custom entries. Keep unrecognised text as supplied.
const catalogueText = computed(() => {
  const keys = Object.keys(catalogue) as (keyof typeof catalogue)[];
  return new Map(keys.map(key => [catalogue[key], t(`catalogue.${key}`)]));
});

function localize(text: string): string {
  return catalogueText.value.get(text) ?? text;
}

const filteredServices = computed(() => {
  const query = search.value.trim().toLowerCase();
  return services.value
    .filter(service =>
      [service.name, service.description, localize(service.description), ...service.tags]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
    .sort((a, b) => Number(Boolean(architectureError(a))) - Number(Boolean(architectureError(b))));
});

function architectureError(service: ThirdPartyService): string | undefined {
  return thirdPartyArchitectureError(service, architecture.value);
}

const unavailableSelections = computed(() => selectedServices().filter(architectureError));

const configuredServices = computed(() =>
  selectedServices().filter(service => service.configuration.some(field => !field.generate))
);

const referenceResolution = computed(() =>
  resolveThirdPartyServiceReferences(selectedServices(), selected.value, baseComposeServices())
);

const isConfigurationComplete = computed(
  () =>
    selectedServices().every(service =>
      service.configuration.every(field => !fieldError(service.id, field))
    ) &&
    unavailableSelections.value.length === 0 &&
    referenceResolution.value.errors.length === 0 &&
    portConflicts.value.length === 0
);

const missingRequiredFields = computed(() =>
  selectedServices().flatMap(service =>
    service.configuration
      .filter(field => Boolean(fieldError(service.id, field)))
      .map(field => ({ service, field }))
  )
);

const portConflicts = computed(() => {
  const compose = appStore.getDockerComposeConfig?.value as
    { services?: Record<string, ComposeService> } | undefined;
  return findComposePortConflicts(compose?.services || {});
});

function valuesFor(serviceId: string): FieldValues {
  return (selected.value[serviceId] ||= {});
}

function numberValueFor(serviceId: string, key: string): number | undefined {
  const value = valuesFor(serviceId)[key];
  return typeof value === 'number' ? value : undefined;
}

function fieldError(serviceId: string, field: ThirdPartyServiceField): string | undefined {
  const error = thirdPartyFieldError(
    field,
    referenceResolution.value.values[serviceId]?.[field.key] ?? valuesFor(serviceId)[field.key]
  );
  if (field.minLength && error === `Use at least ${field.minLength} characters.`) {
    return t('services.minLength', String(field.minLength));
  }
  return error && localize(error);
}

function configurationFieldId(serviceId: string, fieldKey: string): string {
  return `service-${serviceId}-${fieldKey}`;
}

function setValue(serviceId: string, key: string, value: unknown): void {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    valuesFor(serviceId)[key] = value;
  }
}

function portsFor(service: unknown): string[] {
  if (!service || typeof service !== 'object' || !('ports' in service)) return [];
  const ports = service.ports;
  return Array.isArray(ports) ? ports.filter(port => typeof port === 'string') : [];
}

function isSelected(serviceId: string): boolean {
  return serviceId in selected.value;
}

function setArchitecture(value: unknown): void {
  if (value !== 'amd64' && value !== 'arm64') return;
  architecture.value = value;
  appStore.thirdPartyArchitecture = value;
  selectedServices().forEach(service => {
    selected.value[service.id] = thirdPartyValuesForArchitecture(
      service,
      valuesFor(service.id),
      value
    );
  });
  applySettings();
}

function addService(service: ThirdPartyService): void {
  if (architectureError(service)) return;
  try {
    selected.value[service.id] = initializeThirdPartyValues(service, {}, architecture.value);
  } catch (error) {
    loadError.value = () => (error instanceof Error ? error.message : t('services.credentials'));
    return;
  }
  if (service.configuration.length && !expanded.value.includes(service.id)) {
    expanded.value.push(service.id);
  }
  applySettings();
  const firstRequiredField = service.configuration.find(field => field.required && !field.generate);
  if (firstRequiredField) {
    void nextTick(() => {
      document.getElementById(configurationFieldId(service.id, firstRequiredField.key))?.focus();
    });
  }
}

function removeService(serviceId: string): void {
  Reflect.deleteProperty(selected.value, serviceId);
  expanded.value = expanded.value.filter(id => id !== serviceId);
  applySettings();
}

function selectedServices(): ThirdPartyService[] {
  return services.value.filter(service => isSelected(service.id));
}

function referenceOptions(sourceServiceId: string): ReferenceOption[] {
  const coreOptions = Object.entries(baseComposeServices()).flatMap(([serviceId, service]) => [
    ...metadataReferenceOptions(serviceId, serviceId, service),
    ...configurationReferenceOptions(serviceId, serviceId, service),
  ]);
  const thirdPartyOptions = selectedServices().flatMap(service => {
    if (service.id === sourceServiceId) return [];
    const [composeService] = Object.values(service.compose);
    return [
      ...metadataReferenceOptions(service.id, service.name, composeService),
      ...service.configuration
        .filter(field => field.type !== 'password')
        .map(field => ({
          title: `${service.name}: ${localize(field.label)}`,
          value: `{{ services.${service.id}.config.${field.key} }}`,
        })),
    ];
  });
  return [...coreOptions, ...thirdPartyOptions];
}

function metadataReferenceOptions(
  serviceId: string,
  serviceName: string,
  service: ComposeService | undefined
): ReferenceOption[] {
  const prefix = `services.${serviceId}`;
  const ports = portsFor(service);
  const port = ports[0]?.split(':').at(-1);
  const externalPort = ports[0]?.split(':').at(-2);
  return [
    { title: `${serviceName}: ${t('catalogue.host')}`, value: `{{ ${prefix}.host }}` },
    ...(port
      ? [{ title: `${serviceName}: ${t('catalogue.internal')}`, value: `{{ ${prefix}.port }}` }]
      : []),
    ...(externalPort
      ? [
          {
            title: `${serviceName}: ${t('catalogue.external')}`,
            value: `{{ ${prefix}.externalPort }}`,
          },
        ]
      : []),
    ...(typeof service?.container_name === 'string'
      ? [
          {
            title: `${serviceName}: ${t('catalogue.container')}`,
            value: `{{ ${prefix}.containerName }}`,
          },
        ]
      : []),
    ...(typeof service?.image === 'string'
      ? [{ title: `${serviceName}: ${t('catalogue.image')}`, value: `{{ ${prefix}.image }}` }]
      : []),
  ];
}

function configurationReferenceOptions(
  serviceId: string,
  serviceName: string,
  service: ComposeService | undefined
): ReferenceOption[] {
  const environment = service?.environment;
  const entries = Array.isArray(environment)
    ? environment.flatMap(entry => {
        if (typeof entry !== 'string') return [];
        const separator = entry.indexOf('=');
        return separator > 0 ? [[entry.slice(0, separator), entry.slice(separator + 1)]] : [];
      })
    : environment && typeof environment === 'object'
      ? Object.entries(environment)
      : [];

  return entries
    .filter(
      ([key, value]) => typeof key === 'string' && typeof value === 'string' && !isSensitiveKey(key)
    )
    .map(([key]) => ({
      title: `${serviceName}: ${key}`,
      value: `{{ services.${serviceId}.config.${key} }}`,
    }));
}

function referenceMenuKey(serviceId: string, fieldKey: string): string {
  return `${serviceId}.${fieldKey}`;
}

function selectReference(serviceId: string, fieldKey: string, reference: string): void {
  valuesFor(serviceId)[fieldKey] = reference;
  referenceMenus.value[referenceMenuKey(serviceId, fieldKey)] = false;
}

function baseComposeServices(): Record<string, Record<string, unknown>> {
  const compose = appStore.getDockerComposeConfig?.value;
  if (!compose || typeof compose !== 'object' || !('services' in compose)) return {};
  const managedIds = new Set(thirdPartyManagedServiceIds(services.value));
  const selectedIds = new Set(selectedServices().flatMap(service => Object.keys(service.compose)));
  return Object.fromEntries(
    Object.entries(compose.services as Record<string, Record<string, unknown>>).filter(
      ([serviceId]) => !managedIds.has(serviceId) || selectedIds.has(serviceId)
    )
  );
}

function applySettings(): void {
  const enabled = selectedServices();
  const selections: ThirdPartyServiceSelection[] = enabled.map(service => ({
    id: service.id,
    values: Object.fromEntries(
      Object.entries(valuesFor(service.id)).filter(([, value]) => value !== undefined)
    ) as Record<string, string | number | boolean>,
  }));
  if (referenceResolution.value.errors.length) {
    appStore.thirdPartyServices = selections;
    return;
  }
  const additions = Object.assign(
    {},
    ...enabled.map(service =>
      buildThirdPartyServiceCompose(
        service,
        referenceResolution.value.values[service.id] || valuesFor(service.id)
      )
    )
  );
  const managedIds = thirdPartyManagedServiceIds(services.value);
  appStore.setThirdPartyServices(selections, additions, managedIds);
}

function goNext(): void {
  if (isConfigurationComplete.value) navigateTo('/get-started/deployment/container-config');
}

watch(
  selected,
  () => {
    applySettings();
  },
  { deep: true }
);

onMounted(async () => {
  try {
    // Legacy links restore after hydration, even when the catalog is already available.
    if (readConfigHashFromUrl(window.location.hash)) await useNuxtApp().$configReady;
    const [catalog, detected] = await Promise.all([catalogRequest, detectClientArchitecture()]);
    if (catalog.error.value) throw catalog.error.value;
    detectedArchitecture.value = detected;
    const savedArchitecture = appStore.thirdPartyArchitecture;
    architecture.value = savedArchitecture || (detected === 'arm64' ? 'arm64' : 'amd64');
    appStore.thirdPartyArchitecture = architecture.value;
    const restored = new Map(
      appStore.getThirdPartyServices.map(selection => [selection.id, selection.values])
    );
    services.value.forEach(service => {
      const previous = restored.get(service.id);
      if (previous) {
        const values = savedArchitecture
          ? { ...defaultThirdPartyValues(service, architecture.value), ...previous }
          : thirdPartyValuesForArchitecture(service, previous, architecture.value);
        selected.value[service.id] = initializeThirdPartyValues(
          service,
          values,
          architecture.value
        );
      }
    });
  } catch (error) {
    loadError.value = () =>
      error instanceof Error ? t('services.error') + ' ' + error.message : t('services.error');
  } finally {
    restoring.value = false;
  }
});
</script>
