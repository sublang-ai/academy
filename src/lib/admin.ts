// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import "server-only";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isAllowedAdmin } from "@/lib/admin-allowlist";

// Returns the current user only if they are an allow-listed admin, else null.
// Every admin write re-checks this; the page guard is not trusted alone.
export async function getAdminUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return isAllowedAdmin(user?.email, process.env.ADMIN_EMAILS) ? user : null;
}
