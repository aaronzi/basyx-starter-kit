// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

export default defineNuxtPlugin(app => {
  // Legacy path-scoped consent cookies can shadow a newer site-wide refusal.
  const consent = useCookie<'granted' | 'denied'>('starter-consent', {
    maxAge: 31536000,
    path: '/',
  });
  const { initialize, gtag } = useGtag();

  if (!import.meta.server) {
    watch(
      consent,
      value => {
        if (value === 'granted') app.runWithContext(() => initialize());
        else if (value !== 'denied') return;
        gtag('consent', 'update', {
          ad_storage: value,
          analytics_storage: value,
          ad_user_data: value,
          ad_personalization: value,
        });
      },
      { immediate: true }
    );
  }
  return { provide: { consent } };
});
