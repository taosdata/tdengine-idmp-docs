---
title: Using TDengine MCP in QwenWork
sidebar_label: QwenWork Integration
---

# 8.14 Using TDengine MCP in QwenWork

**QwenWork** is an AI office client that supports MCP (Model Context Protocol) extensions. Once the TDengine IDMP MCP service is connected, you can query industrial device data, interpret panels, create real-time analyses and visualization panels, and perform device root cause analysis directly inside a QwenWork conversation — without switching back and forth between the IDMP web UI and the AI chat.

This guide uses QwenWork **desktop version 1.3.1 (Personal Free)** and walks through the full flow from obtaining an API Key to completing a root cause analysis.

:::info Versions and prerequisites

- QwenWork desktop **1.3.1** or later (the Personal Free edition is sufficient)
- Network access to your IDMP service (this guide uses `http://localhost:6042`)
- Permission in IDMP to view devices, attributes and panel data

:::

## 8.14.1 How the integration works

QwenWork connects to the MCP endpoint exposed by IDMP over **Streamable HTTP** and authenticates with a **personal API key**. Every tool call is scoped to the RBAC permissions of the user who owns that key, and permission changes take effect immediately.

```text
QwenWork (desktop)
   │  MCP Streamable HTTP + Bearer <API key>
   ▼
IDMP tda-server  http://<host>:<port>/api/v1/mcp/stream
   │  proxy forwarding + authentication
   ▼
MCP service (tools: elements / attributes / panels / analyses / events)
   │
   ▼
TDengine / IDMP metadata and business data
```

The integration has three parts:

| Part            | Purpose                                             | Required    |
| --------------- | --------------------------------------------------- | ----------- |
| **Connector**   | Declares the MCP service URL and auth header        | Yes         |
| **Skills**      | Provide domain methodology (RCA, panel creation, …) | Recommended |
| **Expert kits** | Bundle skills into role-specific experts            | Recommended |

## 8.14.2 Obtain an IDMP API key

1. Sign in to the IDMP web UI.
2. Click your **avatar** in the top-right corner and open **Profile Settings**.
3. Open the **API Key** tab, click create, and generate a key prefixed with `api_`.
4. Copy and store the key securely — it is shown in full only once.

:::warning

An API key is equivalent to your account credentials. Never commit it to a repository or share it. If you suspect a leak, delete it in Profile Settings and generate a new one immediately.

:::

## 8.14.3 Add the MCP connector

1. Open QwenWork and go to **Extensions → Connectors** in the left sidebar.
2. Click **Add** in the top-right corner and choose **Fill in manually** (you may also choose **Paste JSON**; see 8.14.6).

| Field                 | Value                                     | Notes                                                                                      |
| --------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Server type**       | `Streamable HTTP`                         | Matches the IDMP MCP endpoint protocol                                                     |
| **Server name**       | `tdengine`                                | Any recognizable name                                                                      |
| **Server URL**        | `http://localhost:6042/api/v1/mcp/stream` | Replace with your IDMP host and port                                                       |
| **Headers**           | `Authorization` = `Bearer api_xxx`        | Replace `api_xxx` with the key from 8.14.2; keep a single space between Bearer and the key |
| **Timeout (seconds)** | `60`                                      | Use at least 60 for long-running tasks such as RCA                                         |

3. Click **Add** to save.

## 8.14.4 Verify the connector

Open the **Connectors → Installed** tab; a connector named `tdengine` should be listed.

- Its status should show as connected, and expanding it shows the tool list (element queries, panel queries, analysis creation, RCA tools, and so on).
- If the status is abnormal or the tool list is empty, see 8.14.8.

## 8.14.5 Upload skills and expert kits

The skill and kit packages above are ZIP archives. To obtain them, run `make qianwen` inside the `mcp-tdengine-idmp` module directory of the IDMP source repository (see `qianwen/README.md` in that module).

### Upload skills

1. Go to **Extensions → Skills** in the left sidebar and click **Add** in the top-right corner.
2. Choose **Upload skill** and upload the following four packages one by one:

| Skill package                  | Capability                                           |
| ------------------------------ | ---------------------------------------------------- |
| `tdengine-create-analysis.zip` | Create real-time analyses from structured parameters |
| `tdengine-create-panel.zip`    | Create visualization panels                          |
| `tdengine-rca.zip`             | Device fault root cause analysis                     |
| `tdengine-data-insights.zip`   | Interpret panel and attribute data                   |

