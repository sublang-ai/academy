// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// True when `email` appears in the comma-separated allowlist (case-insensitive).
// Pure and env-agnostic so the admin-identity rule is unit-testable.
export function isAllowedAdmin(
  email: string | null | undefined,
  allowlistCsv: string | undefined,
): boolean {
  if (!email) return false;
  const allow = (allowlistCsv ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return allow.includes(email.trim().toLowerCase());
}
