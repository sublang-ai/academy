// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { CourseSummary } from "@/lib/types";

export default async function CoursesPage() {
  const supabase = await createClient();
  // RLS returns only published rows; the explicit filter documents intent and
  // adds defense in depth. Newest first.
  const { data } = await supabase
    .from("courses")
    .select("id, title, description")
    .eq("published", true)
    .order("created_at", { ascending: false });

  const courses = (data ?? []) as CourseSummary[];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">课程</h1>
      {courses.length === 0 ? (
        <p className="mt-6 text-muted-foreground">暂无已发布课程。</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <li key={course.id}>
              <Link
                href={`/courses/${course.id}`}
                className="block h-full rounded-lg border p-5 transition-colors hover:bg-muted"
              >
                <h2 className="font-medium">{course.title}</h2>
                {course.description ? (
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                    {course.description}
                  </p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
