<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-6" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-4 text-header">{{ t('containers.custom') }}</h1>
    <p class="text-normalText mt-2 mb-4 text-subtitle-1">{{ t('containers.description') }}</p>
    <v-alert color="alertCard">
      <v-row align="center" density="compact">
        <v-col cols="auto" class="pr-0">
          <v-icon color="subheader">mdi-alert-circle-outline</v-icon>
        </v-col>
        <v-col>
          <div class="font-weight-medium text-header">{{ t('containers.note') }}</div>
        </v-col>
      </v-row>
      <p class="text-subheader font-weight-medium ms-0 ms-sm-8 mt-2">
        {{ t('containers.unique') }}
      </p>
    </v-alert>

    <ClientOnly>
      <v-expansion-panels class="setup-config-panels my-4">
        <v-expansion-panel v-for="service in servicesForConfig" :key="service.id">
          <v-expansion-panel-title>
            <div class="d-flex flex-wrap align-center ga-2">
              <span>{{ service.title }}</span>
              <v-chip
                size="small"
                :color="service.kind === 'third-party' ? 'secondary' : 'primary'"
                variant="tonal"
              >
                {{
                  service.kind === 'third-party' ? t('containers.thirdParty') : t('containers.core')
                }}
              </v-chip>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <DockerConfig :service-name="service.id" />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <template #fallback>
        <v-alert color="primary" variant="outlined" class="bg-alertCard my-4">
          {{ t('containers.loading') }}
        </v-alert>
      </template>
    </ClientOnly>

    <v-card-actions class="wizard-actions px-0 mb-4">
      <v-btn
        variant="tonal"
        prepend-icon="mdi-arrow-left"
        to="/get-started/deployment/additional-services"
        >{{ t('common.back') }}</v-btn
      >
      <v-spacer />
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-arrow-right"
        to="/get-started/deployment/observability"
        >{{ t('common.next') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';

const t = useTranslations();

defineOptions({
  name: 'ContainerConfig',
});

useSeoMeta({
  title: () => t('nav.containers') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.containers') + ' | Eclipse BaSyx™',
});

const appStore = useAppStore();

const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('nav.containers'), to: '/get-started/deployment/container-config' },
]);

const dockerCompose = computed(() => appStore.getDockerComposeConfig?.value);

const serviceLabelMap: Record<string, string> = {
  'aas-environment': 'AAS Environment',
  db: 'PostgreSQL',
  basyx_configuration: 'BaSyx Configuration Service',
  'aas-ui': 'AAS UI',
  influxdb: 'InfluxDB',
  telegraf: 'Telegraf',
  keycloak: 'Keycloak',
  mqtt: 'MQTT Broker',
  kafka: 'Kafka',
  'kafka-init': 'Kafka Initialization',
  rabbitmq: 'RabbitMQ',
  'otel-collector': 'OpenTelemetry Collector',
  prometheus: 'Prometheus',
  tempo: 'Tempo',
  loki: 'Loki',
  alloy: 'Alloy',
  grafana: 'Grafana',
};

const serviceOrder = [
  'aas-environment',
  'db',
  'basyx_configuration',
  'aas-ui',
  'influxdb',
  'telegraf',
];

interface ServiceForConfig {
  id: string;
  title: string;
  kind: 'core' | 'third-party';
}

const servicesForConfig = computed(() => {
  const config = dockerCompose.value;
  if (!config || typeof config === 'string' || !('services' in config)) {
    return [] as ServiceForConfig[];
  }

  const services = config.services as Record<string, unknown>;
  const knownServices = serviceOrder
    .filter(id => Boolean(services[id]))
    .map(id => ({
      id,
      title: serviceLabelMap[id] || id,
      kind: 'core' as const,
    }));
  const additionalServices = Object.keys(services)
    .filter(id => !serviceOrder.includes(id))
    .map(id => ({
      id,
      title: serviceLabelMap[id] || id,
      kind: Object.hasOwn(serviceLabelMap, id) ? ('core' as const) : ('third-party' as const),
    }));
  return [...knownServices, ...additionalServices];
});
</script>
