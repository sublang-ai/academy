<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# DR-001: MVP 架构与技术栈

## 状态

已接受

## 背景

需要交付一个在线视频学习独立站的最小可行闭环：邮箱注册/登录、浏览已发布课程列表、登录后观看视频、管理员上传并发布课程。
约束为仅做核心闭环，不引入微服务或支付，技术栈由业务方固定。
关键设计问题在于让「仅登录用户可观看视频」这一保证真正成立，并让管理员写入的授权边界自洽。

## 决策

### 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | Next.js（App Router、TypeScript）+ Tailwind CSS + Shadcn UI |
| 后端/数据/存储/认证 | Supabase（Postgres、Storage、Auth） |
| 部署 | Vercel |
| 包管理 | npm |

### 目录结构

```text
src/app/            App Router 路由与页面（含 admin 分区）
src/components/ui/  Shadcn UI 组件
src/lib/            Supabase 客户端与工具函数
supabase/migrations SQL 迁移（courses 表、videos 桶、RLS）
specs/              规约（事实来源）
public/             静态资源
```

### 认证

- 方式：Supabase Auth，邮箱 + 密码；不含第三方登录、手机号或 magic link。
- 邮箱确认：MVP 默认关闭，以保证注册后即可登录、简化闭环。
- 会话：使用 `@supabase/ssr`，通过 cookie 在服务端组件与中间件间保持。

### 授权边界（管理员写入）

采用「服务端写入」边界：所有写操作仅在服务端以 Supabase service-role 执行，RLS/桶策略拒绝一切客户端写入，管理员身份由服务端 `ADMIN_EMAILS` 判定。
理由：Postgres RLS 无法读取 Vercel 环境变量，无法据此在库内强制「管理员写」；且 MVP 只需单一管理员概念。

- 所有写入（建课、发布、上传视频）仅在服务端执行，使用 Supabase service-role 密钥。
- `courses` 与 `videos` 对客户端（anon/authenticated 密钥）只读或不可读，RLS/桶策略拒绝一切客户端写入。
- 管理员身份由服务端环境变量邮箱允许清单 `ADMIN_EMAILS` 判定；非清单用户访问管理端被拒。
- service-role 密钥仅存在于服务端，绝不下发到浏览器。

### 数据模型与视频访问

- `courses` 表字段（详见 `data-model` 规约与迁移）：`id`、`title`、`description`、`video_path`、`published`、`created_at`、`updated_at`。
- `courses` RLS：anon/authenticated 仅可 `SELECT` 且 `published = true`；无客户端写策略。
- `videos` 为**私有** Storage 桶；无客户端读写策略。
- 视频播放：观看页在服务端校验登录态后，为已登录用户签发短时 signed URL；匿名不签发且不能直接取对象。

### 环境变量

| 变量 | 作用域 | 用途 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | 客户端+服务端 | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 客户端+服务端 | 受 RLS 约束的匿名密钥 |
| `SUPABASE_SERVICE_ROLE_KEY` | 仅服务端 | 绕过 RLS 的写入与签名 |
| `ADMIN_EMAILS` | 仅服务端 | 逗号分隔的管理员邮箱允许清单 |

## 影响

- 强制边界单一且自洽：读经 RLS、写经服务端 service-role，「登录才可看」由私有桶 + 服务端签名保证。
- service-role 密钥一旦泄露即失去全部保护，须严格限定在服务端。
- 单一 `ADMIN_EMAILS` 清单不支持细粒度角色；MVP 可接受，后续可迁移到 DB 可见的管理员声明（如 JWT `app_metadata.role` 或 `profiles.is_admin`）。
- signed URL 在有效期内可被转发；对 MVP 属可接受的权衡，可用短 TTL 收敛。
