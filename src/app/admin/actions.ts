// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

"use server";

import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export type AdminState = { error: string } | null;

// Issues a one-time signed upload URL so the browser can upload the video
// directly to the private bucket (avoiding the serverless request-body limit).
export async function createUploadUrl(
  fileName: string,
): Promise<{ path: string; token: string } | { error: string }> {
  if (!(await getAdminUser())) return { error: "无权限" };

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_") || "video";
  const objectPath = `${crypto.randomUUID()}-${safeName}`;
  const { data, error } = await createAdminClient()
    .storage.from("videos")
    .createSignedUploadUrl(objectPath);
  if (error || !data) return { error: error?.message ?? "无法创建上传地址" };
  return { path: data.path, token: data.token };
}

export async function createCourse(input: {
  title: string;
  description: string;
  videoPath: string | null;
  publish: boolean;
}): Promise<AdminState> {
  if (!(await getAdminUser())) return { error: "无权限" };

  const title = input.title.trim();
  if (!title) return { error: "标题必填" };

  const { error } = await createAdminClient().from("courses").insert({
    title,
    description: input.description.trim(),
    video_path: input.videoPath,
    published: input.publish,
  });
  if (error) return { error: `创建失败：${error.message}` };

  revalidatePath("/admin");
  revalidatePath("/courses");
  return null;
}

export async function setPublished(formData: FormData): Promise<void> {
  if (!(await getAdminUser())) return;

  const id = String(formData.get("id") ?? "");
  const published = formData.get("published") === "true";
  await createAdminClient().from("courses").update({ published }).eq("id", id);

  revalidatePath("/admin");
  revalidatePath("/courses");
}
