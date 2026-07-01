<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# AUTH: 邮箱用户系统（测试）

## 意图

针对 [AUTH 用户项](../user/auth.md) 与 [开发项](../dev/auth.md) 的集成测试。
需真实 Supabase 实例（关闭邮箱确认）；无相关环境变量时跳过。

## 认证流程

### AUTH-9
Verifies: [AUTH-1](../user/auth.md#auth-1)

当以新邮箱与密码注册时，应无错误并创建用户。

### AUTH-10
Verifies: [AUTH-2](../user/auth.md#auth-2), [AUTH-3](../user/auth.md#auth-3)

当以正确凭据登录时应建立会话；当以错误密码登录时应返回错误且不建立会话。

### AUTH-11
Verifies: [AUTH-4](../user/auth.md#auth-4)

给定用户已登录，当其登出时，应清除会话（`getSession` 返回空）。
