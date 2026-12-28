// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import type { ComposeService } from '@/utils/optionalServices';
import type JSZip from 'jszip';
import * as yaml from 'js-yaml';
import { publishedPort } from '@/utils/composePorts';
import { envBoolean } from '@/utils/dockerEnvironment';
import {
  DATALINK_CLIENT_ID,
  LOCAL_KEYCLOAK_AUDIENCE,
  LOCAL_KEYCLOAK_ISSUER,
} from '@/utils/securitySetup';

export const DATALINK_IMAGE = 'eclipsebasyx/datalink:latest';

/** The Compose service; its settings live in datalink/, written at download. */
export function dataLinkService(): ComposeService {
  return {
    image: DATALINK_IMAGE,
    pull_policy: 'always',
    command: ['-config', '/etc/datalink/datalink.yaml'],
    ports: ['127.0.0.1:8095:8081'],
    volumes: ['./datalink:/etc/datalink:ro'],
    // Lets DataLink reach simulators on the host as host.docker.internal on Linux too.
    extra_hosts: ['host.docker.internal:host-gateway'],
    depends_on: { 'aas-environment': { condition: 'service_started' } },
    restart: 'unless-stopped',
  };
}

// No ranges: Docker's default address pools (172.17.0.0/16 to 172.31.0.0/16, then
// 192.168.0.0/16) hold the stack's own network, which a range would open to DataLink.
export const ALLOWLIST_SUGGESTIONS = ['host.docker.internal'];

const HOST_NAME =
  /^(?=.{1,253}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i;

function isIpv4(text: string): boolean {
  const parts = text.split('.');
  return (
    parts.length === 4 &&
    parts.every(part => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255)
  );
}

function isIpv6(text: string): boolean {
  if (!text.includes(':') || !/^[\da-f:.]+$/i.test(text)) return false;
  try {
    return new URL(`http://[${text}]/`).hostname.length > 2;
  } catch {
    return false;
  }
}

function isPort(text: string | undefined): boolean {
  return (
    text === undefined || (/^\d{1,5}$/.test(text) && Number(text) >= 1 && Number(text) <= 65535)
  );
}

/** Whether DataLink accepts the entry: a range, an IP address, or a host with an optional port. */
export function isAllowlistEntry(text: string): boolean {
  // DataLink parses with Go's netip, which refuses leading zeros.
  const range = text.match(/^([^/]+)\/(0|[1-9]\d{0,2})$/);
  if (range) {
    const bits = Number(range[2]);
    return (isIpv4(range[1]!) && bits <= 32) || (isIpv6(range[1]!) && bits <= 128);
  }
  if (isIpv6(text)) return true;
  const bracketed = text.match(/^\[([^\]]+)\]:(\d+)$/);
  if (bracketed) return isIpv6(bracketed[1]!) && isPort(bracketed[2]);
  const [host = '', port, extra] = text.split(':');
  if (extra !== undefined || !isPort(port)) return false;
  return /^[\d.]+$/.test(host) ? isIpv4(host) : HOST_NAME.test(host);
}

// DataLink takes ranges and addresses as strings, and host names as {host, ports}.
function allowlistEntry(text: string): string | { host: string; ports?: number[] } {
  const withPort = text.match(/^(?:\[([^\]]+)\]|([^:/]+)):(\d+)$/);
  if (withPort) return { host: (withPort[1] ?? withPort[2])!, ports: [Number(withPort[3])] };
  return /^[\d./]+$|:/.test(text) ? text : { host: text };
}

