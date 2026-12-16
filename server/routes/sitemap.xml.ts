// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

import { languageCodes, localizedPath, publicPaths } from '../../i18n/routes';

export default defineEventHandler(event => {
  const { origin } = new URL(useRuntimeConfig(event).public.siteUrl);
  const urls = publicPaths.flatMap(path =>
    languageCodes.map(code => `<url><loc>${origin}${localizedPath(path, code)}</loc></url>`)
  );
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
});
