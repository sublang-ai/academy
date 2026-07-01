// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">视频学堂</h1>
      <p className="max-w-md text-lg text-muted-foreground">
        登录即可观看课程视频。浏览课程，开始学习。
      </p>
      <Button asChild size="lg">
        <Link href="/courses">浏览课程</Link>
      </Button>
    </div>
  );
}
