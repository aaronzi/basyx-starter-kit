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

The home page and wizard introduction also have direct language links such as `/de` and
`/de/get-started/introduction`. The URL selects the language for that visit without changing
your saved choice. Unprefixed links continue to use your saved choice or browser language.

The interface uses Vuetify's locale support. Add messages to [the English catalogue](i18n/locales/en.json)
and the corresponding files in [i18n/locales](i18n/locales). Run `pnpm test:unit` to check keys and placeholders.

## Search and sharing

The sitemap lists the home page and introduction in each language. These pages link to each
translation with `hreflang` and use English as the fallback. The remaining wizard steps require
configuration context. They, the German legal notices and any URL with a `cfg` query parameter
use `noindex`. Crawlers can read that instruction because `robots.txt` allows access.
Shared URLs remain accessible to anyone with the link.

Canonical links, social previews, `/robots.txt` and `/sitemap.xml` use `https://basyx.org`.
For a deployment on a different domain, set `NUXT_PUBLIC_SITE_URL` to its public origin.

The [social cards](public/social) use the BaSyx icon and the `home.preview` and `intro.preview`
messages. When changing these messages, update the matching 1200 × 630 JPEGs. To preview
the [card template](assets/social-card.html) locally, run `python3 -m http.server --bind 127.0.0.1`
in the project root and open `http://127.0.0.1:8000/assets/social-card.html?lang=de&page=setup`.
Use `page=home` for the home page and the catalogue filename without `.json` for `lang`.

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

### Lighthouse

Use the production build and an installed Chrome or Chromium browser. Set `CHROME_PATH`
to its executable if Chrome Launcher cannot find it. Start the server in one terminal.

```bash
pnpm build
HOST=127.0.0.1 PORT=3000 node .output/server/index.mjs
```

In another terminal, run the same sample as CI or save the full matrix as CSV.

```bash
pnpm lighthouse --smoke
pnpm lighthouse > /tmp/starter-lighthouse.csv
```

The sample covers home, a German introduction, branding, time series, additional services
and the privacy notice on both devices. The full audit reads the page files and language list. It runs
each case three times by default. Use `RUNS=2` for two passes or `PORT` to select
another local server. Plan for 768 navigations with the defaults.

The full audit requires median Performance ≥95. The sample warns below 95 on mobile
and enforces the [hosted runner budgets](docs/lighthouse.md#hosted-ci) to account
for CPU variation. Desktop still requires 95. Both require Accessibility and Best
Practices 100 and SEO 100 on public pages. For private wizard steps and legal notices the script
requires the `is-crawlable` failure and rejects any other scored SEO failure. It checks
the wizard redirect and flags analytics before consent, eager editor workers or a
second catalog fetch during hydration.
See the [lab results](docs/lighthouse.md) for coverage, measurements and exceptions.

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
