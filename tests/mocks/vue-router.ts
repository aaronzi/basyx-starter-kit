// SPDX-FileCopyrightText: 2026 the Eclipse BaSyx Authors
//
// SPDX-License-Identifier: MIT

export function useRoute(): { path: string; fullPath: string; query: Record<string, string> } {
  const path = '/get-started/introduction';
  return { path, fullPath: path, query: {} };
}
