# Group 1 · AI 简历与模拟面试

负责简历解析、OCR、面试计划、动态追问、语音指标、评分和报告导出。

- `client/`：浏览器侧业务逻辑与纯函数。
- `components/`：面试专属 React 组件。
- `../../functions/xinhuo-api/domains/group-1-interview/`：CloudBase 简历解析、模型配置和腾讯云语音调用。
- 路由入口保留在 `app/interview/`，仅用于满足 Next.js App Router 约定。

不得在浏览器代码或仓库中保存腾讯云密钥、模型 API Key 或用户简历原文。
