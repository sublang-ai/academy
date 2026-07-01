<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# AUTH: 邮箱用户系统

## 意图

定义邮箱用户系统的实现要求。
基于 Supabase Auth 与 `@supabase/ssr`，边界依据见 [DR-001](../decisions/001-mvp-architecture.md)。

## 认证方式

### AUTH-6

认证应仅使用 Supabase Auth 的邮箱 + 密码方式，不启用第三方登录、手机号或 magic link。

### AUTH-7

给定 Supabase 项目已关闭邮箱确认，当用户完成注册时，系统应立即建立可用会话，无需邮件确认步骤。

## 实现

### AUTH-8

注册、登录、登出应实现为服务端动作（server action），经服务端 Supabase 客户端读写会话 cookie，并由代理（proxy）在后续请求刷新会话。
