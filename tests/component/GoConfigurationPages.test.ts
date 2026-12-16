// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { type DOMWrapper, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { vi } from 'vitest';
import { defineComponent, nextTick } from 'vue';
import DataLinkPage from '@/pages/get-started/behaviour/datalink.vue';
import EventingPage from '@/pages/get-started/behaviour/eventing.vue';
import HistoryPage from '@/pages/get-started/behaviour/history.vue';
import RuntimePage from '@/pages/get-started/behaviour/runtime.vue';
import AccessControlPage from '@/pages/get-started/deployment/access-control.vue';
import ObservabilityPage from '@/pages/get-started/deployment/observability.vue';
import { useAppStore } from '@/stores/app';
import { decodeConfigHash, encodeConfigHash } from '@/utils/configPersistence';
import { readServiceEnvironment } from '@/utils/dockerEnvironment';

vi.stubGlobal('useSeoMeta', vi.fn());
vi.stubGlobal('navigateTo', vi.fn());

const InputStub = defineComponent({
  props: {
    modelValue: { type: [String, Number], default: '' },
    label: { type: String, default: '' },
  },
  emits: ['update:modelValue'],
  template:
    '<input :data-label="label" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />',
});

const NumberStub = defineComponent({
  props: {
    modelValue: { type: [String, Number], default: 0 },
    label: { type: String, default: '' },
  },
  emits: ['update:modelValue'],
  template:
    '<input :data-label="label" :value="modelValue" @input="$emit(\'update:modelValue\', Number($event.target.value))" />',
});

const ComboboxStub = defineComponent({
  props: {
    modelValue: { type: Array, default: () => [] },
    label: { type: String, default: '' },
    errorMessages: { type: Array, default: () => [] },
  },
  emits: ['update:modelValue'],
  template:
    '<div><input :data-label="label" :value="modelValue.join(\',\')" @input="$emit(\'update:modelValue\', $event.target.value.split(\',\'))" /><span v-for="message in errorMessages" :key="message">{{ message }}</span></div>',
});

const SwitchStub = defineComponent({
  props: { modelValue: { type: Boolean, default: false }, label: { type: String, default: '' } },
  emits: ['update:modelValue'],
  template:
    '<input type="checkbox" :data-label="label" :checked="modelValue" @change="$emit(\'update:modelValue\', $event.target.checked)" />',
});

const globalStubs = {
  'v-container': { template: '<div><slot /></div>' },
  'v-breadcrumbs': { template: '<div />' },
  'v-alert': { template: '<div><slot /></div>' },
  'v-row': { template: '<div><slot /></div>' },
  'v-col': { template: '<div><slot /></div>' },
  'v-divider': { template: '<hr />' },
  'v-expansion-panels': { template: '<div><slot /></div>' },
  'v-expansion-panel': { template: '<section><slot /></section>' },
  'v-expansion-panel-text': { template: '<div><slot /></div>' },
  'v-expansion-panel-title': { template: '<div><slot /></div>' },
  'v-chip': { template: '<span><slot /></span>' },
  'v-text-field': InputStub,
  'v-textarea': InputStub,
  SchemaJsonEditor: InputStub,
  'v-file-input': InputStub,
  'v-select': InputStub,
  'v-combobox': ComboboxStub,
  'v-number-input': NumberStub,
  'v-switch': SwitchStub,
  'v-btn': { template: '<button @click="$emit(\'click\')"><slot /></button>' },
  'v-card-actions': { template: '<div><slot /></div>' },
  'v-spacer': { template: '<span />' },
};

function environment(): Record<string, string> {
  const store = useAppStore();
  return readServiceEnvironment(store.getDockerComposeConfig?.value);
}

function applyButton(wrapper: VueWrapper, label: string): DOMWrapper<Element> | undefined {
  return wrapper.findAll('button').find(button => button.text().includes(label));
}

