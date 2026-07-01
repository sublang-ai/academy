<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# WATCH: 登录门槛下的视频观看（测试）

## 意图

针对 [WATCH 用户项](../user/video-watch.md) 与 [开发项](../dev/video-watch.md) 的测试。
登录门槛重定向、播放器渲染与 notFound（WATCH-1/2/3/4/5）须经浏览器驱动的端到端冒烟验证。
私有视频访问（WATCH-6：匿名不可直接取对象、signed URL 可播放）由 [`tests/storage-privacy.test.mjs`](../../tests/storage-privacy.test.mjs)（DATA-4/DATA-7）覆盖。

## 安全返回

### WATCH-8
Verifies: [WATCH-7](../dev/video-watch.md#watch-7)

当返回目标 `next` 为站内相对路径时应被接受；当其为绝对 URL、协议相对 URL（`//` 或 `/\`）或非字符串时应回退至默认站内路径。
