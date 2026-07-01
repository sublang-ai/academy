<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# 规约地图

用于快速定位规约文件的索引。
规约条目是事实来源。
开发过程中，代码可能与规约暂时不一致。

## 编写和审阅规约

在编写、修改或审阅 DR、IR 或条目前，先了解 [`meta.md`](meta.md) 中的规则。

- DR 和 IR：见 [Organization](meta.md#organization)、[Record format](meta.md#record-format) 和 [Citation](meta.md#citation)。
- 条目：见 [Organization](meta.md#organization)、[Item syntax](meta.md#item-syntax)、[Spec packages](meta.md#spec-packages) 和 [Citation](meta.md#citation)。

## 目录结构

```text
decisions/  决策记录（DRs）
iterations/ 迭代记录（IRs）
user/       用户可见行为
dev/        实现要求
test/       验收测试
map.md      本索引
meta.md     规约的规约
```

## 决策

| ID | 文件 | 摘要 |
| --- | --- | --- |
| DR-000 | [000-spec-structure-format.md](decisions/000-spec-structure-format.md) | 规约结构、格式和命名约定 |
| DR-001 | [001-mvp-architecture.md](decisions/001-mvp-architecture.md) | MVP 架构与技术栈：Next.js + Supabase + Vercel，认证与管理员授权边界 |

## 迭代

| ID | 文件 | 目标 |
| --- | --- | --- |
| IR-000 | [000-spdx-headers.md](iterations/000-spdx-headers.md) | 为适用文件添加 SPDX 头 |
| IR-001 | [001-video-learning-mvp.md](iterations/001-video-learning-mvp.md) | 在线视频学习 MVP：邮箱认证、课程列表与观看、管理员发布 |

## 包

### GIT

| 分组 | 文件 | 摘要 |
| --- | --- | --- |
| dev | [git.md](dev/git.md) | 提交信息格式和 AI 共同作者 trailers |

### LIC

| 分组 | 文件 | 摘要 |
| --- | --- | --- |
| dev | [licensing.md](dev/licensing.md) | SPDX 头要求和文件范围规则 |
| test | [licensing.md](test/licensing.md) | 版权和许可证头存在性检查 |

### DATA

| 分组 | 文件 | 摘要 |
| --- | --- | --- |
| dev | [data-model.md](dev/data-model.md) | courses 表、RLS、videos 私有桶 |
| test | [data-model.md](test/data-model.md) | courses RLS 读写与桶私有性集成测试 |

### AUTH

| 分组 | 文件 | 摘要 |
| --- | --- | --- |
| user | [auth.md](user/auth.md) | 邮箱注册、登录、登出、会话 |
| dev | [auth.md](dev/auth.md) | Supabase Auth 邮箱+密码、server action、会话 |
| test | [auth.md](test/auth.md) | 注册/登录/登出集成测试 |

### CATALOG

| 分组 | 文件 | 摘要 |
| --- | --- | --- |
| user | [course-catalog.md](user/course-catalog.md) | 浏览已发布课程、详情、进入观看 |
| dev | [course-catalog.md](dev/course-catalog.md) | 服务端读取已发布 courses、详情 notFound |
| test | [course-catalog.md](test/course-catalog.md) | 目录数据契约集成测试 |

### WATCH

| 分组 | 文件 | 摘要 |
| --- | --- | --- |
| user | [video-watch.md](user/video-watch.md) | 登录门槛、返回跳转、视频播放 |
| dev | [video-watch.md](dev/video-watch.md) | 服务端门槛、私有视频签名、安全返回 |
| test | [video-watch.md](test/video-watch.md) | 视频访问集成测试（storage-privacy）；安全返回见实现单元测试 |

### ADMIN

| 分组 | 文件 | 摘要 |
| --- | --- | --- |
| user | [course-admin.md](user/course-admin.md) | 管理员建课/发布、非管理员被拒 |
| dev | [course-admin.md](dev/course-admin.md) | 允许清单、service-role 写、signed upload URL |
| test | [course-admin.md](test/course-admin.md) | 写授权集成测试（data-model）；允许清单见实现单元测试 |
