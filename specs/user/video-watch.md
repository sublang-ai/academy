<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# WATCH: 登录门槛下的视频观看

## 意图

定义课程视频观看的用户可见行为：登录门槛与登录后返回、视频播放。
视频存于私有 `videos` 桶，播放经服务端签发的短时 signed URL（见 [DR-001](../decisions/001-mvp-architecture.md)）。

## 登录门槛

### WATCH-1

如果用户未登录，当其访问课程观看页时，应被重定向至登录页。

### WATCH-2

如果用户已登录，当其访问已发布课程的观看页时：若课程已有视频，应展示视频播放器；若课程尚无视频，应展示明确的“视频尚未上传”提示而非播放器。

### WATCH-3

如果用户经登录门槛跳转到登录页，当其完成登录后，应返回其原本请求的观看页。

## 可见性

### WATCH-4

如果用户已登录，当其访问未发布或不存在课程的观看页时，应返回“未找到”。
