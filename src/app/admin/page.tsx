// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAllowedAdmin } from "@/lib/admin-allowlist";
import type { Course } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CreateCourseForm } from "./create-course-form";
import { setPublished } from "./actions";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=${encodeURIComponent("/admin")}`);
  if (!isAllowedAdmin(user.email, process.env.ADMIN_EMAILS)) notFound();

  // Service role bypasses RLS, so the admin list includes drafts.
  const { data } = await createAdminClient()
    .from("courses")
    .select("id, title, published")
    .order("created_at", { ascending: false });
  const courses = (data ?? []) as Pick<Course, "id" | "title" | "published">[];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">课程管理</h1>

      <section className="mt-8">
        <h2 className="text-lg font-medium">新建课程</h2>
        <div className="mt-4">
          <CreateCourseForm />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-medium">全部课程</h2>
        {courses.length === 0 ? (
          <p className="mt-4 text-muted-foreground">暂无课程。</p>
        ) : (
          <ul className="mt-4 divide-y rounded-lg border">
            {courses.map((course) => (
              <li
                key={course.id}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <span>
                  {course.title}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {course.published ? "已发布" : "草稿"}
                  </span>
                </span>
                <form action={setPublished}>
                  <input type="hidden" name="id" value={course.id} />
                  <input
                    type="hidden"
                    name="published"
                    value={course.published ? "false" : "true"}
                  />
                  <Button type="submit" variant="outline" size="sm">
                    {course.published ? "取消发布" : "发布"}
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
