<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-container class="py-0 px-4 px-sm-8 px-md-12" fluid>
    <v-breadcrumbs class="px-0 pb-0 text-body-2 mb-3" divider="›" :items="breadcrumbs" />
    <h1 class="mb-8 text-header">{{ t('nav.eventing') }}</h1>
    <p class="text-normalText mt-8 mb-5 text-subtitle-1">{{ t('eventing.description') }}</p>

    <v-alert type="warning" variant="tonal" class="mb-8"> {{ t('eventing.warning') }} </v-alert>

    <v-divider class="mb-8" />
    <h2 class="text-header">{{ t('eventing.feed') }}</h2>
    <v-switch
      v-model="feedEnabled"
      color="primary"
      :label="t('eventing.enableFeed')"
      hide-details
      class="my-4"
    />
    <v-expansion-panels v-if="feedEnabled" class="setup-config-panels mb-6">
      <v-expansion-panel :title="t('eventing.retention')">
        <v-expansion-panel-text>
          <v-row density="compact">
            <v-col cols="12" md="6">
              <v-number-input
                v-model="feedMaxAgeDays"
                :label="t('eventing.visible')"
                :min="1"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-number-input
                v-model="feedGraceDays"
                :label="t('eventing.grace')"
                :min="0"
                variant="solo-filled"
              />
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <v-divider class="mt-8 mb-8" />
    <h2 class="text-header">{{ t('eventing.broker') }}</h2>
    <v-select
      v-model="sink"
      :items="sinkOptions"
      :label="t('eventing.sink')"
      variant="solo-filled"
      :hint="t('eventing.noneHint')"
      persistent-hint
      class="mt-4 mb-6"
      @update:model-value="chooseSink"
    >
      <template #append-inner><HelpTooltip :text="t('eventing.delivery')" /></template>
    </v-select>

    <v-switch
      v-if="sink !== 'none'"
      v-model="includeLocalBroker"
      color="primary"
      :label="t('eventing.local')"
      :hint="t('eventing.localHint')"
      persistent-hint
      @update:model-value="chooseBrokerMode"
    />

    <v-expansion-panels v-if="sink !== 'none'" class="setup-config-panels mb-6">
      <v-expansion-panel :title="t('eventing.advanced')">
        <v-expansion-panel-text>
          <v-row v-if="sink === 'mqtt'" density="compact">
            <v-col cols="12" md="6">
              <v-text-field
                v-model="mqttBroker"
                :label="t('eventing.mqttUrl')"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="mqttClientId"
                :label="t('eventing.mqttClient')"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="mqttQos"
                :items="[0, 1, 2]"
                label="MQTT QoS"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-switch v-model="mqttRetained" color="primary" :label="t('eventing.retained')" />
            </v-col>
          </v-row>

          <v-row v-if="sink === 'kafka'" density="compact">
            <v-col cols="12" md="6">
              <v-text-field
                v-model="kafkaBrokers"
                :label="t('eventing.kafkaBrokers')"
                variant="solo-filled"
                :hint="t('eventing.brokersHint')"
                persistent-hint
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="kafkaTopic"
                :label="t('eventing.kafkaTopic')"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="kafkaClientId"
                :label="t('eventing.kafkaClient')"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-switch v-model="kafkaTls" color="primary" :label="t('eventing.kafkaTls')" />
            </v-col>
          </v-row>

          <v-row v-if="sink === 'amqp'" density="compact">
            <v-col cols="12" md="6">
              <v-text-field
                v-model="amqpBroker"
                :label="t('eventing.amqpUrl')"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="amqpAddress"
                :label="t('eventing.amqpTarget')"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="amqpUsername"
                :label="t('eventing.amqpUser')"
                :disabled="includeLocalBroker"
                variant="solo-filled"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="amqpPassword"
                :label="t('eventing.amqpPassword')"
                :disabled="includeLocalBroker"
                type="password"
                variant="solo-filled"
              />
            </v-col>
          </v-row>

          <v-text-field
            v-model="topicPrefix"
            label="BASYX_EVENTING_TOPIC_PREFIX"
            variant="solo-filled"
            :hint="t('eventing.prefix')"
            persistent-hint
          />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <v-alert v-if="!brokerSettingsComplete" type="error" variant="tonal" class="mb-6">
      {{ t('eventing.required') }}
    </v-alert>

    <v-btn
      class="mb-2"
      block
      variant="tonal"
      :disabled="!brokerSettingsComplete"
      @click="applySettings"
    >
      {{ t('eventing.apply') }}
    </v-btn>
    <v-btn class="mb-8" block color="secondary" variant="text" @click="resetToDefaults">
      {{ t('common.reset') }}
    </v-btn>

    <v-card-actions class="px-0 mb-8">
      <v-btn variant="tonal" prepend-icon="mdi-arrow-left" to="/get-started/behaviour/history">{{
        t('common.back')
      }}</v-btn>
      <v-spacer />
      <v-btn
        variant="tonal"
        color="primary"
        append-icon="mdi-arrow-right"
        :disabled="!brokerSettingsComplete"
        @click="goNext"
        >{{ t('common.next') }}</v-btn
      >
    </v-card-actions>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTranslations } from '@/i18n/language';
