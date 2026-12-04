---
title: Connecting to LLM
sidebar_label: Connecting to LLM
---

# 8.1 Connecting to LLM

Most AI features in IDMP — panel generation, analysis suggestions, the AI Assistant, root cause analysis — require a connection to an external Large Language Model (LLM). IDMP uses an OpenAI-compatible interface, so any LLM provider or self-hosted model that exposes an OpenAI-compatible API can be used.

## 8.1.1 Supplying Your Own AI Connection

IDMP does not ship with an AI connection and provides no trial key. To use LLM-dependent features — panel generation, analysis suggestions, the AI Assistant, root cause analysis — you must configure an AI connection of your own.

Because IDMP uses an OpenAI-compatible interface, a wide range of services can be connected:

| Type | Examples |
|---|---|
| Public cloud services | OpenAI, DeepSeek, Alibaba Cloud Qwen, Moonshot, Zhipu, and others |
| Self-hosted models | Locally deployed instances such as Ollama or vLLM |
| Enterprise gateways | Any other OpenAI-compatible proxy or aggregation gateway |

Without a connection these AI features are unavailable and the interface prompts you to configure one; the rest of the platform is unaffected. You can change the configuration at any time, and keep multiple connections to switch between.

TDgpt-based features (anomaly detection, forecasting, missing data imputation) are independent of the LLM connection. They require the TDgpt module to be installed alongside IDMP.

## 8.1.2 Configuring an AI Connection

AI connections are managed under **Admin Console → Agentic AI → Connections**.

To add or edit an AI connection:

1. Go to **Admin Console** → **Agentic AI** → **Connections**.
2. Click **+ Add Connection** and select the **AI** connection type.
3. Fill in the connection fields:

| Field | Description |
|---|---|
| **Connection Name** | A unique name to identify this AI connection |
| **API Endpoint** | The base URL of the OpenAI-compatible API (e.g., `https://api.openai.com/v1`) |
| **API Key** | The authentication key for the API. Leave blank for local deployments that do not require authentication. |
| **Q&A Model** | The model used for standard natural language queries and panel/analysis generation (e.g., `gpt-4o`) |
| **Deep Thinking Model** | The model used for complex analytical tasks that require extended reasoning, such as root cause analysis (e.g., `o1` or `o3`) |

1. Click **Test Connection** to verify the endpoint and credentials.
2. Click **Save**.

## 8.1.3 Two Model Configuration

IDMP uses two separate models from the same AI connection:

- **Q&A Model** — handles everyday interactions: answering natural language queries, generating panel suggestions, creating analysis configurations, and narrating panel insights. This model should be fast and cost-effective.
- **Deep Thinking Model** — handles computationally intensive tasks that benefit from extended reasoning chains, most notably Root Cause Analysis. This model can be slower and more expensive; it is only invoked when deep analysis is explicitly requested.

In the AI Assistant, users can toggle **Deep Thinking** mode to route their query to the Deep Thinking Model instead of the Q&A Model.

## 8.1.4 Local Deployment

For organizations running a self-hosted LLM (such as a locally deployed Ollama or vLLM instance), set the **API Endpoint** to the local service URL and leave the **API Key** blank if the service does not require authentication. As long as the service exposes an OpenAI-compatible API, all IDMP AI features work without modification.

> **Note**: For self-hosted LLM deployments, to ensure the product's AI features function properly, it is recommended to use models at the capability level of **Qwen/Qwen3.5-27B** or above.
>
> Below is a list of recommended reference models (ranked by priority from highest to lowest):
>
> - `qwen3.5-plus`
> - `glm-5.2`
> - `kimi-k2.6`
> - `deepseek-v4-pro`
> - `Qwen/Qwen3.5-27B` (**Recommended Configuration**)
> - `gpt-oss-120b`
> - `gemma-4-31b-it`

## 8.1.5 TLS/SSL Configuration

When the AI server uses a self-signed certificate or a certificate issued by a private CA, IDMP's default TLS verification fails with a PKIX path building error. You need to configure custom CA certificates or skip verification via environment variables.

