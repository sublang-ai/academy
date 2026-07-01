// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { CourseSummary } from "@/lib/types";
import { Button } from "@/components/ui/button";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  // RLS hides unpublished courses, so an unpublished or missing id yields no
  // row and renders the not-found page.
  const { data } = await supabase
    .from("courses")
    .select("id, title, description")
    .eq("id", id)
    .maybeSingle();

  const course = data as CourseSummary | null;
  if (!course) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12">
      <Link
        href="/courses"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← 返回课程
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">
        {course.title}
      </h1>
      {course.description ? (
        <p className="mt-4 whitespace-pre-line text-muted-foreground">
          {course.description}
        </p>
      ) : null}
      <div className="mt-8">
        <Button asChild size="lg">
          <Link href={`/courses/${course.id}/watch`}>观看视频</Link>
        </Button>
      </div>
    </div>
  );
}
