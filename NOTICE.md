<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

# Notices for Eclipse BaSyx Starter Kit

The [Eclipse BaSyx project](https://projects.eclipse.org/projects/dt.basyx) develops and maintains the Starter Kit.

## Trademarks

Eclipse BaSyx is a trademark of the Eclipse Foundation. Other trademarks belong to their respective owners.

## Copyright and source code

The authors or their employers hold the copyright in their contributions. See the
[Starter Kit repository](https://github.com/eclipse-basyx/basyx-starter-kit) for the source code and contribution history.

## Declared project license

The Starter Kit is available under the [MIT License](LICENSE). File headers and [REUSE.toml](REUSE.toml)
identify the copyright holders and licenses for individual files.

## Third-party content

### Files in this repository

- [Access rules schema](schemas/access-rules.schema.json). The Industrial Digital Twin Association e.V. (IDTA)
  publishes the [AAS query and access rules schema](https://github.com/admin-shell-io/aas-specs-security)
  under [CC BY 4.0](LICENSES/CC-BY-4.0.txt). The Starter Kit reformats the
  [BaSyx AAS Web UI version](https://github.com/eclipse-basyx/basyx-aas-web-ui/blob/042e5efd4f3cc5d2664844d2dfa13faac87180bc/aas-web-ui/src/pages/modules/queryLanguage/query-language.schema.json).
  The editor [adapts the schema at runtime](utils/accessSchemas.ts) for BaSyx Go access policies.
- [AAS Suite Community](https://github.com/meta-level-public/aas-suite-community/tree/a4a67c1e84a7de50361f24aa0e63a752dc11ba41),
  copyright 2024 Meta-Level Software AG, [MIT](assets/aas-suite/LICENSE). The
  [service catalogue](public/third-party-services.yaml), [Keycloak realm and startup script](assets/aas-suite)
  adapt the Community deployment. Downloads that include AAS Suite also include its license.
- The footer displays the logos of Hochschule für Technik und Wirtschaft Berlin (HTW Berlin)
  and Fraunhofer-Gesellschaft zur Förderung der angewandten Forschung e.V. (Fraunhofer IESE).
  See the [terms for the partner logos](LICENSES/LicenseRef-UsedWithPermission.txt).

### Application dependencies

The Starter Kit uses the following packages. [pnpm-lock.yaml](pnpm-lock.yaml) records the exact
versions and transitive dependencies.

| Package                                                           | License                                    |
| ----------------------------------------------------------------- | ------------------------------------------ |
| [@iarna/toml](https://github.com/iarna/iarna-toml)                | ISC                                        |
| [@mdi/font](https://github.com/Templarian/MaterialDesign-Webfont) | Apache-2.0 for the fonts, MIT for the code |
| [ajv](https://github.com/ajv-validator/ajv)                       | MIT                                        |
| [h3](https://github.com/h3js/h3)                                  | MIT                                        |
| [js-yaml](https://github.com/nodeca/js-yaml)                      | MIT                                        |
| [jszip](https://github.com/Stuk/jszip)                            | MIT OR GPL-3.0-or-later                    |
| [lz-string](https://github.com/pieroxy/lz-string)                 | MIT                                        |
| [monaco-editor](https://github.com/microsoft/monaco-editor)       | MIT                                        |
| [nuxt](https://github.com/nuxt/nuxt)                              | MIT                                        |
| [nuxt-gtag](https://github.com/johannschopplich/nuxt-gtag)        | MIT                                        |
| [pinia and @pinia/nuxt](https://github.com/vuejs/pinia)           | MIT                                        |
| [vue and @vue/compiler-sfc](https://github.com/vuejs/core)        | MIT                                        |
| [vue-router](https://github.com/vuejs/router)                     | MIT                                        |
| [vuetify](https://github.com/vuetifyjs/vuetify)                   | MIT                                        |
