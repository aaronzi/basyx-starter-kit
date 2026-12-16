// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

export const wizardSteps = [
  { group: 'nav.gettingStarted', title: 'nav.introduction', path: '/get-started/introduction' },
  { title: 'nav.application', path: '/get-started/application' },
  { group: 'nav.behaviour', title: 'nav.runtime', path: '/get-started/behaviour/runtime' },
  { title: 'nav.persistence', path: '/get-started/behaviour/persistence' },
  { title: 'nav.history', path: '/get-started/behaviour/history' },
  { title: 'nav.eventing', path: '/get-started/behaviour/eventing' },
  { title: 'nav.timeSeries', path: '/get-started/behaviour/time-series' },
  { title: 'nav.datalink', path: '/get-started/behaviour/datalink' },
  { group: 'nav.visualisation', title: 'nav.ui', path: '/get-started/visualization/ui' },
  { title: 'nav.branding', path: '/get-started/visualization/corporate-design' },
  {
    group: 'nav.deployment',
    title: 'nav.integration',
    path: '/get-started/deployment/integration',
  },
  { title: 'nav.services', path: '/get-started/deployment/additional-services' },
  { title: 'nav.containers', path: '/get-started/deployment/container-config' },
  { title: 'nav.observability', path: '/get-started/deployment/observability' },
  { title: 'nav.access', path: '/get-started/deployment/access-control' },
  { group: 'nav.download', title: 'nav.downloadBasyx', path: '/get-started/download' },
] as const;

export { basePath as normalizeWizardPath } from '../i18n/routes';
