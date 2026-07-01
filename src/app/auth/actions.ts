// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeInternalPath } from "@/lib/safe-redirect";
import { authenticate } from "./authenticate";

type AuthState = { error: string } | null;

export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  const error = await authenticate(supabase, "signin", formData);
  if (error) return { error };

  redirect(safeInternalPath(formData.get("next"), "/courses"));
}

export async function signUp(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  // With email confirmation disabled (DR-001), sign-up yields a live session.
  const error = await authenticate(supabase, "signup", formData);
  if (error) return { error };

  redirect(safeInternalPath(formData.get("next"), "/courses"));
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
