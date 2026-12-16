<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

# BaSyx AAS Starter Kit

This repository contains the source code for the BaSyx Starter Kit (Website). The site can be found at [https://basyx.org](https://basyx.org).

## Use Case

The AAS Starter Kit is a frontend only web application used to create a BaSyx setup.
This setup can be downloaded as a zip file and contains all necessary files to start the BaSyx infrastructure.
This includes a Docker Compose file, UI infrastructure configuration and optional Asset
Administration Shell (AAS) files. The generated runtime uses the combined BaSyx Go AAS Environment,
the BaSyx Go Configuration Service and PostgreSQL.

## How to use

Just follow the instructions on the website. It asks relevant questions to determine what services are needed and how to tailor them to your need. After the configuration is done, you can download the setup folder as a zip file.
Make sure that you have Docker installed on your machine. If not, you can download it from [the Docker Website](https://www.docker.com/products/docker-desktop).

The guided process covers BaSyx Go runtime and API limits, PostgreSQL, history and audit settings,
eventing, logging, OpenTelemetry, UI integration and container settings. External dependencies such
as an OpenTelemetry Collector, an event broker or an S3-compatible evidence store are referenced by
the generated configuration but are not deployed by the Starter Kit.

## Interface language

The Starter Kit uses the first supported language in your browser preferences and falls back
to English. Use the translation icon in the app bar to choose English, German, French, Spanish,
Simplified Chinese, Japanese or Dutch. Select **Browser language** to follow the browser again.

A manual choice is saved in a cookie for one year. It stays out of shared configuration links
and generated files. The original German legal notices are unchanged.

The interface uses Vuetify's locale support. Add messages to [the English catalogue](i18n/locales/en.json)
and the corresponding files in [i18n/locales](i18n/locales). Run `pnpm test:unit` to check keys and placeholders.

## Local Development

Use Node.js 24 and the pnpm version pinned in [package.json](package.json).

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

## Testing

The project uses Vitest for unit, component and integration tests.

Run test suites:

```bash
pnpm test
pnpm test:unit
pnpm test:component
pnpm test:integration
pnpm test:coverage
pnpm typecheck
```

## Shareable Configuration Links

The starter kit persists configuration in the URL query so setups are reload-safe, shareable, and
SSR can render the restored state directly.

- Query key: `cfg`
- Format: `?cfg=v1.<compressed-payload>`
- Payload includes:
  - current `/get-started/...` route
  - serializable setup state

Behavior:

- Reload restores current wizard progress.
- Opening a shared link restores the exact wizard page and configuration.
- Legacy `#cfg=v1...` links are migrated to `?cfg=v1...` on first client load.
- Unknown keys are ignored and missing values fall back to defaults.
- Unsupported payload versions soft-fail without breaking the app.

Security/data handling:

- Sensitive keys (for example passwords/tokens/secrets/private-key-like fields) are stripped before URL encoding.
- File uploads/binary objects are never put into the URL payload.

## Contributing

See the [contributing guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md).
Please [report security vulnerabilities privately](SECURITY.md).

## License

The Starter Kit is available under the [MIT License](LICENSE).
See [NOTICE.md](NOTICE.md) for third-party content and [REUSE.toml](REUSE.toml) for file-specific licenses.
