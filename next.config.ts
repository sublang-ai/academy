// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root so a lockfile in a parent directory cannot be
  // mis-inferred as the root (see build warning about multiple lockfiles).
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
