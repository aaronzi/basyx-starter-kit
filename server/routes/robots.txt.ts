// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

export default defineEventHandler(event => {
  const { origin } = new URL(useRuntimeConfig(event).public.siteUrl);
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  return `User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml
`;
});
