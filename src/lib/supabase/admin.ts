// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import "server-only";
import { createClient } from "@supabase/supabase-js";

// Service-role Supabase client. BYPASSES RLS — server-only. Never import this
// into client code. Used for admin writes and issuing signed video URLs
// (see DR-001).
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
