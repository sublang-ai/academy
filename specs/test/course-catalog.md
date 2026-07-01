<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# CATALOG: 课程列表与详情（测试）

## 意图

针对 [CATALOG 用户项](../user/course-catalog.md) 与 [开发项](../dev/course-catalog.md) 的数据契约集成测试（`tests/course-catalog.test.mjs`，需真实 Supabase 实例，无环境变量时跳过）。
页面渲染、导航与 notFound 路由须经浏览器驱动的端到端冒烟验证，不在本包可执行测试范围内。

## 数据契约

### CATALOG-7
Verifies: [CATALOG-1](../user/course-catalog.md#catalog-1), [CATALOG-5](../dev/course-catalog.md#catalog-5)

给定存在已发布与未发布课程，当以匿名客户端按目录查询读取 `courses` 时，应仅返回已发布课程且按 `created_at` 倒序。

### CATALOG-8
Verifies: [CATALOG-3](../user/course-catalog.md#catalog-3)

给定某课程未发布，当以匿名客户端按 `id` 读取该课程时，应无结果（RLS 隐藏），从而驱动详情页的 notFound。
