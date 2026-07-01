// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import type { SupabaseClient } from "@supabase/supabase-js";

// Parses credentials from the submitted form and runs the sign-in or sign-up
// call, returning an error message on failure or null on success. Kept pure and
// Next-agnostic (no cookies/redirect) so it is unit-testable without the server
// runtime; the cookie/redirect/header integration is exercised by the e2e smoke.
export async function authenticate(
  supabase: Pick<SupabaseClient, "auth">,
  kind: "signin" | "signup",
  formData: FormData,
): Promise<string | null> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const { error } =
    kind === "signin"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

  return error ? error.message : null;
}
