// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktop from 'lighthouse/core/config/desktop-config.js';
import assert from 'node:assert/strict';
import { globSync } from 'node:fs';
import { sep } from 'node:path';
import {
  basePath,
  introduction,
  languageCodes,
  localizedPath,
  publicPaths,
} from '../i18n/routes.ts';

const origin = 'http://127.0.0.1:' + (process.env.PORT || 3000);
const smoke = process.argv.includes('--smoke');
const runs = Number(process.env.RUNS || 3);
assert(Number.isInteger(runs) && runs > 0);
const redirect = await fetch(origin + '/get-started', { redirect: 'manual' });
assert.equal(redirect.status, 302);
assert.equal(redirect.headers.get('location'), introduction);

const pages = globSync('pages/**/*.vue')
  .map(file => file.split(sep).join('/').slice('pages'.length, -'.vue'.length))
  .filter(path => !['/get-started', '/index'].includes(path))
  .sort();
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const metrics = [
  'first-contentful-paint',
  'largest-contentful-paint',
  'total-blocking-time',
  'cumulative-layout-shift',
  'total-byte-weight',
];
const sample = [
  '/en',
  '/de' + introduction,
  '/get-started/visualization/corporate-design',
  '/get-started/behaviour/time-series',
  '/get-started/deployment/additional-services',
  '/datenschutz',
];

process.stdout.write(
  'language,path,device,run,performance,accessibility,bestPractices,seo,FCP_ms,LCP_ms,TBT_ms,CLS,KiB,failedAudits\n'
);
for (const language of smoke ? ['en'] : languageCodes) {
  const paths = smoke
    ? sample
    : ['/', ...pages].map(path =>
        publicPaths.includes(path) ? localizedPath(path, language) : path
      );
  if (!smoke && language === 'en') paths.push(...publicPaths);
  const chrome = await launch({
    chromeFlags: ['--headless', '--lang=' + language, '--accept-lang=' + language],
  });
  try {
    for (const path of paths) {
      const indexable = publicPaths.includes(basePath(path));
      for (const device of ['mobile', 'desktop']) {
        const performance = [];
        const paint = [];
        const blocking = [];
        const shifts = [];
        const sizes = [];
        for (let run = 1; run <= runs; run++) {
          const { lhr } = await lighthouse(
            origin + path,
            {
              port: chrome.port,
              logLevel: 'error',
              output: 'json',
              extraHeaders: { 'Accept-Language': language },
            },
            device === 'desktop' ? desktop : undefined
          );
          assert(!lhr.runtimeError, lhr.runtimeError?.message);
          // The wizard may persist defaults after hydration. Never log the cfg payload.
          const displayed = new URL(lhr.finalDisplayedUrl);
          assert.equal(displayed.origin + displayed.pathname, origin + path);
          const requests = lhr.audits['network-requests'].details.items;
          const eagerTag = requests.some(({ url }) => url.includes('googletagmanager.com/'));
          const eagerWorker = requests.some(({ url }) => url.includes('.worker-'));
          const refetchedCatalog = requests.some(({ url }) =>
            url.endsWith('/third-party-services.yaml')
          );
          if (eagerTag || eagerWorker || refetchedCatalog) {
            console.error(path, device, 'Unexpected initial requests', {
              eagerTag,
              eagerWorker,
              refetchedCatalog,
            });
            process.exitCode = 1;
          }
          const scores = categories.map(key => {
            const { score } = lhr.categories[key];
            assert(Number.isFinite(score), key);
            return Math.round(100 * score);
          });
          const values = metrics.map(key => {
            const value = lhr.audits[key].numericValue;
            assert(Number.isFinite(value), key);
            if (key === 'total-byte-weight') return Math.round(value / 1024);
            return Number(value.toFixed(key === 'cumulative-layout-shift' ? 4 : 0));
          });
          const failed = categories
            .slice(1)
            .flatMap(key =>
              lhr.categories[key].auditRefs
                .filter(
                  ({ id, weight }) =>
                    weight &&
                    (lhr.audits[id].score === 0 || lhr.audits[id].scoreDisplayMode === 'error')
                )
                .map(({ id }) => id)
            );
          process.stdout.write(
            [language, path, device, run, ...scores, ...values, failed.join('|')].join(',') + '\n'
          );
          performance.push(scores[0]);
          paint.push(lhr.audits['largest-contentful-paint'].numericValue);
          blocking.push(lhr.audits['total-blocking-time'].numericValue);
          shifts.push(lhr.audits['cumulative-layout-shift'].numericValue);
          sizes.push(lhr.audits['total-byte-weight'].numericValue / 1024);
          // Require the intended exclusion itself and check every other SEO audit.
          if (
            scores[1] !== 100 ||
            scores[2] !== 100 ||
            (indexable ? scores[3] !== 100 : failed.length !== 1 || failed[0] !== 'is-crawlable')
          ) {
            process.exitCode = 1;
          }
        }
        const [score, lcpMs, tbtMs, cls, KiB] = [performance, paint, blocking, shifts, sizes].map(
          values => {
            values.sort((a, b) => a - b);
            return (values[Math.floor((runs - 1) / 2)] + values[Math.floor(runs / 2)]) / 2;
          }
        );
        const mobileSample = smoke && device === 'mobile';
        if (score < 95) {
          console.warn(language, path, device, 'median performance below target', score);
          if (!mobileSample) process.exitCode = 1;
        }
        // Shared runners vary in CPU speed. Budget the underlying mobile metrics in CI.
        if (mobileSample && (lcpMs > 2500 || tbtMs > 1000 || cls > 0.1 || KiB > 650)) {
          console.error(path, 'mobile budget exceeded', { lcpMs, tbtMs, cls, KiB });
          process.exitCode = 1;
        }
      }
    }
  } finally {
    await chrome.kill();
  }
}
