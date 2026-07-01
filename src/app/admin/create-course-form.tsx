// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createUploadUrl, createCourse } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CreateCourseForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "");
    const description = String(data.get("description") ?? "");
    const publish = data.get("publish") === "on";
    const file = data.get("video");

    try {
      let videoPath: string | null = null;
      if (file instanceof File && file.size > 0) {
        const target = await createUploadUrl(file.name);
        if ("error" in target) {
          setError(target.error);
          return;
        }
        const { error: uploadError } = await createClient()
          .storage.from("videos")
          .uploadToSignedUrl(target.path, target.token, file);
        if (uploadError) {
          setError(`上传失败：${uploadError.message}`);
          return;
        }
        videoPath = target.path;
      }

      const result = await createCourse({
        title,
        description,
        videoPath,
        publish,
      });
      if (result?.error) {
        setError(result.error);
        return;
      }
      form.reset();
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">标题</Label>
        <Input id="title" name="title" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">简介</Label>
        <Textarea id="description" name="description" rows={3} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="video">视频文件</Label>
        <Input id="video" name="video" type="file" accept="video/*" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="publish" className="size-4" />
        立即发布
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "提交中…" : "创建课程"}
      </Button>
    </form>
  );
}