import { useAppStore } from '@/stores/app';
import { envBoolean, envNumber, readServiceEnvironment } from '@/utils/dockerEnvironment';
import { BROKER_SERVICE_NAMES, localBrokerServices } from '@/utils/localStacks';
import {
  getComposeServices,
  setServiceDependency,
  updateOptionalServices,
} from '@/utils/optionalServices';

const t = useTranslations();

defineOptions({ name: 'Eventing' });

useSeoMeta({
  title: () => t('nav.eventing') + ' | Eclipse BaSyx™',
  ogTitle: () => t('nav.eventing') + ' | Eclipse BaSyx™',
});

type EventSink = 'none' | 'mqtt' | 'kafka' | 'amqp';

const appStore = useAppStore();
const compose = computed(() => appStore.getDockerComposeConfig?.value);
const breadcrumbs = computed(() => [
  { title: t('nav.home'), to: '/' },
  { title: t('nav.getStarted'), to: '/get-started/introduction' },
  { title: t('nav.eventing'), to: '/get-started/behaviour/eventing' },
]);
const sinkOptions = computed(() => [
  { title: t('eventing.none'), value: 'none' },
  { title: 'MQTT 5', value: 'mqtt' },
  { title: 'Kafka', value: 'kafka' },
  { title: 'AMQP 1.0', value: 'amqp' },
]);

const feedEnabled = ref(false);
const feedMaxAgeDays = ref(30);
const feedGraceDays = ref(10);
const sink = ref<EventSink>('none');
const includeLocalBroker = ref(true);
const topicPrefix = ref('basyx');
const mqttBroker = ref('mqtt://mqtt:1883');
const mqttClientId = ref('basyx-aas-environment');
const mqttQos = ref(1);
const mqttRetained = ref(false);
const kafkaBrokers = ref('kafka:19092');
const kafkaTopic = ref('basyx.events');
const kafkaClientId = ref('basyx');
const kafkaTls = ref(false);
const amqpBroker = ref('amqp://rabbitmq:5672');
const amqpAddress = ref('/queues/basyx.events');
const amqpUsername = ref('basyx');
const amqpPassword = ref('basyx-demo');

const brokerSettingsComplete = computed(() => {
  if (sink.value === 'mqtt') {
    return Boolean(mqttBroker.value.trim() && mqttClientId.value.trim());
  }
  if (sink.value === 'kafka') {
    return Boolean(kafkaBrokers.value.trim() && kafkaTopic.value.trim());
  }
  if (sink.value === 'amqp') {
    return Boolean(
      amqpBroker.value.trim() &&
      amqpAddress.value.trim() &&
      (includeLocalBroker.value || !amqpUsername.value.trim() || amqpPassword.value)
    );
  }
  return true;
});

