<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# DATA: 数据模型与访问控制

## 意图

定义课程数据与视频存储的模式及其访问控制（行级安全与存储桶策略），使「公开只读已发布、客户端不可写、视频私有」在数据层成立。
本包为项目特定，涉及 Supabase Postgres 与 Storage，边界依据见 [DR-001](../decisions/001-mvp-architecture.md)。

## 课程表

### DATA-1

`courses` 表应包含以下列：`id`（uuid 主键）、`title`（非空文本）、`description`（文本）、`video_path`（可空文本）、`published`（布尔，默认 false）、`created_at` 与 `updated_at`（timestamptz，默认 now()）。

## 行级安全

### DATA-2

给定 `courses` 已启用行级安全，当匿名或已登录客户端（anon/authenticated 角色）查询 `courses` 时，应仅返回 `published = true` 的行。

### DATA-3

给定 `courses` 已启用行级安全且未为 anon/authenticated 定义写策略，当匿名或已登录客户端对 `courses` 执行 INSERT、UPDATE 或 DELETE 时，写操作应被拒绝而不产生持久化变更。

## 视频存储

### DATA-4

`videos` 存储桶应为私有，且不定义任何面向客户端的对象策略；因此匿名或已登录客户端应无法直接读取或写入桶内对象。