### Environment Variables

| Variable | Description | Default |
|---|---|---|
| `IDMP_TLS_CA_BUNDLE` | Custom CA certificate paths. Supports multi-paths (using system path separator — `:` on Linux/macOS, `;` on Windows), directory scanning, and mixed file+directory mode. | Empty (uses system default trust store) |
| `IDMP_TLS_SKIP_VERIFY` | Set to `true` to skip TLS certificate verification (development/test only) | Empty (no skip) |

Both variables also fall back to the Java system property of the same name.

### Using IDMP_TLS_CA_BUNDLE

**Single PEM file:**

```bash
export IDMP_TLS_CA_BUNDLE=/etc/idmp/certs/ca.pem
```

**Multiple files (using system path separator):**

```bash
export IDMP_TLS_CA_BUNDLE=/etc/idmp/certs/ca1.pem:/etc/idmp/certs/ca2.crt
```

**Directory scanning** (auto-discovers all `.pem` and `.crt` files):

```bash
export IDMP_TLS_CA_BUNDLE=/etc/idmp/certs/
```

**Mixed mode:**

```bash
export IDMP_TLS_CA_BUNDLE=/etc/idmp/certs/ca.pem:/etc/idmp/certs/extra/
```

### Using IDMP_TLS_SKIP_VERIFY

```bash
export IDMP_TLS_SKIP_VERIFY=true
```

> **Note**: `IDMP_TLS_SKIP_VERIFY` is only recommended for development and testing. Production environments should use `IDMP_TLS_CA_BUNDLE` with proper CA certificates.

### Docker Compose Example

```yaml
services:
  idmp:
    image: tdengine/idmp:latest
    environment:
      - IDMP_TLS_CA_BUNDLE=/etc/idmp/certs/ca.pem
      # - IDMP_TLS_SKIP_VERIFY=true  # development only
    volumes:
      - /path/to/certs:/etc/idmp/certs:ro
```

### How It Works

IDMP uses a **Composite TrustManager** strategy: it first attempts verification using the system trust chain, and falls back to the custom CA bundle if system verification fails. This means public certificates in the system CA store remain valid and TLS connections to other services are unaffected.

## 8.1.6 Disabling AI Features

To disable AI features system-wide, click the avatar icon in the top-right corner of the browser, navigate to **Admin Console**, and pause or delete the AI connection.

You can also turn off AI suggestions directly from the analysis list or dashboard list page.

## 8.1.7 Default Vision Model

When the Q&A model or the deep thinking model does not accept image input, designate an image-capable AI connection as the **Default vision model**. When a user attaches an image in the AI assistant, this connection first describes the image content, and the main model answers from the extracted text. PDF files still use document conversion and are unaffected by this setting.

:::note
The default vision model is an explicit image-processing channel: whenever one is configured and it is not the same connection as the current main model, attached images are transcribed first and the original images are no longer sent to the main model. If the main model accepts images and you want it to read them directly, do not set a default vision model.
:::

### Configuration

1. Go to **Admin Console** → **Agentic AI** → **Connections**.
2. Edit an image-capable AI connection, or create a new AI connection.
3. Turn on **Default vision model** and save.

The **Default vision model** column in the connection list marks the active connection with a **Vision** tag. Only one connection can be the default vision model at a time; setting another connection as default clears the previous one.

### Behavior

- Whenever a default vision model is configured and it is not the same connection as the current main model, attached images are transcribed first and the main model receives the text instead of the original images; without a default vision model, or when the vision call fails, the original images still go to the main model.
- When the fallback runs, the answer footer shows a **Vision model** tag. Hover over the tag to see the vision model name, input and output token counts, and parsing duration.
- AI metrics record the vision model calls and token usage for capacity and cost analysis.
- Each image description adds one model call and additional latency. For image-heavy work, choose a connection with strong vision capability.
- With a default vision model configured, the AI assistant parses screenshots in overlapping high-resolution tiles to improve the recognition of small tags.