function syncFromCompose(): void {
  const env = readServiceEnvironment(compose.value);
  const services = getComposeServices();
  feedEnabled.value = envBoolean(env.BASYX_EVENTING_FEED_ENABLED);
  feedMaxAgeDays.value = envNumber(env.BASYX_EVENTING_FEED_MAX_AGE_DAYS, 30);
  feedGraceDays.value = envNumber(env.BASYX_EVENTING_FEED_HARD_DELETE_GRACE_DAYS, 10);
  const configuredSink = env.BASYX_EVENTING_SINKS?.split(',')[0];
  sink.value =
    configuredSink === 'mqtt' || configuredSink === 'kafka' || configuredSink === 'amqp'
      ? configuredSink
      : 'none';
  topicPrefix.value = env.BASYX_EVENTING_TOPIC_PREFIX || 'basyx';
  includeLocalBroker.value = Boolean(services?.mqtt || services?.kafka || services?.rabbitmq);
  mqttBroker.value = env.BASYX_EVENTING_MQTT_BROKER || 'mqtt://mqtt:1883';
  mqttClientId.value = env.BASYX_EVENTING_MQTT_CLIENT_ID || 'basyx-aas-environment';
  mqttQos.value = envNumber(env.BASYX_EVENTING_MQTT_QOS, 1);
  mqttRetained.value = envBoolean(env.BASYX_EVENTING_MQTT_RETAINED);
  kafkaBrokers.value = env.BASYX_EVENTING_KAFKA_BROKERS || 'kafka:19092';
  kafkaTopic.value = env.BASYX_EVENTING_KAFKA_TOPIC || 'basyx.events';
  kafkaClientId.value = env.BASYX_EVENTING_KAFKA_CLIENT_ID || 'basyx';
  kafkaTls.value = envBoolean(env.BASYX_EVENTING_KAFKA_TLS_ENABLED);
  amqpBroker.value = env.BASYX_EVENTING_AMQP_BROKER || 'amqp://rabbitmq:5672';
  amqpAddress.value = env.BASYX_EVENTING_AMQP_ADDRESS || '/queues/basyx.events';
  amqpUsername.value =
    env.BASYX_EVENTING_AMQP_USERNAME ?? (includeLocalBroker.value ? 'basyx' : '');
  amqpPassword.value =
    env.BASYX_EVENTING_AMQP_PASSWORD ?? (includeLocalBroker.value ? 'basyx-demo' : '');
}

function chooseBrokerMode(local: boolean | null): void {
  if (local) {
    chooseSink(sink.value);
    return;
  }
  if (sink.value === 'mqtt' && mqttBroker.value === 'mqtt://mqtt:1883') {
    mqttBroker.value = '';
  }
  if (sink.value === 'kafka' && kafkaBrokers.value === 'kafka:19092') {
    kafkaBrokers.value = '';
  }
  if (sink.value === 'amqp') {
    if (amqpBroker.value === 'amqp://rabbitmq:5672') amqpBroker.value = '';
    amqpUsername.value = '';
    amqpPassword.value = '';
  }
}

function chooseSink(value: EventSink): void {
  if (value === 'none') return;
  includeLocalBroker.value = true;
  if (value === 'mqtt') mqttBroker.value = 'mqtt://mqtt:1883';
  if (value === 'kafka') kafkaBrokers.value = 'kafka:19092';
  if (value === 'amqp') {
    amqpBroker.value = 'amqp://rabbitmq:5672';
    amqpUsername.value = 'basyx';
    amqpPassword.value = 'basyx-demo';
  }
}

