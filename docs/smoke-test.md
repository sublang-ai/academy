<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: 2026 SubLang International <https://sublang.ai> -->

# 端到端冒烟核对 / E2E Smoke Test

部署后手动执行的冒烟清单，覆盖核心闭环与权限，作为浏览器层面对 AUTH/CATALOG/WATCH/ADMIN
用户行为的验证。逐项勾选，并在末尾「记录」中登记结果。每步标注对应规约条目以便追溯。

## 前置

- 应用已部署，环境变量已配置（见 [README 部署](../README.md#部署vercel)）。
- Supabase 迁移已应用、邮箱确认已关闭。
- `ADMIN_EMAILS` 含一个可登录的管理员邮箱。

## 标识获取

步骤 D、F 需要课程 `id` 与视频对象路径，管理界面不显示，均从 Supabase 控制台获取：

- 课程 `id`：Table Editor → `courses`，复制目标行的 `id`；对应前台 URL 为 `/courses/<id>`。
- 视频对象路径：Storage → `videos` 桶，对象名即该课程的 `video_path`；其公开 URL 形如 `<NEXT_PUBLIC_SUPABASE_URL>/storage/v1/object/public/videos/<video_path>`。

## 步骤

### A. 注册与会话（AUTH-1、AUTH-5）
- [ ] 以新邮箱 + 密码注册 → 成功并落到 `/courses`（已登录）。
- [ ] 刷新页面并在站内导航 → 仍为已登录（会话保持）。

### B. 登出与登录（AUTH-2、AUTH-3、AUTH-4）
- [ ] 登出 → 头部显示「登录/注册」。
- [ ] 以错误密码登录 → 显示错误、仍未登录。
- [ ] 以正确密码登录 → 已登录。

### C. 管理员建课与发布（ADMIN-1、ADMIN-2、ADMIN-3、ADMIN-6）
- [ ] 以管理员登录 → 头部出现「管理」，可访问 `/admin`。
- [ ] 新建课程 A（标题、简介、选一个视频文件、勾「立即发布」）→ 创建成功，状态为「已发布」。
- [ ] 新建课程 B（不勾发布）→ 状态为「草稿」。
- [ ] 对草稿 B 点「发布」→ 变为「已发布」；再点「取消发布」→ 变回「草稿」。
- 结果：A 为已发布（含视频），B 为草稿；供下列各步使用。

### D. 浏览与详情（CATALOG-1、CATALOG-2、CATALOG-3）
- [ ] 打开 `/courses` → 显示 A（已发布），不含 B（草稿）。
- [ ] 点击 A → 进入详情页，显示标题与简介。
- [ ] 直接访问 B 的详情 URL（`/courses/<B 的 id>`，id 获取见「标识获取」）→ 返回「未找到」。

### E. 登录门槛下的观看（WATCH-1、WATCH-2、WATCH-3、WATCH-6）
- [ ] 以**非管理员**已登录用户从 A 的详情页点「观看视频」→ 播放器可播放。
- [ ] 登出后直接访问 A 的观看页 URL → 重定向到登录页（带返回地址 `next`）。
- [ ] 登录后 → 自动返回该观看页并可播放。

### F. 权限与私有视频（ADMIN-1、WATCH-6、DATA-4）
- [ ] 以非管理员访问 `/admin` → 返回「未找到」。
- [ ] 按「标识获取」构造 A 视频对象的公开 URL 直接访问 → 被拒（私有桶；亦由 `tests/storage-privacy.test.mjs` 自动覆盖）。

## 记录

| 日期 | 部署 URL | 结果 | 备注 |
| --- | --- | --- | --- |
| _待执行_ |  | _待执行_ |  |

## 本地渲染冒烟（开发期，mock 后端）

无需真实 Supabase，验证应用可启动并对主要路由完成服务端渲染（`next build` 对全动态路由不覆盖此项）；仅覆盖未登录/空数据路径，不含真实登录态闭环。以「对所有请求快速返回 401 的 mock」驱动未登录路径：

```bash
# 1) mock Supabase（对所有请求快速返回 401）
node -e 'require("http").createServer((q,s)=>{s.writeHead(401,{"content-type":"application/json"});s.end("{}")}).listen(54321)' &
# 2) 以 mock URL 构建（NEXT_PUBLIC_* 于构建时内联）并启动
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy npm run build
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy \
  SUPABASE_SERVICE_ROLE_KEY=dummy ADMIN_EMAILS=admin@example.com npm run start &
# 3) 就绪后逐一请求，核对状态码
for p in / /courses /login /register \
  /courses/00000000-0000-0000-0000-000000000000 \
  /courses/00000000-0000-0000-0000-000000000000/watch /admin; do
  printf '%s  %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:3000$p")" "$p"
done
# 完成后停止上述后台进程。
```

预期结果（一次实际运行已通过）：

| 路由 | 期望状态 |
| --- | --- |
| `/` | 200（渲染「视频学堂」） |
| `/courses` | 200（渲染「暂无已发布课程」） |
| `/login`、`/register` | 200 |
| `/courses/<uuid>` | 404（未找到） |
| `/courses/<uuid>/watch` | 307 → `/login`（登录门槛） |
| `/admin` | 307 → `/login`（登录门槛） |

> 注：该构建注入了 mock URL，正式使用请以真实环境变量重新构建。
