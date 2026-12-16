<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <!-- VFooter must register with the layout during setup when app mode changes. -->
  <v-footer
    :key="mdAndUp ? 'fixed' : 'inline'"
    :height="mdAndUp ? 40 : 44"
    :app="mdAndUp"
    class="flex-grow-0 justify-center justify-md-space-between pa-0 px-md-4"
    color="footer"
  >
    <div class="footer-links d-flex h-100">
      <!-- BaSyx Old Website -->
      <a
        href="https://eclipse.dev/basyx/"
        target="_blank"
        :title="t('links.website')"
        class="d-flex align-center justify-center"
      >
        <img src="@/assets/Icon_BaSyx.svg" width="24" height="24" :alt="t('links.icon')" />
      </a>

      <!-- Footer Links -->
      <v-btn
        icon="mdi-email"
        size="small"
        variant="plain"
        href="mailto:basyx-dev@eclipse.org"
        :aria-label="t('links.email')"
      />
      <v-btn
        icon="mdi-github"
        size="small"
        variant="plain"
        href="https://github.com/eclipse-basyx"
        target="_blank"
        :aria-label="t('links.github')"
      />
      <v-btn
        icon="mdi-docker"
        size="small"
        variant="plain"
        href="https://hub.docker.com/u/eclipsebasyx"
        target="_blank"
        :aria-label="t('links.docker')"
      />
      <v-btn
        icon="mdi-book-open-variant"
        size="small"
        variant="plain"
        href="https://wiki.basyx.org/"
        target="_blank"
        :aria-label="t('links.docs')"
      />
      <v-btn
        icon="mdi-cookie"
        size="small"
        variant="plain"
        :aria-label="t('links.cookies')"
        @click="cookieDialog = true"
      />
      <v-btn
        icon="mdi-card-account-details-outline"
        size="small"
        variant="plain"
        to="/impressum"
        :aria-label="t('links.imprint')"
      />
      <v-btn
        icon="mdi-shield-account-outline"
        size="small"
        variant="plain"
        to="/datenschutz"
        :aria-label="t('links.privacy')"
      />
    </div>

    <div v-if="lgAndUp" class="text-caption text-footerText">
      &copy; {{ new Date().getFullYear() }}
      <span class="d-none d-sm-inline-block">Eclipse BaSyx™</span>
      —
      <a
        class="text-decoration-none on-surface"
        href="https://opensource.org/licenses/mit-license.php"
        rel="noopener noreferrer"
        target="_blank"
      >
        {{ t('links.license') }}
      </a>
      <span class="mx-1">·</span>
      <NuxtLink class="text-decoration-none on-surface" to="/impressum">{{
        t('links.imprintTitle')
      }}</NuxtLink>
      <span class="mx-1">·</span>
      <NuxtLink class="text-decoration-none on-surface" to="/datenschutz">{{
        t('links.privacyTitle')
      }}</NuxtLink>
    </div>

    <div class="d-none d-md-flex align-center ga-6">
      <!-- IESE Logo -->
      <a
        href="https://www.iese.fraunhofer.de/"
        target="_blank"
        title="Fraunhofer IESE"
        class="d-flex align-center"
      >
        <img
          v-if="isDarkTheme"
          src="@/assets/Logo_IESE_Dark.svg"
          width="87.67"
          height="25"
          :alt="t('links.ieseLogo')"
        />
        <img
          v-else
          src="@/assets/Logo_IESE_Light.svg"
          width="87.67"
          height="25"
          :alt="t('links.ieseLogo')"
        />
      </a>
      <!-- HTW Logo -->
      <a
        href="https://www.htw-berlin.de/"
        target="_blank"
        title="HTW Berlin"
        class="d-flex align-center"
      >
        <img
          v-if="isDarkTheme"
          src="@/assets/Logo_HTW_Dark.svg"
          width="130"
          height="16.36"
          :alt="t('links.htwLogo')"
        />
        <img
          v-else
          src="@/assets/Logo_HTW_Light.svg"
          width="130"
          height="16.36"
          :alt="t('links.htwLogo')"
        />
      </a>
    </div>
  </v-footer>
  <!-- Cookie Dialog -->
  <v-dialog
    v-model="cookieDialog"
    :aria-label="t('consent.policy')"
    width="640"
    :fullscreen="xs"
    scrollable
  >
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between text-wrap text-break ga-2">
        <span class="text-header">{{ t('consent.policy') }}</span>
        <v-btn
          icon="mdi-close"
          :aria-label="t('common.close')"
          variant="plain"
          @click="cookieDialog = false"
        />
      </v-card-title>
      <v-divider />
      <v-card-text>
        <div class="text-normalText">{{ t('consent.analytics') }}</div>
        <div class="text-normalText">{{ t('consent.change') }}</div>
        <v-divider class="mt-3 mb-2" />
        <v-row align="center" class="my-0">
          <v-col cols="12" sm="6">
            <v-switch
              v-model="consent"
              hide-details
              class="mr-2"
              :label="
                indeterminate
                  ? t('consent.unset')
                  : currentConsent
                    ? t('consent.accepted')
                    : t('consent.denied')
              "
              :indeterminate="indeterminate"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-btn
              block
              min-height="44"
              class="px-2 text-wrap"
              variant="tonal"
              @click="updateConsent()"
              >{{ t('consent.update') }}</v-btn
            >
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useDisplay, useTheme } from 'vuetify';
import { useTranslations } from '@/i18n/language';

const t = useTranslations();

defineOptions({
  name: 'AppFooter',
});

const theme = useTheme();
const { lgAndUp, mdAndUp, xs } = useDisplay();

const cookieDialog = ref(false);
const currentConsent = ref(false);
const consent = ref(true);
const indeterminate = ref(false);

const isDarkTheme = computed(() => theme.global.current.value.dark);

function getCookieStatus(): void {
  const consentCookie = useCookie('consent', { maxAge: 31536000 }); // 1 year
  if (consentCookie.value === 'granted') {
    consent.value = true;
    currentConsent.value = true;
    indeterminate.value = false;
  } else if (consentCookie.value === 'denied') {
    consent.value = false;
    currentConsent.value = false;
    indeterminate.value = false;
  } else {
    indeterminate.value = true;
  }
}

function updateConsent(): void {
  const { gtag } = useGtag();
  if (typeof gtag !== 'function') {
    return;
  }

  if (!consent.value) {
    gtag('consent', 'update', {
      ad_storage: 'denied',
      analytics_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    document.cookie = 'consent=denied; max-age=31536000'; // 1 year
    currentConsent.value = false;
  } else {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      analytics_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
    document.cookie = 'consent=granted; max-age=31536000'; // 1 year
    currentConsent.value = true;
  }
}

onMounted(() => {
  getCookieStatus();
});

watch(cookieDialog, newValue => {
  if (newValue) {
    getCookieStatus();
  }
});
</script>

<style scoped>
.footer-links {
  max-width: 100%;
}

.footer-links > * {
  flex-shrink: 1;
  width: 44px;
  height: 100%;
}
</style>
