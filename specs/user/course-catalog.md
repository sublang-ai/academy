<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# CATALOG: 课程列表与详情

## 意图

定义课程列表与详情的用户可见行为：浏览已发布课程、进入详情、并从详情进入观看。
课程数据来自 `courses`（受 RLS 约束，见 [DR-001](../decisions/001-mvp-architecture.md)）。

## 列表

### CATALOG-1

当访客打开课程列表时，应展示所有已发布课程（含标题与简介），且不展示未发布课程。

## 详情

### CATALOG-2

当访客点击列表中的课程时，应进入该课程详情页并展示其标题与简介。

### CATALOG-3

当访客访问未发布或不存在的课程详情时，应返回“未找到”。

### CATALOG-4

课程详情页应提供进入该课程视频观看页的入口。