describe('BaSyx Go configuration pages', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    useAppStore().initializeStarterDefaults();
    vi.mocked(navigateTo).mockClear();
  });

  it('writes runtime and API settings to the AAS Environment', async () => {
    const wrapper = mount(RuntimePage, { global: { stubs: globalStubs } });

    await wrapper.find('input[data-label="SERVER_READ_TIMEOUT_SECONDS"]').setValue('900');
    await wrapper.find('input[data-label="Maximum upload size (MiB)"]').setValue('256');
    await wrapper
      .find('input[data-label="Delegated operation response limit (MiB)"]')
      .setValue('8');
    await applyButton(wrapper, 'Apply Runtime Settings')?.trigger('click');
    await nextTick();

    expect(environment().SERVER_READ_TIMEOUT_SECONDS).toBe('900');
    expect(environment().GENERAL_UPLOADMAXSIZEBYTES).toBe(String(256 * 1024 * 1024));
    expect(environment().GENERAL_DELEGATEDOPERATIONRESPONSEMAXSIZEBYTES).toBe(
      String(8 * 1024 * 1024)
    );
    expect(environment().CORS_ALLOWCREDENTIALS).toBe('true');
  });

  it('writes pagination limits and keeps the maximum at or above the default', async () => {
    expect(environment().SERVER_PAGINATION_DEFAULT_LIMIT).toBe('100');
    expect(environment().SERVER_PAGINATION_MAX_LIMIT).toBe('1000');

    const wrapper = mount(RuntimePage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Default page size"]').setValue('50');
    await wrapper.find('input[data-label="Maximum page size"]').setValue('20');
    await applyButton(wrapper, 'Apply Runtime Settings')?.trigger('click');
    await nextTick();

    expect(environment().SERVER_PAGINATION_DEFAULT_LIMIT).toBe('50');
    expect(environment().SERVER_PAGINATION_MAX_LIMIT).toBe('50');
  });

  it('drops the removed Event Feed maximum page size when applying eventing settings', async () => {
    useAppStore().updateServiceEnvironment('aas-environment', {
      BASYX_EVENTING_FEED_MAX_PAGE_SIZE: '25',
    });

    const wrapper = mount(EventingPage, { global: { stubs: globalStubs } });
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    await nextTick();

    expect(environment().BASYX_EVENTING_FEED_MAX_PAGE_SIZE).toBeUndefined();
  });

  it('restores and resets the delegated operation response limit', async () => {
    expect(environment().GENERAL_DELEGATEDOPERATIONRESPONSEMAXSIZEBYTES).toBe('1048576');
    useAppStore().updateServiceEnvironment('aas-environment', {
      GENERAL_DELEGATEDOPERATIONRESPONSEMAXSIZEBYTES: String(4 * 1024 * 1024),
    });

    const wrapper = mount(RuntimePage, { global: { stubs: globalStubs } });
    expect(
      (
        wrapper.find('input[data-label="Delegated operation response limit (MiB)"]')
          .element as HTMLInputElement
      ).value
    ).toBe('4');

    await applyButton(wrapper, 'Reset To Defaults')?.trigger('click');
    expect(environment().GENERAL_DELEGATEDOPERATIONRESPONSEMAXSIZEBYTES).toBe('1048576');
  });

  it('applies pending runtime changes when advancing to the next page', async () => {
    const wrapper = mount(RuntimePage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="SERVER_READ_TIMEOUT_SECONDS"]').setValue('720');
    await applyButton(wrapper, 'Next')?.trigger('click');

    expect(environment().SERVER_READ_TIMEOUT_SECONDS).toBe('720');
    expect(navigateTo).toHaveBeenCalledWith('/get-started/behaviour/persistence');
  });

  it('enables audit history with a guarded PostgreSQL history store', async () => {
    const wrapper = mount(HistoryPage, { global: { stubs: globalStubs } });

    await wrapper.find('input[data-label="BASYX_HISTORY_MODE"]').setValue('audit');
    await wrapper
      .find('input[data-label="BASYX_HISTORY_IMMUTABILITY"]')
      .setValue('postgres_guarded');
    await wrapper.find('input[data-label="BASYX_AUDIT_IDENTITY_MODE"]').setValue('extended');
    await applyButton(wrapper, 'Apply History Settings')?.trigger('click');
    await nextTick();

    expect(environment().BASYX_HISTORY_MODE).toBe('audit');
    expect(environment().BASYX_HISTORY_IMMUTABILITY).toBe('postgres_guarded');
    expect(environment().BASYX_AUDIT_IDENTITY_MODE).toBe('extended');
  });

  it('configures MQTT CloudEvent publication', async () => {
    const wrapper = mount(EventingPage, { global: { stubs: globalStubs } });

    await wrapper.find('input[data-label="Event sink"]').setValue('mqtt');
    await nextTick();
    await wrapper.find('input[data-label="MQTT broker URL"]').setValue('mqtt://events:1883');
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    await nextTick();

    expect(environment().BASYX_EVENTING_ENABLED).toBe('true');
    expect(environment().BASYX_EVENTING_SINKS).toBe('mqtt');
    expect(environment().BASYX_EVENTING_MQTT_BROKER).toBe('mqtt://events:1883');
  });

  it('enables eventing for the REST feed without enabling the outbox', async () => {
    const wrapper = mount(EventingPage, { global: { stubs: globalStubs } });

    await wrapper.find('input[data-label="Enable the REST event feed"]').setValue(true);
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    await nextTick();

    expect(environment().BASYX_EVENTING_ENABLED).toBe('true');
    expect(environment().BASYX_EVENTING_OUTBOX_ENABLED).toBe('false');
    expect(environment().BASYX_EVENTING_FEED_ENABLED).toBe('true');
  });

  it('resets all broker settings instead of retaining the previous destination', async () => {
    const wrapper = mount(EventingPage, { global: { stubs: globalStubs } });

    await wrapper.find('input[data-label="Event sink"]').setValue('mqtt');
    await nextTick();
    await wrapper.find('input[data-label="MQTT broker URL"]').setValue('mqtt://old-events:1883');
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Reset To Defaults'))
      ?.trigger('click');
    await nextTick();

    expect(environment().BASYX_EVENTING_ENABLED).toBe('false');
    expect(environment().BASYX_EVENTING_MQTT_BROKER).toBeUndefined();

    await wrapper.find('input[data-label="Event sink"]').setValue('mqtt');
    await nextTick();
    expect(
      (wrapper.find('input[data-label="MQTT broker URL"]').element as HTMLInputElement).value
    ).toBe('mqtt://mqtt:1883');
  });

  it('configures structured logs and OTLP export', async () => {
    const wrapper = mount(ObservabilityPage, { global: { stubs: globalStubs } });

    await wrapper.find('input[data-label="LOGGING_FORMAT"]').setValue('json');
    await wrapper.find('input[data-label="OTEL_TRACES_EXPORTER"]').setValue('otlp');
    await nextTick();
    await wrapper
      .find('input[data-label="OTEL_EXPORTER_OTLP_ENDPOINT"]')
      .setValue('http://collector:4318');
    await applyButton(wrapper, 'Apply Observability Settings')?.trigger('click');
    await nextTick();

    expect(environment().LOGGING_FORMAT).toBe('json');
    expect(environment().OTEL_TRACES_EXPORTER).toBe('otlp');
    expect(environment().OTEL_EXPORTER_OTLP_ENDPOINT).toBe('http://collector:4318');
  });

  it('adds a matching local MQTT service and removes it in expert external mode', async () => {
    const wrapper = mount(EventingPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Event sink"]').setValue('mqtt');
    await nextTick();
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    await nextTick();
    let services = (
      useAppStore().getDockerComposeConfig?.value as { services: Record<string, unknown> }
    ).services;
    expect(services.mqtt).toBeDefined();
    expect(environment().BASYX_EVENTING_MQTT_BROKER).toBe('mqtt://mqtt:1883');

    await wrapper.find('input[data-label="Include a local broker container"]').setValue(false);
    await wrapper.find('input[data-label="MQTT broker URL"]').setValue('mqtt://external:1883');
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    await nextTick();
    services = (
      useAppStore().getDockerComposeConfig?.value as { services: Record<string, unknown> }
    ).services;
    expect(services.mqtt).toBeUndefined();
    expect(environment().BASYX_EVENTING_MQTT_BROKER).toBe('mqtt://external:1883');

    await wrapper.find('input[data-label="Include a local broker container"]').setValue(true);
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    expect(environment().BASYX_EVENTING_MQTT_BROKER).toBe('mqtt://mqtt:1883');
  });

  it('requires a redacted external AMQP password before applying or advancing', async () => {
    const store = useAppStore();
    store.updateServiceEnvironment('aas-environment', {
      BASYX_EVENTING_ENABLED: 'true',
      BASYX_EVENTING_SINKS: 'amqp',
      BASYX_EVENTING_AMQP_BROKER: 'amqp://external:5672',
      BASYX_EVENTING_AMQP_ADDRESS: '/queues/events',
      BASYX_EVENTING_AMQP_USERNAME: 'external-user',
      BASYX_EVENTING_AMQP_PASSWORD: 'external-secret',
    });
    const encoded = encodeConfigHash({
      route: '/get-started/behaviour/eventing',
      state: store.createSerializableSnapshot(),
    });
    store.reset();
    store.initializeStarterDefaults();
    store.applySerializableSnapshot(decodeConfigHash(encoded).payload?.state);

    const wrapper = mount(EventingPage, { global: { stubs: globalStubs } });
    await nextTick();
    expect(
      (wrapper.find('input[data-label="AMQP password"]').element as HTMLInputElement).value
    ).toBe('');
    expect(applyButton(wrapper, 'Apply Eventing Settings')?.attributes('disabled')).toBeDefined();
    expect(applyButton(wrapper, 'Next')?.attributes('disabled')).toBeDefined();

    await wrapper.find('input[data-label="AMQP password"]').setValue('new-secret');
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    expect(environment().BASYX_EVENTING_AMQP_PASSWORD).toBe('new-secret');
  });

  it('clears local AMQP credentials when switching to an external broker', async () => {
    let wrapper = mount(EventingPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Event sink"]').setValue('amqp');
    await applyButton(wrapper, 'Apply Eventing Settings')?.trigger('click');
    wrapper.unmount();
    wrapper = mount(EventingPage, { global: { stubs: globalStubs } });
    await nextTick();
    expect(
      (wrapper.find('input[data-label="AMQP password"]').element as HTMLInputElement).value
    ).toBe('basyx-demo');

    await wrapper.find('input[data-label="Include a local broker container"]').setValue(false);
    expect(
      (wrapper.find('input[data-label="AMQP broker URL"]').element as HTMLInputElement).value
    ).toBe('');
    expect(
      (wrapper.find('input[data-label="AMQP username"]').element as HTMLInputElement).value
    ).toBe('');
    expect(
      (wrapper.find('input[data-label="AMQP password"]').element as HTMLInputElement).value
    ).toBe('');

    await wrapper.find('input[data-label="Include a local broker container"]').setValue(true);
    expect(
      (wrapper.find('input[data-label="AMQP broker URL"]').element as HTMLInputElement).value
    ).toBe('amqp://rabbitmq:5672');
    expect(
      (wrapper.find('input[data-label="AMQP password"]').element as HTMLInputElement).value
    ).toBe('basyx-demo');
  });

  it('adds the local telemetry stack and supports an external collector', async () => {
    const wrapper = mount(ObservabilityPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="OTEL_TRACES_EXPORTER"]').setValue('otlp');
    await applyButton(wrapper, 'Apply Observability Settings')?.trigger('click');
    await nextTick();
    let services = (
      useAppStore().getDockerComposeConfig?.value as { services: Record<string, unknown> }
    ).services;
    expect(services['otel-collector']).toBeDefined();
    expect(services.prometheus).toBeDefined();
    expect(services.tempo).toBeDefined();

    await wrapper
      .find('input[data-label="Include local observability containers"]')
      .setValue(false);
    await wrapper
      .find('input[data-label="OTEL_EXPORTER_OTLP_ENDPOINT"]')
      .setValue('https://otel.example.test:4318');
    await applyButton(wrapper, 'Apply Observability Settings')?.trigger('click');
    await nextTick();
    services = (
      useAppStore().getDockerComposeConfig?.value as { services: Record<string, unknown> }
    ).services;
    expect(services['otel-collector']).toBeUndefined();
    expect(environment().OTEL_EXPORTER_OTLP_ENDPOINT).toBe('https://otel.example.test:4318');
  });

  it('keeps an external OTLP endpoint when another exporter is enabled', async () => {
    const wrapper = mount(ObservabilityPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="OTEL_TRACES_EXPORTER"]').setValue('otlp');
    await nextTick();
    await wrapper
      .find('input[data-label="Include local observability containers"]')
      .setValue(false);
    await wrapper
      .find('input[data-label="OTEL_EXPORTER_OTLP_ENDPOINT"]')
      .setValue('https://external-otel.example.test:4318');
    await wrapper.find('input[data-label="OTEL_METRICS_EXPORTER"]').setValue('otlp');
    await applyButton(wrapper, 'Apply Observability Settings')?.trigger('click');

    expect(environment().OTEL_EXPORTER_OTLP_ENDPOINT).toBe(
      'https://external-otel.example.test:4318'
    );
    const services = (
      useAppStore().getDockerComposeConfig?.value as { services: Record<string, unknown> }
    ).services;
    expect(services['otel-collector']).toBeUndefined();
  });

  it('adds local log collection when structured logging is selected', async () => {
    const wrapper = mount(ObservabilityPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="LOGGING_FORMAT"]').setValue('json');
    await applyButton(wrapper, 'Apply Observability Settings')?.trigger('click');
    await nextTick();
    const services = (
      useAppStore().getDockerComposeConfig?.value as { services: Record<string, unknown> }
    ).services;
    expect(services.loki).toBeDefined();
    expect(services.alloy).toBeDefined();
    expect(services.grafana).toBeDefined();
    expect(environment().LOGGING_FORMAT).toBe('json');
  });

  it('packages local Keycloak configuration or keeps an external OIDC connection', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await nextTick();
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    let services = (
      useAppStore().getDockerComposeConfig?.value as { services: Record<string, unknown> }
    ).services;
    expect(services.keycloak).toBeDefined();
    expect(services.keycloak).toMatchObject({
      networks: { default: { aliases: ['keycloak.localhost'] } },
    });
    expect(services['aas-environment']).not.toMatchObject({
      extra_hosts: ['keycloak.localhost:host-gateway'],
    });
    expect(environment().ABAC_ENABLED).toBe('true');
    expect(environment().ABAC_MODELPATH).toBe('/security_env/access-rules.json');

    await wrapper.find('input[data-label="Include local Keycloak container"]').setValue(false);
    await wrapper
      .find('input[data-label="OIDC issuer URL"]')
      .setValue('https://identity.example.test/realms/basyx');
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    services = (
      useAppStore().getDockerComposeConfig?.value as { services: Record<string, unknown> }
    ).services;
    expect(services.keycloak).toBeUndefined();
    expect(environment().ABAC_ENABLED).toBe('true');
    const infra = useAppStore().getBasyxInfraConfig?.value as {
      infrastructures: { infra1: { security: { config: { issuer: string } } } };
    };
    expect(infra.infrastructures.infra1.security.config.issuer).toBe(
      'https://identity.example.test/realms/basyx'
    );
  });

  it('applies access control before finalizing and keeps trust-list customizations for an external issuer', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await nextTick();
    await wrapper.find('input[data-label="Include local Keycloak container"]').setValue(false);
    const trustList = [
      {
        issuer: 'http://keycloak.localhost:8080/realms/basyx',
        audience: 'discovery-service',
        scopes: ['custom-scope'],
      },
    ];
    await wrapper
      .find('input[data-label="OIDC trust-list JSON"]')
      .setValue(JSON.stringify(trustList));
    await wrapper
      .find('input[data-label="OIDC issuer URL"]')
      .setValue('https://id.example.test/realms/basyx');
    await applyButton(wrapper, 'Finalize')?.trigger('click');

    const store = useAppStore();
    expect(environment().ABAC_ENABLED).toBe('true');
    expect(JSON.parse(store.trustListJson)).toEqual([
      { ...trustList[0], issuer: 'https://id.example.test/realms/basyx' },
    ]);
    expect(navigateTo).toHaveBeenCalledWith('/get-started/download');
  });

  it('moves the legacy audience to basyx-aas-environment when the trust list uses the local Keycloak', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await nextTick();
    await wrapper.find('input[data-label="Include local Keycloak container"]').setValue(false);
    const trustList = [
      {
        issuer: 'https://id.example.test/realms/basyx',
        audience: 'discovery-service',
        scopes: ['custom-scope'],
      },
    ];
    await wrapper
      .find('input[data-label="OIDC trust-list JSON"]')
      .setValue(JSON.stringify(trustList));
    await wrapper
      .find('input[data-label="OIDC issuer URL"]')
      .setValue('http://keycloak.localhost:8080/realms/basyx');
    await applyButton(wrapper, 'Finalize')?.trigger('click');

    expect(JSON.parse(useAppStore().trustListJson)).toEqual([
      {
        ...trustList[0],
        issuer: 'http://keycloak.localhost:8080/realms/basyx',
        audience: 'basyx-aas-environment',
      },
    ]);
  });

  it('clears the applied notice after edits and blocks invalid access policies at Finalize', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    expect(wrapper.text()).toContain('Access control settings applied.');

    await wrapper.find('input[data-label="Access policy JSON"]').setValue('{');
    await nextTick();
    expect(wrapper.text()).not.toContain('Access control settings applied.');
    await applyButton(wrapper, 'Finalize')?.trigger('click');
    expect(navigateTo).not.toHaveBeenCalled();
  });

  it('configures ReBAC with the local Keycloak administrator group and removes it again', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await wrapper.find('input[data-label="Enable resource sharing (ReBAC)"]').setValue(true);
    await nextTick();
    await wrapper.find('input[data-label="ReBAC subject claim"]').setValue('oid');
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    expect(environment()).toMatchObject({
      REBAC_ENABLED: 'true',
      REBAC_SUBJECT_CLAIM: 'oid',
      REBAC_GROUP_CLAIM: 'groups',
      REBAC_ADMINISTRATORS: 'http://keycloak.localhost:8080/realms/basyx|group:basyx-admins',
    });

    await wrapper.find('input[data-label="Enable resource sharing (ReBAC)"]').setValue(false);
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    expect(environment().REBAC_ENABLED).toBeUndefined();
    expect(environment().REBAC_ADMINISTRATORS).toBeUndefined();
  });

  it('moves the generated ReBAC administrator to the selected issuer', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await wrapper.find('input[data-label="Include local Keycloak container"]').setValue(false);
    await wrapper
      .find('input[data-label="OIDC issuer URL"]')
      .setValue('https://id.example.test/realms/basyx');
    await wrapper.find('input[data-label="Enable resource sharing (ReBAC)"]').setValue(true);
    await nextTick();
    await wrapper.find('input[data-label="Include local Keycloak container"]').setValue(true);
    await nextTick();
    await applyButton(wrapper, 'Finalize')?.trigger('click');
    expect(environment().REBAC_ADMINISTRATORS).toBe(
      'http://keycloak.localhost:8080/realms/basyx|group:basyx-admins'
    );

    await wrapper
      .find('input[data-label="ReBAC administrators"]')
      .setValue('http://keycloak.localhost:8080/realms/basyx|group:operators');
    await wrapper.find('input[data-label="Include local Keycloak container"]').setValue(false);
    await wrapper
      .find('input[data-label="OIDC issuer URL"]')
      .setValue('https://id.example.test/realms/basyx');
    await nextTick();
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    expect(environment().REBAC_ADMINISTRATORS).toBe(
      'http://keycloak.localhost:8080/realms/basyx|group:operators'
    );
  });

  it('enables the experimental MCP endpoint with writes off by default', async () => {
    const wrapper = mount(RuntimePage, { global: { stubs: globalStubs } });
    expect(wrapper.text()).toContain('Experimental');
    expect(environment()).toMatchObject({ MCP_ENABLED: 'false', MCP_WRITESENABLED: 'false' });

    await wrapper.find('input[data-label="Enable MCP endpoint"]').setValue(true);
    await applyButton(wrapper, 'Apply Runtime Settings')?.trigger('click');
    await nextTick();
    expect(environment()).toMatchObject({ MCP_ENABLED: 'true', MCP_WRITESENABLED: 'false' });
    expect(wrapper.text()).toContain(
      'claude mcp add --transport http basyx http://localhost:8082/mcp'
    );
    expect(wrapper.text()).toContain('codex mcp add basyx --url http://localhost:8082/mcp');

    await wrapper.find('input[data-label="Offer MCP write tools"]').setValue(true);
    await applyButton(wrapper, 'Apply Runtime Settings')?.trigger('click');
    await nextTick();
    expect(environment().MCP_WRITESENABLED).toBe('true');

    await wrapper.find('input[data-label="Enable MCP endpoint"]').setValue(false);
    await applyButton(wrapper, 'Apply Runtime Settings')?.trigger('click');
    await nextTick();
    expect(environment()).toMatchObject({ MCP_ENABLED: 'false', MCP_WRITESENABLED: 'false' });
  });

  it('moves the local Keycloak to HTTPS for MCP sign-in and back when MCP is disabled', async () => {
    const runtime = mount(RuntimePage, { global: { stubs: globalStubs } });
    await runtime.find('input[data-label="Enable MCP endpoint"]').setValue(true);
    await applyButton(runtime, 'Apply Runtime Settings')?.trigger('click');
    await nextTick();

    const accessControl = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await accessControl.find('input[data-label="Enable access control"]').setValue(true);
    await accessControl.find('input[data-label="Enable resource sharing (ReBAC)"]').setValue(true);
    await nextTick();
    expect(accessControl.text()).toContain('https://keycloak.localhost:8443/realms/basyx');
    await applyButton(accessControl, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();

    const store = useAppStore();
    const services = (): Record<string, { environment?: Record<string, string> }> =>
      (store.getDockerComposeConfig?.value as { services: Record<string, never> }).services;
    const infraIssuer = (): string =>
      (
        store.getBasyxInfraConfig?.value as {
          infrastructures: { infra1: { security: { config: { issuer: string } } } };
        }
      ).infrastructures.infra1.security.config.issuer;
    expect(services()['keycloak-certificate']).toBeDefined();
    expect(services().keycloak?.environment?.KC_HOSTNAME).toBe('https://keycloak.localhost:8443');
    expect(JSON.parse(store.trustListJson)[0]).toMatchObject({
      issuer: 'https://keycloak.localhost:8443/realms/basyx',
      discoveryUrl: 'http://keycloak.localhost:8080/realms/basyx/.well-known/openid-configuration',
      audience: 'basyx-aas-environment',
    });
    expect(infraIssuer()).toBe('https://keycloak.localhost:8443/realms/basyx');
    expect(environment().REBAC_ADMINISTRATORS).toBe(
      'https://keycloak.localhost:8443/realms/basyx|group:basyx-admins'
    );

    await runtime.find('input[data-label="Enable MCP endpoint"]').setValue(false);
    await applyButton(runtime, 'Apply Runtime Settings')?.trigger('click');
    await nextTick();
    expect(services()['keycloak-certificate']).toBeUndefined();
    expect(services().keycloak?.environment?.KC_HOSTNAME).toBe('keycloak.localhost');
    expect(JSON.parse(store.trustListJson)[0].issuer).toBe(
      'http://keycloak.localhost:8080/realms/basyx'
    );
    expect(JSON.parse(store.trustListJson)[0].discoveryUrl).toBeUndefined();
    expect(infraIssuer()).toBe('http://keycloak.localhost:8080/realms/basyx');
    expect(environment().REBAC_ADMINISTRATORS).toBe(
      'http://keycloak.localhost:8080/realms/basyx|group:basyx-admins'
    );
  });

  it('drops the local discovery URL when MCP uses an external identity provider', async () => {
    useAppStore().updateServiceEnvironment('aas-environment', { MCP_ENABLED: 'true' });
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await wrapper.find('input[data-label="Include local Keycloak container"]').setValue(false);
    await wrapper
      .find('input[data-label="OIDC issuer URL"]')
      .setValue('https://id.example.test/realms/basyx');
    await nextTick();
    expect(wrapper.text()).toContain('dynamic client registration');
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    const services = (useAppStore().getDockerComposeConfig?.value as { services: object }).services;
    expect(services).not.toHaveProperty('keycloak');
    expect(services).not.toHaveProperty('keycloak-certificate');
    expect(JSON.parse(useAppStore().trustListJson)).toEqual([
      {
        issuer: 'https://id.example.test/realms/basyx',
        audience: 'basyx-aas-environment',
        scopes: ['email', 'profile'],
      },
    ]);
  });

  it('keeps a custom local Keycloak port when access control is applied again', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    const store = useAppStore();
    store.setContainerPort('keycloak', 9080);
    await nextTick();
    expect(
      (wrapper.find('input[data-label="OIDC issuer URL"]').element as HTMLInputElement).value
    ).toBe('http://keycloak.localhost:9080/realms/basyx');

    await wrapper.find('input[data-label="Enable resource sharing (ReBAC)"]').setValue(true);
    await nextTick();
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    const keycloak = (
      store.getDockerComposeConfig?.value as {
        services: { keycloak: { ports: string[]; environment: Record<string, string> } };
      }
    ).services.keycloak;
    expect(keycloak.ports).toEqual(['127.0.0.1:9080:8080']);
    expect(keycloak.environment.KC_HOSTNAME).toBe('http://keycloak.localhost:9080');
    expect(JSON.parse(store.trustListJson)[0].issuer).toBe(
      'http://keycloak.localhost:9080/realms/basyx'
    );
    expect(environment().REBAC_ADMINISTRATORS).toBe(
      'http://keycloak.localhost:9080/realms/basyx|group:basyx-admins'
    );
  });

  it('removes ReBAC when access control is disabled', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await wrapper.find('input[data-label="Enable resource sharing (ReBAC)"]').setValue(true);
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    expect(environment().REBAC_ENABLED).toBe('true');

    await wrapper.find('input[data-label="Enable access control"]').setValue(false);
    await applyButton(wrapper, 'Apply Access Control Settings')?.trigger('click');
    await nextTick();
    expect(environment().ABAC_ENABLED).toBe('false');
    expect(environment().REBAC_ENABLED).toBeUndefined();
  });

  it('blocks invalid ReBAC administrators', async () => {
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await wrapper.find('input[data-label="Enable resource sharing (ReBAC)"]').setValue(true);
    await wrapper.find('input[data-label="ReBAC administrators"]').setValue('alice');
    await applyButton(wrapper, 'Finalize')?.trigger('click');
    expect(navigateTo).not.toHaveBeenCalled();
    expect(environment().REBAC_ENABLED).toBeUndefined();
  });

  it('adds DataLink as a core service and keeps its allowlist in shared links', async () => {
    const store = useAppStore();
    const wrapper = mount(DataLinkPage, { global: { stubs: globalStubs } });
    await nextTick();
    expect(wrapper.find('input[data-label="Allowed assets"]').exists()).toBe(false);

    await wrapper.find('input[data-label="Connect assets with DataLink"]').setValue(true);
    expect(
      (store.getDockerComposeConfig?.value as { services: Record<string, { image?: string }> })
        .services.datalink?.image
    ).toBe('eclipsebasyx/datalink:latest');
    expect(wrapper.text()).toContain('every minute');
    expect(
      store.getBasyxConfig.find(item => item.id === 'comp-datalink')?.children.map(item => item.id)
    ).toEqual(['ovw-datalink-summary', 'cfg-datalink']);
    await wrapper
      .find('input[data-label="Allowed assets"]')
      .setValue('192.168.0.0/16, plc.local:4840,http://plc');
    expect(store.getDataLinkAllowlist).toEqual(['192.168.0.0/16', 'plc.local:4840']);
    expect(wrapper.text()).toContain('http://plc: not a network');
    await wrapper.find('input[data-label="Allowed assets"]').setValue('192.168.0.0/16');

    const encoded = encodeConfigHash({
      route: '/get-started/behaviour/datalink',
      state: store.createSerializableSnapshot(),
    });
    store.reset();
    store.initializeStarterDefaults();
    store.applySerializableSnapshot(decodeConfigHash(encoded).payload?.state);
    expect(store.getDataLinkAllowlist).toEqual(['192.168.0.0/16']);
    const restored = mount(DataLinkPage, { global: { stubs: globalStubs } });
    await nextTick();
    await restored.find('input[data-label="Connect assets with DataLink"]').setValue(false);
    expect(
      (store.getDockerComposeConfig?.value as { services: Record<string, unknown> }).services
        .datalink
    ).toBeUndefined();
    expect(store.getBasyxConfig.some(item => item.id === 'comp-datalink')).toBe(false);
  });

  it('keeps a changed DataLink port when DataLink is turned off and on', async () => {
    const store = useAppStore();
    const wrapper = mount(DataLinkPage, { global: { stubs: globalStubs } });
    const toggle = wrapper.find('input[data-label="Connect assets with DataLink"]');
    await toggle.setValue(true);
    store.setContainerPort('datalink', 9100);
    await toggle.setValue(false);
    await toggle.setValue(true);
    expect(
      (store.getDockerComposeConfig?.value as { services: Record<string, { ports: string[] }> })
        .services.datalink!.ports
    ).toEqual(['127.0.0.1:9100:8081']);
  });

  it('warns on the access control step that DataLink calls the AAS Environment as its own client', async () => {
    const page = mount(DataLinkPage, { global: { stubs: globalStubs } });
    await page.find('input[data-label="Connect assets with DataLink"]').setValue(true);
    const wrapper = mount(AccessControlPage, { global: { stubs: globalStubs } });
    expect(wrapper.text()).not.toContain('DataLink calls the AAS Environment as its own client');
    await wrapper.find('input[data-label="Enable access control"]').setValue(true);
    await nextTick();
    expect(wrapper.text()).toContain('DataLink calls the AAS Environment as its own client');
  });
});
