<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# IR-001: 在线视频学习 MVP

## 目标

构建在线视频学习独立站的最小可行闭环，仅覆盖三项核心需求：

- 邮箱注册/登录的用户系统。
- 管理员上传/发布视频课程；用户浏览课程列表并进入观看。
- 基础权限：仅登录用户可观看视频（暂不做支付拦截，登录即可看）。

技术栈固定为 Next.js + Tailwind CSS + Shadcn UI（前端），Supabase（Auth、数据库、存储），Vercel（部署）。
不引入微服务或超出该闭环的高阶功能。

## 交付项

- [x] DR-001：MVP 架构与技术栈决策（含认证方式、管理员授权边界、数据模型、存储与 RLS 策略、部署方式）。
- [x] 规约包 `data-model`（dev/test）：`courses` 表、`videos` 存储桶与 RLS 策略。
- [x] 规约包 `auth`（user/dev/test）：邮箱 + 密码的注册、登录、登出、会话保持。
- [x] 规约包 `course-catalog`（user/dev/test）：已发布课程的列表与详情。
- [x] 规约包 `video-watch`（user/dev/test）：登录后观看视频、未登录跳转登录。
- [x] 规约包 `course-admin`（user/dev/test）：管理员上传视频并创建/发布课程，非管理员被拒。
- [ ] 可运行的 Next.js 应用：注册 → 登录 → 浏览列表 → 观看的完整闭环。
- [x] Supabase 迁移脚本与 `.env.example` 环境变量说明。
- [ ] Vercel 部署配置与端到端冒烟核对记录。
- [x] `map.md` 收录以上 DR 与规约包。

## 任务

每个任务约为一次提交大小，提交信息遵循 [GIT-2](../dev/git.md#git-2)，新文件按 [LIC-1](../dev/licensing.md#lic-1)、[LIC-2](../dev/licensing.md#lic-2) 添加 SPDX 头。
每个引入新规约包的任务同步更新 `map.md`。

1. **脚手架与架构决策** ✅
   - 撰写 DR-001：固定技术栈、目录结构、数据模型、部署方式，并明确认证方式与管理员授权边界。
   - 管理员授权边界须自洽（Postgres RLS 无法读取 Vercel 环境变量），二选一：(a) DB 可见的管理员声明（JWT `app_metadata.role` 或 `profiles.is_admin`）由 RLS 强制；(b) 仅服务端 service-role 写入、RLS 拒绝一切客户端写入，管理员身份在服务端路由用环境变量邮箱清单校验。
   - 初始化 Next.js（App Router、TypeScript）+ Tailwind + Shadcn UI，含基础布局、首页占位、`.gitignore`、README。
   - 更新 `map.md` 收录 DR-001。

2. **Supabase 基础与数据模型** ✅
   - 添加 Supabase 浏览器/服务端客户端与会话刷新中间件；提供 `.env.example`。
   - 迁移：`courses` 表（标题、简介、视频路径、发布状态、时间戳）与 `videos` 私有存储桶。
   - RLS 与访问控制：匿名/登录用户仅可读“已发布”课程元数据；`videos` 桶为私有，视频仅通过发放给已登录用户的短时签名 URL（或鉴权代理路由）播放，匿名不可直接获取对象；写操作按 Task 1 选定的管理员边界授权。
   - 撰写 `data-model`（dev/test）并更新 `map.md`。

3. **邮箱用户系统** ✅
   - 认证方式：邮箱 + 密码（Supabase Auth；不含第三方/手机/magic link）；邮箱确认策略由 DR-001 决定，MVP 默认关闭以简化闭环。
   - 实现注册、登录、登出与会话保持。
   - 撰写 `auth`（user/dev/test）并更新 `map.md`。

4. **课程列表与详情** ✅
   - 已发布课程的列表页与详情页，数据来自 `courses`。
   - 撰写 `course-catalog`（user/dev/test）并更新 `map.md`。

5. **登录门槛下的视频观看** ✅
   - 观看页渲染播放器；未登录访问重定向至登录页，登录后可正常播放。
   - 撰写 `video-watch`（user/dev/test）并更新 `map.md`。

6. **管理员课程管理** ✅
   - 管理员专属页面：上传视频至 `videos` 桶并创建/发布课程；非管理员访问被拒。
   - 撰写 `course-admin`（user/dev/test）并更新 `map.md`。

7. **部署与端到端冒烟**
   - 配置 Vercel 部署与环境变量文档；执行注册 → 登录 → 浏览 → 观看，以及管理员上传 → 发布的冒烟核对并记录。
   - 复核 `map.md` 与各规约包状态一致。
   - 进度：部署/环境文档见 `README.md`，冒烟清单见 `docs/smoke-test.md`，`map.md` 已复核一致。
   - 本地以 mock 后端渲染冒烟通过（可复现命令与路由/状态对照见 [`docs/smoke-test.md`](../../docs/smoke-test.md)）：主要路由渲染、观看/管理页重定向登录、缺失课程返回未找到，无运行时崩溃。
   - 待真实 Supabase + Vercel（无法在本环境完成）：部署、真实登录态端到端闭环与冒烟记录。

## 验收标准

- 未登录用户访问观看页被重定向至登录；登录后可正常播放视频。
- 匿名直接请求 `videos` 桶中的视频对象被拒绝（无有效签名返回 403/拒绝）。
- 课程列表仅展示已发布课程；点击列表项可进入对应观看页。
- 邮箱注册、登录、登出全流程可用，会话在页面刷新后保持。
- 管理员可上传视频并发布课程；普通用户无法访问管理页，且普通/匿名用户对 `courses` 与 `videos` 的直接写入被拒绝。
- 各规约包的 test 条目（集成/系统级，见 [META-21](../meta.md#meta-21)）全部通过。
- 全部新增文件通过 [LIC-3](../test/licensing.md#lic-3)、[LIC-4](../test/licensing.md#lic-4)。
- 应用在 Vercel 成功部署并完成上述端到端闭环。
