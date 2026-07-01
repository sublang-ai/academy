<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# 视频学堂 / Demo Academy

在线视频学习独立站的 MVP：邮箱注册/登录、浏览课程、登录后观看视频、管理员上传/发布课程。

规约是事实来源，见 [`specs/map.md`](specs/map.md)；架构决策见 [DR-001](specs/decisions/001-mvp-architecture.md)。

## 技术栈

- Next.js（App Router、TypeScript）+ Tailwind CSS + Shadcn UI
- Supabase（Auth、Postgres、Storage）
- Vercel 部署

## Supabase 准备

1. 在 [Supabase](https://supabase.com) 新建项目，从 Project Settings → API 获取 `URL`、`anon` 与 `service_role` 密钥。
2. 应用数据库迁移（[`supabase/migrations/`](supabase/migrations)）：用 Supabase CLI `supabase db push`，或将各 `.sql` 依次贴入 SQL Editor 运行。这会创建 `courses` 表及其 RLS，以及私有 `videos` 桶。
3. 在 Authentication 设置中**关闭邮箱确认**（Confirm email），使注册后即可登录（见 [AUTH-7](specs/dev/auth.md#auth-7)）。

## 环境变量

复制 [`.env.example`](.env.example) 为 `.env.local` 并填入：

| 变量 | 说明 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 受 RLS 约束的匿名密钥 |
| `SUPABASE_SERVICE_ROLE_KEY` | 服务端密钥，绕过 RLS，**切勿下发浏览器** |
| `ADMIN_EMAILS` | 逗号分隔的管理员邮箱；这些账号可访问 `/admin` |

## 本地开发

```bash
npm install
npm run dev      # http://localhost:3000
```

其它脚本：`npm run build`、`npm run start`、`npm run lint`、`npm test`。
`npm test` 中依赖真实 Supabase 的集成测试在缺少上述环境变量时会自动跳过。

## 部署（Vercel）

1. 将仓库导入 [Vercel](https://vercel.com)；框架自动识别为 Next.js，无需额外配置文件。
2. 在 Project Settings → Environment Variables 配置上表四个变量。
3. 部署。管理员邮箱注册/登录后，即可在 `/admin` 上传视频并发布课程。

## 冒烟核对

部署后按 [`docs/smoke-test.md`](docs/smoke-test.md) 执行端到端冒烟：注册 → 登录 → 浏览 → 观看，以及管理员上传 → 发布。