3. Open the **Skills → Installed** tab and confirm all four skills are installed.

### Upload expert kits

1. Go to **Extensions → Expert Kits** in the left sidebar and click **Add** in the top-right corner.
2. Choose **Upload kit** and upload:

| Kit package                 | Experts                                 | Skills                        |
| --------------------------- | --------------------------------------- | ----------------------------- |
| `tdengine-analysis-kit.zip` | Data Analyst, Realtime Monitor          | Create Analysis, Create Panel |
| `tdengine-ops-kit.zip`      | Equipment Diagnostician, Product Expert | RCA, Data Insights            |

3. Open the **Expert Kits → Installed** tab and confirm both kits are installed.

:::tip

Expert kits already bundle skills and experts. If your QwenWork build supports kit upload, you can skip the "Upload skills" step. Uploading skills individually is useful when you want to enable or combine them selectively.

:::

## 8.14.6 Use the paste-JSON connector option (alternative)

If you choose **Paste JSON**, paste the following and replace `<API key>` with your actual key:

```json
{
  "mcpServers": {
    "tdengine": {
      "url": "http://localhost:6042/api/v1/mcp/stream",
      "type": "streamableHttp",
      "headers": {
        "Authorization": "Bearer <API key>"
      },
      "timeout": 60000
    }
  }
}
```

The result is identical to filling in the form manually.

## 8.14.7 Start a conversation and verify

1. Go to **New Task** in the left sidebar (or pick an expert on the workbench first).
2. Enter a prompt, for example a device fault investigation:

```text
Scan recent severe alerts and perform a root cause analysis on the most severe one
```

3. Wait for the agent to finish its tool calls. The result includes an event summary, evidence chain, probable causes and recommended actions.

Other common examples:

| Scenario             | Prompt                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------- |
| Device overview      | `Scan the environment: how many devices and monitoring metrics are defined`               |
| Data retrieval       | `Pick a device with recent data and show its metrics from the last 24 hours`              |
| Panel interpretation | `Pick a visualization panel, read its chart configuration and metrics, and interpret it`  |
| Create analysis      | `Build a real-time analysis for a device that alerts when a key metric goes out of range` |

At the time of writing, the root cause analysis scenario runs end-to-end and returns a structured conclusion.

## 8.14.8 Troubleshooting

| Symptom                                                                  | Likely cause                                            | Resolution                                                                                                          |
| ------------------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Connector status is abnormal and logs show `timeout of 10000ms exceeded` | The MCP service is not ready, or the URL is unreachable | Verify the IDMP service is reachable and that `/api/v1/mcp/stream` responds; set the timeout to 60 seconds          |
| Tool list is empty after adding the connector                            | Authentication failed                                   | Check that the header is `Authorization`, the value starts with `Bearer` plus a space, and the key is not truncated |
| 401 `Bearer token is invalid or expired`                                 | Invalid or deleted key                                  | Regenerate the key in IDMP Profile Settings and update the connector                                                |
| 403                                                                      | The user lacks permission                               | Generate a key with an account that has the required data permissions, or adjust the role in IDMP                   |
| Skill or kit upload fails                                                | Package structure does not match platform requirements  | A kit must contain `.qwenwork-plugin/plugin.json` (with a `name` field) at the ZIP root or one directory below      |
| Tools unavailable during chat                                            | Connector is not enabled                                | Confirm the connector is enabled under **Connectors → Installed**                                                   |

## 8.14.9 Permissions and security

- **Permission scoping**: every tool call in QwenWork runs as the IDMP user who owns the API key and follows the same RBAC rules.
- **Immediate effect**: after you change that user's role or permissions in IDMP, the next tool call from QwenWork uses the new permissions; no reconfiguration is needed.
- **Read/write boundary**: read-only tools (data queries, panel reads, RCA) do not modify IDMP data; write tools (create analysis, create panel) persist changes — state your intent explicitly in the prompt.
- **Credential storage**: the API key is stored only in the connector configuration inside your QwenWork account, not in IDMP logs or business data.

:::warning Execution confirmation

QwenWork does not provide a secondary confirmation card for tool execution. Write operations such as creating analyses or panels run immediately, so ask the agent to outline the plan and wait for your confirmation before executing.

:::
