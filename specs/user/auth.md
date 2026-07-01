<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# AUTH: 邮箱用户系统

## 意图

定义基于邮箱 + 密码的注册、登录、登出与会话保持的用户可见行为。
认证由 Supabase Auth 提供，详见 [DR-001](../decisions/001-mvp-architecture.md)。

## 注册与登录

### AUTH-1

当访客以有效邮箱与密码提交注册时，系统应创建账户并建立登录会话。

### AUTH-2

当用户以正确的邮箱与密码提交登录时，系统应建立登录会话。

### AUTH-3

当用户以无效凭据（如错误密码或格式非法的邮箱）提交注册或登录时，系统应展示错误提示且不建立会话。

## 会话

### AUTH-4

如果用户已登录，当其触发登出时，系统应结束会话并将其视为未登录。

### AUTH-5

如果用户已登录，当其刷新页面或在站内导航时，登录会话应保持有效。
