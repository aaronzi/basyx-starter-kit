// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import * as yaml from 'js-yaml';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import {
  addDataLinkAssets,
  createDataLinkConfig,
  dataLinkService,
  isAllowlistEntry,
} from '@/utils/dataLinkAssets';

const config = (
  environment: Record<string, string>,
  allowlist: string[] = []
): Record<string, unknown> =>
  yaml.load(createDataLinkConfig(environment, allowlist)) as Record<string, unknown>;

describe('BaSyx DataLink', () => {
  it('reads the AAS Environment and rescans without the event feed', () => {
    expect(config({ SERVER_PORT: '8082' })).toEqual({
      aas: { submodelRepository: 'http://aas-environment:8082' },
      events: { source: 'none', resync: '1m' },
      admin: { token: { file: '/etc/datalink/admin-token' } },
      allowlist: [],
    });
  });

  it('keeps the optional DataLink 0.5.0 examples commented and valid', () => {
    const file = createDataLinkConfig({}, []);
    const examples = file
      .split('\n')
      .filter(line => /^# (opcua:|freshness:|outputPolicy:| {2})/.test(line))
      .map(line => line.slice(2))
      .join('\n');
    expect(yaml.load(examples)).toEqual({
      opcua: { queueSize: 4 },
      freshness: { 'urn:example:aimc#0': { Temperature: { maxSilence: '10s' } } },
      outputPolicy: { 'urn:example:aimc#0': { TemperatureC: { requireGood: true } } },
    });
    expect(file).toContain('data-quality.md#datalink-deployment');
  });

  it('follows the event feed under the context path', () => {
    const base = 'http://aas-environment:9000/basyx';
    expect(
      config({
        SERVER_PORT: '9000',
        SERVER_CONTEXTPATH: '/basyx/',
        BASYX_EVENTING_FEED_ENABLED: 'true',
      })
    ).toMatchObject({
      aas: { submodelRepository: base },
      events: { source: 'feed', feed: { url: base } },
    });
  });

  it('writes ranges and addresses as strings and host names as host entries', () => {
    expect(
      config({}, [
        '192.168.0.0/16',
        'plc.local:4840',
        'gateway',
        '10.0.0.7:502',
        '[fd00::1]:4840',
        'fd00::/8',
      ]).allowlist
    ).toEqual([
      '192.168.0.0/16',
      { host: 'plc.local', ports: [4840] },
      { host: 'gateway' },
      { host: '10.0.0.7', ports: [502] },
      { host: 'fd00::1', ports: [4840] },
      'fd00::/8',
    ]);
  });

  it('bundles the configuration and a fresh token, and explains the admin API', async () => {
    const zip = new JSZip();
    const readme = addDataLinkAssets(
      zip,
      { datalink: { ...dataLinkService(), ports: ['127.0.0.1:9100:8081'] } },
      { SERVER_PORT: '8082' },
      ['192.168.0.0/16']
    );

    expect(dataLinkService().volumes).toEqual(['./datalink:/etc/datalink:ro']);
    expect(
      (
        yaml.load((await zip.file('datalink/datalink.yaml')?.async('string')) || '') as {
          allowlist: unknown;
        }
      ).allowlist
    ).toEqual(['192.168.0.0/16']);
    expect(await zip.file('datalink/admin-token')?.async('string')).toMatch(/^[0-9a-f]{64}$/);
    expect(readme).toContain('http://localhost:9100/mappings');
    expect(readme).not.toContain('access control');
    expect(zip.file('datalink/client-secret')).toBeNull();
    expect(
      addDataLinkAssets(new JSZip(), { datalink: dataLinkService() }, { ABAC_ENABLED: 'true' }, [])
    ).toContain('client credentials grant');
    expect(addDataLinkAssets(new JSZip(), {}, {}, [])).toBe('');
  });

  it('signs in to the local Keycloak with the client secret of the download', async () => {
    const zip = new JSZip();
    const readme = addDataLinkAssets(
      zip,
      { datalink: dataLinkService() },
      { ABAC_ENABLED: 'true' },
      [],
      'client-secret-value'
    );
    expect(await zip.file('datalink/client-secret')?.async('string')).toBe('client-secret-value');
    const config = yaml.load((await zip.file('datalink/datalink.yaml')?.async('string')) || '');
    expect(config).toMatchObject({
      aas: {
        submodelRepository: 'http://aas-environment:8082',
        auth: {
          oidc: {
            tokenUrl: 'http://keycloak.localhost:8080/realms/basyx/protocol/openid-connect/token',
            clientId: 'datalink',
            clientSecret: { file: '/etc/datalink/client-secret' },
          },
        },
      },
    });
    expect(readme).toContain('signs in to the local Keycloak');
    expect(dataLinkService()).toMatchObject({
      image: 'eclipsebasyx/datalink:latest',
      pull_policy: 'always',
    });
  });

  it.each([
    '192.168.0.0/16',
    '10.0.0.5',
    'plc.local',
    'plc.local:4840',
    'host.docker.internal',
    '10.0.0.7:502',
    'fd00::1',
    'fd00::/8',
    '[fd00::1]:4840',
  ])('accepts %s', entry => expect(isAllowlistEntry(entry)).toBe(true));

  it.each([
    '999.1.1.1',
    '10.0.0.0/33',
    'plc.local:70000',
    'plc.local:0',
    'http://plc.local',
    'plc_local',
    'a:b:c',
    '-plc',
    '010.0.0.0/8',
    '192.168.001.1',
    '10.0.0.0/08',
  ])('refuses %s', entry => expect(isAllowlistEntry(entry)).toBe(false));
});