/** DataLink's configuration, from the AAS Environment's settings at download time. */
export function createDataLinkConfig(
  aasEnvironment: Record<string, string>,
  allowlist: readonly string[],
  localKeycloak = false
): string {
  const contextPath = (aasEnvironment.SERVER_CONTEXTPATH || '').replace(/\/+$/, '');
  const base = `http://aas-environment:${aasEnvironment.SERVER_PORT || '8082'}${contextPath}`;
  const config = {
    aas: {
      submodelRepository: base,
      // Keycloak's HTTP port inside the stack; it issues tokens the trust list accepts.
      ...(localKeycloak && {
        auth: {
          oidc: {
            tokenUrl: `${LOCAL_KEYCLOAK_ISSUER}/protocol/openid-connect/token`,
            clientId: DATALINK_CLIENT_ID,
            clientSecret: { file: '/etc/datalink/client-secret' },
          },
        },
      }),
    },
    // Without the feed, a resync finds new and changed AIMC submodels within a minute.
    events: envBoolean(aasEnvironment.BASYX_EVENTING_FEED_ENABLED)
      ? { source: 'feed', feed: { url: base } }
      : { source: 'none', resync: '1m' },
    admin: { token: { file: '/etc/datalink/admin-token' } },
    allowlist: allowlist.map(allowlistEntry),
  };
  return (
    '# Eclipse BaSyx DataLink: https://github.com/eclipse-basyx/basyx-datalink\n' +
    '# allowlist: networks (CIDR), IP addresses and {host, ports} DataLink may connect to.\n' +
    '# An empty list denies all. Run `docker compose restart datalink` after a change.\n' +
    yaml.dump(config) +
    `
# Optional settings for DataLink 0.5.0 or later. Uncomment only what you need.
# Request four changes per OPC UA monitored item. The server may revise this.
# opcua:
#   queueSize: 4

# Replace the mapping ID, source and sink with yours. The index starts at 0.
# Use maxSilence for periodic readings. A change-only signal can stay quiet while healthy.
# freshness:
#   "urn:example:aimc#0":
#     Temperature: {maxSilence: 10s}

# Only OPC UA supplies native quality. This check blocks unknown quality too.
# outputPolicy:
#   "urn:example:aimc#0":
#     TemperatureC: {requireGood: true}

# dataQuality copies readings. Protect the copy before enabling publication.
# https://github.com/eclipse-basyx/basyx-datalink/blob/v0.5.0/docs/data-quality.md#datalink-deployment
`
  );
}

export function addDataLinkAssets(
  zip: JSZip,
  services: Record<string, ComposeService>,
  aasEnvironment: Record<string, string>,
  allowlist: readonly string[],
  clientSecret?: string
): string {
  const datalink = services.datalink as (ComposeService & { ports?: unknown[] }) | undefined;
  if (!datalink) return '';
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte =>
    byte.toString(16).padStart(2, '0')
  ).join('');
  zip.file(
    'datalink/datalink.yaml',
    createDataLinkConfig(aasEnvironment, allowlist, Boolean(clientSecret))
  );
  zip.file('datalink/admin-token', token);
  if (clientSecret) zip.file('datalink/client-secret', clientSecret);
  const port = datalink.ports?.map(publishedPort).find(Boolean) ?? 8095;
  return `\n## Eclipse BaSyx DataLink\n\nDataLink reads the AIMC submodels in the AAS Environment and keeps the mapped submodel values in sync with the assets. It connects only to the assets under \`allowlist\` in \`datalink/datalink.yaml\`. The admin API at http://localhost:${port} takes the token in \`datalink/admin-token\`:\n\n\`\`\`bash\ncurl -H "Authorization: Bearer $(cat datalink/admin-token)" http://localhost:${port}/mappings\n\`\`\`\n${envBoolean(aasEnvironment.ABAC_ENABLED) ? dataLinkAccessReadme(Boolean(clientSecret)) : ''}`;
}

function dataLinkAccessReadme(localKeycloak: boolean): string {
  const rules =
    'The default access rules let tokens with the claim `role` set to `datalink` read submodels, shells and the event feed and change submodel values. Keep these rules if you change `security_env/access-rules.json`. The AAS Environment reads that file only while its database has no rules, unless `ABAC_POLICY_FILE_IMPORT` is `always`; with the database of an earlier setup, start it once with `ABAC_POLICY_FILE_IMPORT=always`, which replaces the stored rules.';
  if (localKeycloak) {
    return `\nWith access control, DataLink signs in to the local Keycloak as the client \`${DATALINK_CLIENT_ID}\` with the secret in \`datalink/client-secret\`. ${rules} Keycloak adds the client and its secret only when it creates the \`basyx\` realm. With the Keycloak database of an earlier setup, recreate the database, or set the client's secret in Keycloak to the one in \`datalink/client-secret\`. If the client is missing, add it as a confidential client with service accounts, an audience mapper for \`${LOCAL_KEYCLOAK_AUDIENCE}\` and a hardcoded claim \`role\` set to \`datalink\`.\n`;
  }
  return `\nWith access control, DataLink needs a client of your identity provider to call the AAS Environment. Register a confidential client with the client credentials grant. Its tokens must carry the audience and scopes from \`security_env/trustlist.json\` and the claim \`role\` set to \`datalink\`. ${rules} Save the client secret in \`datalink/client-secret\` and add \`auth\` under \`aas\` in \`datalink/datalink.yaml\`:\n\n\`\`\`yaml\naas:\n  auth:\n    oidc:\n      tokenUrl: https://idp.example.com/token # the token endpoint of your identity provider\n      clientId: datalink\n      clientSecret:\n        file: /etc/datalink/client-secret\n\`\`\`\n`;
}
