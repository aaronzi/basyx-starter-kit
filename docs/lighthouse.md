<!--
SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors

SPDX-License-Identifier: MIT
-->

# Lighthouse lab results

[Before and after by language, path and device](lighthouse.csv) · [Run the audit](../README.md#lighthouse)

## Results

The table shows medians across the 128 cases for each device, before → after.

| Device  | Performance | Accessibility | Best Practices | LCP (ms)      | TBT (ms)    | CLS           | Transfer (KiB) |
| ------- | ----------- | ------------- | -------------- | ------------- | ----------- | ------------- | -------------- |
| Mobile  | 68 → 99     | 96.5 → 100    | 100 → 100      | 5,106 → 1,657 | 63.5 → 64.5 | 0.000 → 0.000 | 2,571 → 494    |
| Desktop | 96.5 → 100  | 93 → 100      | 100 → 100      | 967 → 410     | 0 → 0       | 0.032 → 0.000 | 2,591 → 503    |

All 256 cases met the category targets after the change. Performance reached
100 in 140 cases. The lowest median was 96 on mobile and 99 on desktop.
Seven individual mobile readings out of the 532 revised measurements across
both devices fell below 95. Five had a slower simulated first paint and two
had more main-thread blocking. Mobile TBT barely changed overall. The largest
improvement was the reduction in bytes needed for first paint.

Accessibility and Best Practices reached 100 in every case. All 32 indexable
cases scored 100 for SEO before and after the change. The 28 Spanish wizard
cases affected by the breadcrumb improved from 61 to 69.

## Coverage

The 256 cases cover 128 language and path combinations on mobile and desktop.

- Home and the introduction have seven localized URLs each. The two unprefixed entry
  points also run with English browser preferences.
- The remaining 14 wizard steps use the same path for all seven languages. The two
  legal pages keep German body text and document language while the surrounding
  interface changes language.
- The runner checks that `/get-started` redirects to `/get-started/introduction`.
  It uses default wizard settings without a saved preference or consent. No shared
  configurations or personal data belong in the audit inputs.

Only home and the introduction are indexable. Lighthouse gives the other 224 cases
69 for SEO because of `noindex, follow`. Changing this would expose configuration
steps and legal notices to search results. The sample checks for that exclusion
and reports other failures separately. For example, the Spanish breadcrumb
“Empezar” also failed the descriptive link audit before the change.
[SEO tests](../tests/unit/seo.test.ts) cover shared URLs, which must also stay out
of the index.

## Hosted CI

The [first GitHub run](https://github.com/eclipse-basyx/basyx-starter-kit/actions/runs/49818406644)
scored 100 on desktop. Mobile medians were 95 on home, 94 on introduction, 88 on
Corporate Design, 95 on time series, 93 on Additional Services and 97 on privacy.
Mobile LCP stayed below two seconds. Blocking time reached a median of 419 ms
on Corporate Design, where two interactive color pickers mount after hydration.
This is a remaining performance gap on slower CPUs.

The [next runner](https://github.com/eclipse-basyx/basyx-starter-kit/actions/runs/49820446681)
measured 89, 87, 81, 89, 86 and 93 respectively on mobile. Corporate Design
still painted in 1.81 s but median blocking time rose to 684 ms. The two builds
differed in how they handle returning visitors and legacy links. Neither
condition applied to the clean sessions measured here.

The sample warns on mobile scores below 95. To allow for differences in runner
CPU speed, it gates on median mobile LCP (2,500 ms), CLS (0.1), transfer (650 KiB)
and TBT (1,000 ms). The TBT limit catches severe regressions while allowing for
the observed CPU variation. It is not a user experience target. Desktop and the
full audit require 95. Accessibility, Best Practices and indexing checks apply
on every run.

## Method

The baseline is `9cabbc0b`. Both versions used the Nuxt production server on loopback,
Node 24.20.0, Lighthouse 13.8.0 and Chromium Headless Shell 160.0.8195.19 on macOS
arm64. The mobile preset and the desktop dense 4G preset use simulated throttling.
The browser language and Accept-Language header matched each case. Each navigation
used Lighthouse's default storage reset.

The CSV records individual Performance readings in order, separated by `|`, and
per-case medians for the four scores, paint times, total blocking time, layout
shift and transferred KiB. The table uses the rounded values in the CSV. Each build had two passes. A third reading was added
when Performance varied by at least five points or either revised score fell below 95. The service catalog initially rendered after hydration, leaving Simplified Chinese
at 84 on mobile in all three readings. After switching that step to server rendering,
we repeated all 14 Additional Services cases three times on the revised build and
used those scores for that step. The other routes retain their full-matrix measurements.
The comparison covers 538 baseline and 532 revised navigations. The matrix
predates the review fixes for legacy consent cookies, hash links and keyboard
access to help. We checked those fixes in Chromium, repeated the smaller sample
and separately checked the Runtime and Eventing help buttons.

Two readings use the midpoint. Three isolated Chrome processes per build ran
the main passes concurrently. Host load can affect timing. The checked-in runner
uses serial measurements and defaults to three readings for every case.

These are lab results. Largest Contentful Paint (LCP) and Cumulative Layout Shift
(CLS) describe a cold navigation. Total Blocking Time (TBT) measures long tasks
during loading. It cannot establish Interaction to Next Paint (INP). No field
percentiles or real-user Core Web Vitals were collected.

## What changed

- The Additional Services page now renders the public catalog on the server.
  Simplified Chinese mobile LCP went from 4.4 s in the first iteration to 1.8 s.
  Browser architecture detection and restoration of selected services remain client-side.
- The production server serves precompressed static assets. Vuetify uses the SVG
  paths in [the icon list](../utils/icons.ts), eliminating the icon font and its
  stylesheet. Add new named icons to that list. A test checks the names in source.
- Monaco, its workers and ZIP generation load on demand. All language catalogs
  remain bundled for instant switching while offline. Analytics waits for consent.
- CSS reserves space for the desktop sidebars and logos before hydration.
  The branding form reserves room while its client-side color pickers load.
- Links, form hints, tooltips and wizard navigation now have stronger contrast,
  descriptive labels or corrected semantics.
