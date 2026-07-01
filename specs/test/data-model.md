<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# DATA: 数据模型与访问控制（测试）

## 意图

针对 [DATA 开发项](../dev/data-model.md) 的集成测试，验证 `courses` 的行级安全读写行为与 `videos` 桶的私有性。
课程 RLS 测试以进程内 Postgres（PGlite）执行真实迁移文件；存储桶测试需真实 Supabase 实例。

## 行级安全

### DATA-5
Verifies: [DATA-2](../dev/data-model.md#data-2)

给定 `courses` 中同时存在已发布与未发布行，当以 `anon` 或 `authenticated` 角色查询 `courses` 时，结果应仅含已发布行。

### DATA-6
Verifies: [DATA-3](../dev/data-model.md#data-3)

给定已向 `anon`/`authenticated` 授予表级写权限（模拟 Supabase 默认授权），当以该角色 INSERT `courses` 时应报错，UPDATE/DELETE 应影响 0 行，即写入被行级安全拒绝。

## 视频存储

### DATA-7
Verifies: [DATA-4](../dev/data-model.md#data-4)

给定 `videos` 为私有桶且无对象策略，当匿名或已登录客户端请求下载桶内对象时，应被拒绝。
