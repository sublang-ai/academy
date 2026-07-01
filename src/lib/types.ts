// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai>

export type Course = {
  id: string;
  title: string;
  description: string;
  video_path: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type CourseSummary = Pick<Course, "id" | "title" | "description">;