function applySettings(): void {
  const deployBroker = sink.value !== 'none' && includeLocalBroker.value;
  const brokerEnabled = sink.value !== 'none';
  const eventingEnabled = feedEnabled.value || brokerEnabled;
  const values: Record<string, string> = {
    BASYX_EVENTING_ENABLED: String(eventingEnabled),
    BASYX_EVENTING_FORMAT: 'cloudevents',
    BASYX_EVENTING_OUTBOX_ENABLED: String(brokerEnabled),
    BASYX_EVENTING_TOPIC_PREFIX: topicPrefix.value.trim() || 'basyx',
    BASYX_EVENTING_FEED_ENABLED: String(feedEnabled.value),
  };
  if (feedEnabled.value) {
    values.BASYX_EVENTING_FEED_MAX_AGE_DAYS = String(Math.max(1, feedMaxAgeDays.value));
    values.BASYX_EVENTING_FEED_HARD_DELETE_GRACE_DAYS = String(Math.max(0, feedGraceDays.value));
  }
  if (sink.value !== 'none') {
    values.BASYX_EVENTING_SINKS = sink.value;
  }
  if (sink.value === 'mqtt') {
    Object.assign(values, {
      BASYX_EVENTING_MQTT_BROKER: mqttBroker.value.trim(),
      BASYX_EVENTING_MQTT_CLIENT_ID: mqttClientId.value.trim(),
      BASYX_EVENTING_MQTT_SINK_ID: 'mqtt',
      BASYX_EVENTING_MQTT_QOS: String(mqttQos.value),
      BASYX_EVENTING_MQTT_RETAINED: String(mqttRetained.value),
    });
  }
  if (sink.value === 'kafka') {
    Object.assign(values, {
      BASYX_EVENTING_KAFKA_BROKERS: kafkaBrokers.value.trim(),
      BASYX_EVENTING_KAFKA_TOPIC: kafkaTopic.value.trim(),
      BASYX_EVENTING_KAFKA_CLIENT_ID: kafkaClientId.value.trim(),
      BASYX_EVENTING_KAFKA_SINK_ID: 'kafka',
      BASYX_EVENTING_KAFKA_TLS_ENABLED: String(kafkaTls.value),
    });
  }
  if (sink.value === 'amqp') {
    Object.assign(values, {
      BASYX_EVENTING_AMQP_BROKER: amqpBroker.value.trim(),
      BASYX_EVENTING_AMQP_ADDRESS: amqpAddress.value.trim(),
      BASYX_EVENTING_AMQP_SINK_ID: 'amqp',
      BASYX_EVENTING_AMQP_USERNAME: deployBroker ? 'basyx' : amqpUsername.value.trim(),
      BASYX_EVENTING_AMQP_PASSWORD: deployBroker ? 'basyx-demo' : amqpPassword.value,
    });
  }

  const managedKeys = [
    'BASYX_EVENTING_SINKS',
    'BASYX_EVENTING_FEED_MAX_AGE_DAYS',
    'BASYX_EVENTING_FEED_HARD_DELETE_GRACE_DAYS',
    'BASYX_EVENTING_FEED_MAX_PAGE_SIZE',
    'BASYX_EVENTING_MQTT_BROKER',
    'BASYX_EVENTING_MQTT_CLIENT_ID',
    'BASYX_EVENTING_MQTT_SINK_ID',
    'BASYX_EVENTING_MQTT_QOS',
    'BASYX_EVENTING_MQTT_RETAINED',
    'BASYX_EVENTING_KAFKA_BROKERS',
    'BASYX_EVENTING_KAFKA_TOPIC',
    'BASYX_EVENTING_KAFKA_CLIENT_ID',
    'BASYX_EVENTING_KAFKA_SINK_ID',
    'BASYX_EVENTING_KAFKA_TLS_ENABLED',
    'BASYX_EVENTING_AMQP_BROKER',
    'BASYX_EVENTING_AMQP_ADDRESS',
    'BASYX_EVENTING_AMQP_SINK_ID',
    'BASYX_EVENTING_AMQP_USERNAME',
    'BASYX_EVENTING_AMQP_PASSWORD',
  ];
  appStore.updateServiceEnvironment(
    'aas-environment',
    values,
    managedKeys.filter(key => !(key in values))
  );
  updateOptionalServices(
    deployBroker ? localBrokerServices(sink.value, kafkaTopic.value.trim() || 'basyx.events') : {},
    BROKER_SERVICE_NAMES
  );
  for (const dependency of ['mqtt', 'kafka-init', 'rabbitmq']) {
    setServiceDependency(
      'aas-environment',
      dependency,
      deployBroker &&
        dependency ===
          (sink.value === 'kafka' ? 'kafka-init' : sink.value === 'amqp' ? 'rabbitmq' : 'mqtt'),
      dependency === 'kafka-init'
        ? 'service_completed_successfully'
        : dependency === 'rabbitmq'
          ? 'service_healthy'
          : 'service_started'
    );
  }
  appStore.updateMQTT(sink.value === 'mqtt');
}

function goNext(): void {
  if (!brokerSettingsComplete.value) return;
  applySettings();
  navigateTo('/get-started/behaviour/time-series');
}

function resetToDefaults(): void {
  feedEnabled.value = false;
  feedMaxAgeDays.value = 30;
  feedGraceDays.value = 10;
  sink.value = 'none';
  topicPrefix.value = 'basyx';
  mqttBroker.value = 'mqtt://mqtt:1883';
  mqttClientId.value = 'basyx-aas-environment';
  mqttQos.value = 1;
  mqttRetained.value = false;
  kafkaBrokers.value = 'kafka:19092';
  kafkaTopic.value = 'basyx.events';
  kafkaClientId.value = 'basyx';
  kafkaTls.value = false;
  amqpBroker.value = 'amqp://rabbitmq:5672';
  amqpAddress.value = '/queues/basyx.events';
  amqpUsername.value = 'basyx';
  amqpPassword.value = 'basyx-demo';
  applySettings();
}

watch(compose, syncFromCompose, { immediate: true });
</script>
