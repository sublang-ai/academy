<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# 视频学堂 / Demo Academy

在线视频学习独立站的 MVP：邮箱注册/登录、浏览课程、登录后观看视频、管理员发布课程。

规约是事实来源，见 [`specs/map.md`](specs/map.md)；架构决策见 [DR-001](specs/decisions/001-mvp-architecture.md)。

## 技术栈

- Next.js（App Router、TypeScript）+ Tailwind CSS + Shadcn UI
- Supabase（Auth、Postgres、Storage）
- Vercel 部署

## 本地开发

```bash
npm install
npm run dev      # http://localhost:3000
```

其它脚本：`npm run build`、`npm run start`、`npm run lint`。

Supabase 环境变量将在后续迭代中通过 `.env.example` 提供（Supabase URL 与密钥、管理员邮箱清单）。
