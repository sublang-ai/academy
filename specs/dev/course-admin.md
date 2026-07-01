<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# ADMIN: 管理员课程管理

## 意图

定义管理员课程管理的实现要求：管理员身份判定、写授权与视频上传。
边界依据见 [DR-001](../decisions/001-mvp-architecture.md)。

## 管理员身份

### ADMIN-4

管理员身份应由服务端环境变量 `ADMIN_EMAILS` 允许清单判定，忽略大小写与首尾空白。

## 写授权

### ADMIN-5

创建课程、设置发布状态等写操作应仅在服务端经 service-role 执行，并在每个操作独立校验管理员身份；客户端对 `courses` 的写入由 RLS 拒绝。

## 视频上传

### ADMIN-6

视频应上传至私有 `videos` 桶。为绕过服务端请求体大小限制，服务端应为管理员签发一次性 signed upload URL 供浏览器直传，课程 `video_path` 指向该对象。
