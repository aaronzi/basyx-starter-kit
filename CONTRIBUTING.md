<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

# Contributing to the Eclipse BaSyx Starter Kit

Please follow our [code of conduct](CODE_OF_CONDUCT.md). Use
[GitHub issues](https://github.com/eclipse-basyx/basyx-starter-kit/issues) to report bugs or discuss changes.
For vulnerabilities, follow the [private reporting instructions](SECURITY.md).

## Before your first contribution

Sign the [Eclipse Contributor Agreement](https://www.eclipse.org/legal/eca/) and use the same
email address for your Git commits so the Eclipse Foundation can verify your contribution.

## Local development

Follow the [local development instructions](README.md#local-development) to install
the pinned dependencies and start the Nuxt development server.

## Licensing

Follow [REUSE](https://reuse.software/). For new project code, use the year of creation and the
comment syntax of the file. A TypeScript header looks like this.

```ts
// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT
```

For JSON, images and files that tools regenerate, add an entry in [REUSE.toml](REUSE.toml).
Preserve third-party notices and licenses. Document the source and license of new third-party
content and runtime dependencies in [NOTICE.md](NOTICE.md).

## Pull requests

Add tests for changed behavior. Install the [REUSE tool](https://reuse.readthedocs.io/en/stable/readme.html#install)
and run the same checks as CI.

```sh
pnpm format:check
pnpm lint:check
pnpm test
pnpm typecheck
pnpm build
reuse lint
```

Open a pull request against `main`. Describe the change, link any related issue and include
the steps you used to test it. For changes to generated setups, include the relevant wizard
options so reviewers can reproduce the result.
