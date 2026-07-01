// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Course } from "@/lib/types";

// Signed URL lifetime: long enough to watch a session, short enough to limit
// sharing (DR-001).
const SIGNED_URL_TTL_SECONDS = 60 * 60;

export default async function WatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const watchPath = `/courses/${id}/watch`;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Login gate: only signed-in users may watch.
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(watchPath)}`);
  }

  // RLS hides unpublished courses; a missing/unpublished id renders not-found.
  const { data } = await supabase
    .from("courses")
    .select("id, title, video_path")
    .eq("id", id)
    .maybeSingle();
  const course = data as Pick<Course, "id" | "title" | "video_path"> | null;
  if (!course) notFound();

  // The videos bucket is private, so mint a short-lived signed URL server-side
  // (service role). Anonymous users never reach this (gated above).
  let signedUrl: string | null = null;
  if (course.video_path) {
    const admin = createAdminClient();
    const { data: signed } = await admin.storage
      .from("videos")
      .createSignedUrl(course.video_path, SIGNED_URL_TTL_SECONDS);
    signedUrl = signed?.signedUrl ?? null;
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12">
      <Link
        href={`/courses/${course.id}`}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← 返回详情
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        {course.title}
      </h1>
      <div className="mt-6 overflow-hidden rounded-lg border bg-black">
        {signedUrl ? (
          <video controls className="aspect-video w-full" src={signedUrl}>
            您的浏览器不支持视频播放。
          </video>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center text-sm text-muted-foreground">
            视频尚未上传。
          </div>
        )}
      </div>
    </div>
  );
}
