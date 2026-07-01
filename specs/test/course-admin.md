<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# ADMIN: 管理员课程管理（测试）

## 意图

针对 [ADMIN 用户项](../user/course-admin.md) 与 [开发项](../dev/course-admin.md) 的集成/系统测试。
管理页访问控制、视频直传与发布流程（ADMIN-1/2/3/6）须经浏览器驱动的端到端冒烟验证。
管理员邮箱允许清单逻辑（ADMIN-4）由实现级单元测试 [`tests/admin-allowlist.test.mjs`](../../tests/admin-allowlist.test.mjs) 覆盖；按 [META-21](../meta.md#meta-21)，单元测试属实现，不列为 test 条目。

## 写授权

### ADMIN-7
Verifies: [ADMIN-5](../dev/course-admin.md#admin-5)

给定 `courses` 已启用 RLS，当匿名或已登录客户端尝试写入时应被拒绝，而服务端 service-role 可写；由 [`tests/data-model.test.mjs`](../../tests/data-model.test.mjs)（DATA-3 及 service-role 用例）覆盖。
