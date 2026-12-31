---
title: 消息通道、Agent 与 API 配置
sidebar_label: 消息通道、Agent 与 API 配置
---

# 14.6.2 消息通道、Agent 与 API 配置

除了模型连接和调用观测，管理后台的 **Agentic AI** 菜单还提供消息通道、Agent 配置和 API 连接器三项配置。消息通道决定用户能否从 IM 使用 AI 助手；Agent 配置管理整个 AI 服务的运行时参数；API 连接器则把 AI 页面可以调用的外部 API 纳入统一管理。

## 14.6.2.1 消息通道

在**管理后台 → Agentic AI → 通道**中配置全局消息通道。列表显示通道名称、启用开关和运行状态；点击通道名称进入详情页。当前版本的通道列表包括飞书、Telegram、微信、钉钉、Slack 和企业微信，实际以当前部署显示的通道为准。

通道的**启用**开关是全局设置，决定该平台是否向用户开放。飞书、Telegram、钉钉、Slack、企业微信需先保存 Bot 配置，才能切换开关；微信直接由系统级开关控制。启用之后，Bot 类通道还要在详情页点击**启动**启动监听，运行状态变为**运行中**后，用户才能通过该通道与 AI 助手对话；点击**停止**停止监听。

用户的 IM 账号绑定与全局通道配置是两层操作：管理员负责开放通道和维护 Bot 凭证，每个用户在自己的**个人设置 → IM 绑定**中绑定自己的 IM 账号。未启用的通道在个人设置中显示**未启用**，用户不能绑定；已启用但监听未启动时显示**监听未启动**；监听正常后可完成绑定。微信没有单独的监听状态，启用后可直接扫码绑定。详情页下方的**已绑定用户**列出该通道的用户邮箱、姓名和绑定时间，管理员可以在这里解除绑定。

