<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# CATALOG: 课程列表与详情

## 意图

定义课程列表与详情页的实现要求。
经服务端 Supabase 客户端读取 `courses`（受 RLS 约束，见 [DR-001](../decisions/001-mvp-architecture.md)）。

## 数据读取

### CATALOG-5

列表页应经服务端 Supabase 客户端读取 `courses`，仅取已发布行并按 `created_at` 倒序展示。

### CATALOG-6

给定按 `id` 查询课程无结果（未发布或不存在），详情页应返回 notFound。
