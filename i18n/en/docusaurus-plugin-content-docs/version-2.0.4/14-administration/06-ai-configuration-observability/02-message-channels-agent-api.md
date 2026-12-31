---
title: Message Channels, Agent, and API Configuration
sidebar_label: Message Channels, Agent, and API Configuration
---

# 14.6.2 Message Channels, Agent, and API Configuration

In addition to model connections and call observability, the **Agentic AI** menu in Admin Console provides three configuration areas: message channels, Agent Configuration, and API Connectors. Message channels determine whether users can use the AI assistant from IM; Agent Configuration manages runtime parameters for the AI service; API Connectors bring the external APIs that AI pages can call under centralized management.

## 14.6.2.1 Message Channels

Configure global message channels under **Admin Console → Agentic AI → Channels**. The list shows each channel's name, enabled switch, and status; click a channel name to open its details. The current channel list includes Feishu, Telegram, WeChat, DingTalk, Slack, and WeCom; the channels shown depend on the current deployment.

The **Enabled** switch is a global setting that determines whether the platform is available to users. Feishu, Telegram, DingTalk, Slack, and WeCom require a saved Bot configuration before the switch can be changed; WeChat is controlled directly by the system-level switch. After a channel is enabled, a Bot channel must also be started from its details page by clicking **Start**. Users can converse with the AI assistant through the channel after its status becomes **Running**. Click **Stop** to stop the listener.

IM account binding and channel configuration are two separate layers. Administrators enable channels and maintain Bot credentials; each user binds their own IM account under **Personal Settings → IM Link**. A disabled channel shows **Disabled** in personal settings and cannot be bound. If a channel is enabled but its listener is not running, it shows **Listener not running**; a user can complete binding once listening is available. WeChat has no separate listener status and can be scanned and bound directly after it is enabled. The **Linked Users** section at the bottom of the details page lists bound users' email, name, and binding time; administrators can unlink them there.

For the credentials, configuration steps, and user binding methods for each platform, see [section 8.12 AI Agent IM Channels](../../08-ai-powered-insights/12-im-channels.md); for the personal settings entry, see [section 14.2.4.1 Dialog Layout](../02-accounts-and-permissions/04-profile-settings-and-api-key.md#14241-dialog-layout).

## 14.6.2.2 Agent Configuration

Use **Admin Console → Agentic AI → Agent Configuration** to view and change the runtime parameters of the AI agent. The page organizes parameters into the following groups. Parameters can change between versions; the page is the complete, current list.

| Group | Main controls | Selected parameters |
|---|---|---|
| **Agent execution** | Q&A execution iterations, retries, chat and scheduled-task timeouts, and the unrestricted debugging mode | `MAX_ITERATIONS`, `MAX_RETRIES`, `CHAT_TIMEOUT_SECONDS`, `SCHEDULED_TASK_TIMEOUT_SECONDS`, `UNRESTRICTED_MODE` |
| **Model tokens** | Context and output token limits and the thinking token budget | `MAX_CONTEXT_TOKENS`, `MAX_OUTPUT_TOKENS`, `THINKING_BUDGET_TOKENS` |
| **Context management** | Context summarization, trimming thresholds, and array-length limits | `SUMMARIZATION_TOKENS`, `REDUCTION_MAX_LENGTH`, `REDUCTION_MAX_TOKENS`, `CONTEXT_ARRAY_LIMIT`, `PANEL_TOTAL_MAX_TOKENS` |
| **Rate limits** | Per-minute request and token limits | `RATE_LIMIT_RPM`, `RATE_LIMIT_TPM` |
| **Concurrency and queues** | Concurrent requests, queue wait time, background task concurrency, and the Python process pool | `MAX_CONCURRENT`, `QUEUE_TIMEOUT_MS`, `BACKGROUND_MAX_CONCURRENT`, `PYTHON_POOL_MAX_SIZE` |
| **Logging** | Log level, whether full prompts are logged, and log file rotation | `LOG_LEVEL`, `LOG_FULL_PROMPTS`, `LOG_MAX_SIZE_MB`, `LOG_MAX_BACKUPS`, `LOG_MAX_AGE_DAYS` |
| **Document processing** | Document converter, OCR switch, and OCR service URL | `TDASSET_AI_RUNTIME_DOCUMENT_CONVERTER`, `TDASSET_AI_RUNTIME_LITEPARSE_OCR_ENABLED`, `TDASSET_AI_RUNTIME_LITEPARSE_OCR_SERVER_URL` |

The list shows the parameter, group, value, and apply mode. The **Description** column is hidden by default and can be enabled in the column settings. Click a parameter name to view its details, including its description, default value, scope, bounds or options, constraints, and rationale. The list supports column sorting, column resizing, and CSV export. An administrator with edit permission can click the edit icon on the details page to change a value; values that fail validation cannot be saved.

The **Apply mode** is either **Dynamic** or **Restart required**. For dynamic parameters, the applicable scope is described in the parameter details; most request-related parameters apply to new requests after saving, while requests already in progress keep the previous configuration. Parameters marked **Restart required** take effect only after all AI Agent replicas have been restarted. The page displays a warning icon when the configured value differs from the effective value; hover over it to view the difference. If a restart-required notice appears after an edit, refresh the page after the restart to confirm the result. When version control is enabled, the page may also indicate that the current configuration is a personal draft. In that case, follow the [Version Control](../05-data-protection-and-logs/01-version-control/index.md) workflow to check in and publish it before it takes effect.

:::warning
`UNRESTRICTED_MODE` is for local debugging only. When enabled, the Agent can bypass sandbox path and network restrictions, execute arbitrary shell commands, and skip confirmation before execution and the expert tool allowlist. The page allows this mode to be toggled only when the Agent process starts with `IDMP_AGENT_ALLOW_RUNTIME_UNRESTRICTED=true`; it is unavailable in cloud deployments. Do not enable it in production or shared environments.
:::

## 14.6.2.3 API Connectors

Use **Admin Console → Agentic AI → API Connectors** to register external HTTP APIs that AI pages can call. The list shows each connector's name, Base URL, authentication type, allowed operations, and status. Click **New connector** to register a connector, or **Edit** to modify an existing one.

| Field | Description |
|---|---|
| **Name** | A unique name for the connector in this system, up to 128 characters |
| **Base URL** | The HTTPS address prefix of the external API, up to 512 characters. The actual request URL is the Base URL joined with the operation path. |
| **Auth type** | `NONE`, `BEARER`, `HEADER`, or `QUERY`. `BEARER` sends `Bearer <secret>` in the `Authorization` header; `HEADER` sends the secret in the `X-API-Key` header; `QUERY` adds the secret to the request as the `api_key` query parameter. |
| **Secret** | The credential used for the selected authentication type. The saved secret is not shown in plain text; leave this field blank when editing to keep the current secret. |
| **Status** | Enabled (`active`) or disabled (`disabled`). A disabled connector cannot be called by AI pages. |
| **Allowed operations** | A JSON array. Each item contains `name`, `method`, and `path`; `method` supports only `GET` or `POST`, and `path` must start with `/`. |
| **Description** | An optional description of the connector's purpose, up to 500 characters. |

Example of **Allowed operations**:

```json
[
  {"name": "forecast", "method": "GET", "path": "/forecast"}
]
```

AI pages can call only operations registered on a connector and cannot specify arbitrary URLs or paths. When a connector is disabled, none of its operations can be called. Administrators maintain connectors first, and pages then reference their operations. For API bindings and usage on the page side, see [section 13.7 Pages](../../13-libraries/07-pages.md).
