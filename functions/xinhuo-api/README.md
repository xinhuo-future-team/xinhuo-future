# xinhuo-api

CloudBase HTTP 云函数。该函数只通过云函数身份访问文档数据库；不在前端、静态网页或仓库中保存数据库口令。

后端继续作为一个事件函数部署，但业务代码按三组放在 `domains/` 下。`domains/manifest.js` 统一登记 API 归属，认证、会话、权限和数据库访问仍由 `index.js` 集中提供。

推荐从仓库根目录执行统一发布脚本：

```bash
bash scripts/deploy-cloudbase.sh --check
bash scripts/deploy-cloudbase.sh --deploy
```

然后在 CloudBase HTTP 访问服务中将 `/api` 映射到 `xinhuo-api`，开启路径透传。发布后先请求 `GET /api/health`。业务数据集合会按需创建；管理员账号必须通过数据库安全初始化，公开注册只允许学生或教师。
