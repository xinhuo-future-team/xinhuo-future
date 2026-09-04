# 三组协作与 CloudBase 部署边界

## 采用的结构

本项目使用“模块化单体”，而不是三个独立仓库或三套云服务。三个业务域共享登录、会话、权限、审计、CloudBase 文档数据库和静态站点，但实现文件与责任人分开。

| 小组 | 前端实现 | CloudBase 后端 | 页面入口 |
| --- | --- | --- | --- |
| 一组 | `modules/group-1-interview/` | `functions/xinhuo-api/domains/group-1-interview/` | `app/interview/` |
| 二组 | `modules/group-2-growth/` | `functions/xinhuo-api/domains/group-2-growth/` | `app/growth-map/`、`app/portrait/`、`app/ai/`、`app/resources/` |
| 三组 | `modules/group-3-career/` | `functions/xinhuo-api/domains/group-3-career/` | `app/career/` |
| 公共层 | `modules/shared/` | `functions/xinhuo-api/index.js`、`domains/manifest.js` | 登录、账号、教师、管理后台和仪表盘 |

`app/` 中的页面文件继续作为 Next.js 路由入口；业务组件和规则进入 `modules/`。CloudBase 仍只部署 `xinhuo-api` 一个 HTTP 云函数，`domains/manifest.js` 是接口归属的唯一登记表。

## 为什么不拆成三套服务

三个业务域共同依赖 `xh_users`、`xh_sessions`、成长证据、审计日志和权限校验。拆成三套服务会引入跨域 Cookie、重复鉴权、数据库权限分散、接口版本同步和三套部署密钥，当前团队规模下风险高于收益。等到某个业务域需要独立扩容、独立数据权限或独立发布节奏时，再从现有域目录抽成单独云函数。

## 分支与 PR

1. 从对应小组分支创建功能分支，例如 `group-1/resume-preview`。
2. 功能分支的 PR 先合并到对应 `group-1/2/3`。
3. 小组分支通过 PR 合并到 `dev`，联调和测试通过后再由 `dev` 合并到 `main`。
4. 不直接向 `main`、`dev` 或其他小组分支推送。
5. `CODEOWNERS` 只负责请求审查；真正的权限隔离还需要仓库 Ruleset 启用 Code Owner 审查，并把小组团队从 `Admin` 调整为 `Write`。

## 本地验证

```bash
npm ci
npm run lint
npm run test:unit
NEXT_PUBLIC_API_BASE="https://xinhuo-d8gxyksn2f7095c5a.service.tcloudbase.com/api" npm run build -- --webpack
```

只做发布前检查，不修改腾讯云：

```bash
bash scripts/deploy-cloudbase.sh --check
```

确认 CloudBase CLI 已登录并准备正式发布时：

```bash
bash scripts/deploy-cloudbase.sh --deploy
```

脚本先检查、测试和构建，再部署云函数和静态站点。腾讯云密钥只放在云函数环境变量中，禁止写入 `.env`、源码、GitHub 或构建产物。