各平台所需的凭证、配置步骤和用户绑定方法见[第 8.12 节 AI Agent 消息通道](../../08-ai-powered-insights/12-im-channels.md)；个人设置入口见[第 14.2.4.1 节 对话框结构](../02-accounts-and-permissions/04-profile-settings-and-api-key.md#14241-对话框结构)。

## 14.6.2.2 Agent 配置

在**管理后台 → Agentic AI → Agent 配置**可以查看和修改 AI Agent 的运行时参数。页面按以下分组展示配置项；配置项会随版本增减，完整清单以页面当前显示的内容为准。

| 分组 | 主要配置 | 部分配置项 |
|---|---|---|
| **Agent 执行** | 问答执行轮数、重试次数、对话与定时任务超时、无限制调试模式 | `MAX_ITERATIONS`、`MAX_RETRIES`、`CHAT_TIMEOUT_SECONDS`、`SCHEDULED_TASK_TIMEOUT_SECONDS`、`UNRESTRICTED_MODE` |
| **模型 Token** | 上下文与输出 Token 上限、思考 Token 预算 | `MAX_CONTEXT_TOKENS`、`MAX_OUTPUT_TOKENS`、`THINKING_BUDGET_TOKENS` |
| **上下文管理** | 上下文摘要、裁剪阈值与数组长度限制 | `SUMMARIZATION_TOKENS`、`REDUCTION_MAX_LENGTH`、`REDUCTION_MAX_TOKENS`、`CONTEXT_ARRAY_LIMIT`、`PANEL_TOTAL_MAX_TOKENS` |
| **请求限流** | 每分钟请求数和 Token 数上限 | `RATE_LIMIT_RPM`、`RATE_LIMIT_TPM` |
| **并发与队列** | 并发请求、排队等待、后台任务并发及 Python 进程池 | `MAX_CONCURRENT`、`QUEUE_TIMEOUT_MS`、`BACKGROUND_MAX_CONCURRENT`、`PYTHON_POOL_MAX_SIZE` |
| **日志** | 日志级别、是否记录完整提示词及日志文件滚动 | `LOG_LEVEL`、`LOG_FULL_PROMPTS`、`LOG_MAX_SIZE_MB`、`LOG_MAX_BACKUPS`、`LOG_MAX_AGE_DAYS` |
| **文档处理** | 文档转换器、OCR 开关及 OCR 服务地址 | `TDASSET_AI_RUNTIME_DOCUMENT_CONVERTER`、`TDASSET_AI_RUNTIME_LITEPARSE_OCR_ENABLED`、`TDASSET_AI_RUNTIME_LITEPARSE_OCR_SERVER_URL` |

列表显示配置项、分组、配置值和生效方式；**描述**列默认隐藏，可在列设置中开启。点击配置项名称查看详情，包括描述、默认值、作用范围、上下限或可选值、约束和限制依据。列表支持按列排序、调整列宽和导出 CSV。拥有编辑权限的管理员可在详情页点击编辑图标修改配置值，不符合校验规则的值不能保存。

**生效方式**分为**动态生效**和**重启生效**。动态生效的具体范围以配置项说明为准；多数请求类参数保存后用于新请求，已经在执行的请求继续使用原配置。标记为重启生效的参数，需要所有 AI Agent 副本重启后才会生效。页面会对配置值与实际生效值不一致的项目显示警示图标，悬停可查看差异；修改后如出现待重启提示，请在完成重启后刷新确认。若系统启用了版本控制，页面还可能提示当前配置是个人草稿，此时需要按[版本控制](../05-data-protection-and-logs/01-version-control/index.md)流程 Check-In 并发布后才生效。

:::warning
`UNRESTRICTED_MODE` 仅用于本地调试：开启后 Agent 可绕过 sandbox 路径和网络限制、执行任意 shell 命令，并跳过执行前确认和专家工具白名单。仅在 Agent 进程以 `IDMP_AGENT_ALLOW_RUNTIME_UNRESTRICTED=true` 启动后，页面才允许切换该模式；云端部署不可用。不要在生产或共享环境开启。
:::

## 14.6.2.3 API 连接器

在**管理后台 → Agentic AI → API 连接器**中登记 AI 页面可以调用的外部 HTTP API。列表显示名称、Base URL、认证方式、允许的 operation 和状态；点击**新建连接器**登记一个连接，点击**编辑**可修改既有连接。

| 字段 | 说明 |
|---|---|
| **名称** | 连接器在当前系统中的唯一名称，最长 128 个字符 |
| **Base URL** | 外部 API 的 HTTPS 地址前缀，最长 512 个字符；实际请求地址由 Base URL 与 operation 的路径拼接 |
| **认证方式** | `NONE`、`BEARER`、`HEADER` 或 `QUERY`。`BEARER` 在 `Authorization` 请求头中发送 `Bearer <密钥>`；`HEADER` 在 `X-API-Key` 请求头中发送密钥；`QUERY` 将密钥作为 `api_key` 查询参数附加到请求中 |
| **密钥** | 按认证方式使用的凭据。保存后不回显明文，编辑时留空表示保持当前密钥 |
| **状态** | 启用（`active`）或停用（`disabled`）。停用的连接器不能被 AI 页面调用 |
| **允许的 operation** | JSON 数组，每项包含 `name`、`method`、`path`；`method` 仅支持 `GET` 或 `POST`，`path` 必须以 `/` 开头 |
| **描述** | 可选的用途说明，最长 500 个字符 |

`允许的 operation` 示例：

```json
[
  {"name": "forecast", "method": "GET", "path": "/forecast"}
]
```

AI 页面只能调用连接器已登记的 operation，不能临时指定任意 URL 或路径；连接器停用后，其下所有 operation 都不可调用。管理员先维护连接器，页面再引用其中的 operation。页面侧的 API 绑定及使用方式见[第 13.7 节 Pages](../../13-libraries/07-pages.md)。
