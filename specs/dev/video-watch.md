<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# WATCH: 登录门槛下的视频观看

## 意图

定义视频观看页的实现要求：登录门槛、私有视频签名与安全返回。
边界依据见 [DR-001](../decisions/001-mvp-architecture.md)。

## 登录门槛

### WATCH-5

观看页应在服务端校验登录态；未登录时应重定向至 `/login` 并携带返回路径 `next`。

## 视频访问

### WATCH-6

观看页应仅在用户已登录后，经服务端 service-role 为私有 `videos` 桶中的视频签发短时 signed URL；匿名不签发，且不能直接读取桶内对象。

## 安全返回

### WATCH-7

登录后的返回目标 `next` 应仅接受站内相对路径，拒绝绝对或协议相对 URL（防开放重定向）。
