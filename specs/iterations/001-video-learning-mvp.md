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

- [ ] DR-001：MVP 架构与技术栈决策（含管理员身份判定方式、数据模型、存储与 RLS 策略、部署方式）。
- [ ] 规约包 `data-model`（dev/test）：`courses` 表、`videos` 存储桶与 RLS 策略。
- [ ] 规约包 `auth`（user/dev/test）：邮箱注册、登录、登出、会话保持。
- [ ] 规约包 `course-catalog`（user/dev/test）：已发布课程的列表与详情。
- [ ] 规约包 `video-watch`（user/dev/test）：登录后观看视频、未登录跳转登录。
- [ ] 规约包 `course-admin`（user/dev/test）：管理员上传视频并创建/发布课程，非管理员被拒。
- [ ] 可运行的 Next.js 应用：注册 → 登录 → 浏览列表 → 观看的完整闭环。
- [ ] Supabase 迁移脚本与 `.env.example` 环境变量说明。
- [ ] Vercel 部署配置与端到端冒烟核对记录。
- [ ] `map.md` 收录以上 DR 与规约包。

## 任务

每个任务约为一次提交大小，提交信息遵循 [GIT-2](../dev/git.md#git-2)，新文件按 [LIC-1](../dev/licensing.md#lic-1)、[LIC-2](../dev/licensing.md#lic-2) 添加 SPDX 头。
每个引入新规约包的任务同步更新 `map.md`。

1. **脚手架与架构决策**
   - 撰写 DR-001：固定技术栈、目录结构、管理员判定方式（默认：环境变量中的管理员邮箱允许清单）、数据模型、部署方式。
   - 初始化 Next.js（App Router、TypeScript）+ Tailwind + Shadcn UI，含基础布局、首页占位、`.gitignore`、README。
   - 更新 `map.md` 收录 DR-001。

2. **Supabase 基础与数据模型**
   - 添加 Supabase 浏览器/服务端客户端与会话刷新中间件；提供 `.env.example`。
   - 迁移：`courses` 表（标题、简介、视频路径、发布状态、时间戳）、`videos` 存储桶、RLS（公开读已发布、管理员写）。
   - 撰写 `data-model`（dev/test）并更新 `map.md`。

3. **邮箱用户系统**
   - 实现注册、登录、登出与会话保持（Supabase Auth，仅邮箱）。
   - 撰写 `auth`（user/dev/test）并更新 `map.md`。

4. **课程列表与详情**
   - 已发布课程的列表页与详情页，数据来自 `courses`。
   - 撰写 `course-catalog`（user/dev/test）并更新 `map.md`。

5. **登录门槛下的视频观看**
   - 观看页渲染播放器；未登录访问重定向至登录页，登录后可正常播放。
   - 撰写 `video-watch`（user/dev/test）并更新 `map.md`。

6. **管理员课程管理**
   - 管理员专属页面：上传视频至 `videos` 桶并创建/发布课程；非管理员访问被拒。
   - 撰写 `course-admin`（user/dev/test）并更新 `map.md`。

7. **部署与端到端冒烟**
   - 配置 Vercel 部署与环境变量文档；执行注册 → 登录 → 浏览 → 观看，以及管理员上传 → 发布的冒烟核对并记录。
   - 复核 `map.md` 与各规约包状态一致。

## 验收标准

- 未登录用户访问观看页被重定向至登录；登录后可正常播放视频。
- 课程列表仅展示已发布课程；点击列表项可进入对应观看页。
- 邮箱注册、登录、登出全流程可用，会话在页面刷新后保持。
- 管理员可上传视频并发布课程；普通用户无法访问管理页。
- 各规约包的 test 条目（集成/系统级，见 [META-21](../meta.md#meta-21)）全部通过。
- 全部新增文件通过 [LIC-3](../test/licensing.md#lic-3)、[LIC-4](../test/licensing.md#lic-4)。
- 应用在 Vercel 成功部署并完成上述端到端闭环。
