// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

// Returns `next` only when it is a safe in-app path (a single leading "/", not
// protocol-relative or backslash-escaped), otherwise the fallback. Prevents
// open redirects through the login return-to.
export function safeInternalPath(next: unknown, fallback: string): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/")) return fallback;
  // "//host" and "/\host" are treated as protocol-relative by some browsers.
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
