<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# AUTH: 邮箱用户系统（测试）

## 意图

针对 [AUTH 用户项](../user/auth.md) 与 [开发项](../dev/auth.md) 的集成测试，覆盖 Supabase Auth 后端层的注册、登录、登出与错误处理（`tests/auth.test.mjs`，需真实 Supabase 实例且关闭邮箱确认，无环境变量时跳过）。
应用层行为——server action 写入/清除会话 cookie（[AUTH-8](../dev/auth.md#auth-8)）、鉴权头随登录态更新、刷新/导航后会话保持（[AUTH-5](../user/auth.md#auth-5)）——须经浏览器驱动，由端到端冒烟随 e2e 套件交付时覆盖，不在本包可执行测试范围内。
本包仅登记有对应可执行测试的条目，避免声明而未强制的测试项。

## 认证后端（Supabase Auth 层）

### AUTH-9
Verifies: [AUTH-1](../user/auth.md#auth-1)

当以新邮箱与密码注册时，应无错误、创建用户并建立会话。

### AUTH-10
Verifies: [AUTH-2](../user/auth.md#auth-2), [AUTH-3](../user/auth.md#auth-3)

当以正确凭据登录时应建立会话；当从未登录状态以错误密码登录时应返回错误且不建立会话（`getSession` 返回空）。

### AUTH-11
Verifies: [AUTH-4](../user/auth.md#auth-4)

给定用户已登录，当其登出时，应清除会话（`getSession` 返回空）。
