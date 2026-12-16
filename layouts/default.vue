<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

<template>
  <v-layout class="flex-column" style="padding-bottom: var(--wizard-actions-height, 0px)">
    <AppBar />

    <v-main>
      <slot name="consent" />
      <NuxtPage />
    </v-main>

    <AppFooter />
  </v-layout>
</template>
