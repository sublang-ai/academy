<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# WATCH: 登录门槛下的视频观看（测试）

## 意图

针对 [WATCH 用户项](../user/video-watch.md) 与 [开发项](../dev/video-watch.md) 的集成/系统测试。
登录门槛重定向、播放器/无视频渲染、notFound 与登录返回（WATCH-1..5）须经浏览器驱动的端到端冒烟验证。
安全返回的开放重定向防护（WATCH-7）由实现级单元测试 [`tests/safe-redirect.test.mjs`](../../tests/safe-redirect.test.mjs) 覆盖；按 [META-21](../meta.md#meta-21)，单元测试属实现，不列为 test 条目。

## 视频访问

### WATCH-9
Verifies: [WATCH-6](../dev/video-watch.md#watch-6)

给定课程视频位于私有 `videos` 桶，当匿名客户端直接下载对象时应被拒绝，而经服务端签发的 signed URL 应可播放；由 [`tests/storage-privacy.test.mjs`](../../tests/storage-privacy.test.mjs)（DATA-4/DATA-7）覆盖。
