---
title: Connecting to LLM
sidebar_label: Connecting to LLM
---

# 14.6.1 Connecting to LLM

This section describes system-wide AI connection settings. It corresponds to [section 8.1 Connecting to LLM](../../08-ai-powered-insights/01-connecting-to-llm.md).

Most AI features in IDMP — panel generation, analysis suggestions, the AI Assistant, root cause analysis — require a connection to an external Large Language Model (LLM). IDMP uses an OpenAI-compatible interface, so any LLM provider or self-hosted model that exposes an OpenAI-compatible API can be used.

## 14.6.1.1 About AI Connections

IDMP does not ship with an AI connection and provides no trial key. To use LLM-dependent features — panel generation, analysis suggestions, the AI Assistant, root cause analysis — an administrator must first configure an AI connection. The connection is shared by the whole deployment, and all AI features use it to reach the model service.

Because IDMP uses an OpenAI-compatible interface, a wide range of services can be connected:

| Type | Examples |
|---|---|
| Public cloud services | OpenAI, DeepSeek, Alibaba Cloud Qwen, Moonshot, Zhipu, and others |
| Self-hosted models | Locally deployed instances such as Ollama or vLLM |
| Enterprise gateways | Any other OpenAI-compatible proxy or aggregation gateway |

Without a connection these AI features are unavailable and the interface prompts you to configure one; the rest of the platform is unaffected. You can change the configuration at any time, and keep multiple connections to switch between.

TDgpt-based features (anomaly detection, forecasting, missing data imputation) are independent of the LLM connection. They require the TDgpt module to be installed alongside IDMP.

## 14.6.1.2 Configuring an AI Connection

AI connections are managed under **Admin Console → Agentic AI → Connections**.

To add or edit an AI connection:

1. Go to **Admin Console** → **Agentic AI** → **Connections**.
2. Click **+ Add Connection** and select the **AI** connection type.
3. Fill in the connection fields:

| Field                                 | Required | Description                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Provider**                          | Yes      | The model provider. Choose **Custom Provider** for providers not in the list.                                                                                                                                                                                                                                                               |
| **Connection Name**                   | Yes      | A unique name to identify this AI connection                                                                                                                                                                                                                                                                                                |
| **API URL (OpenAI compatible)**       | Yes      | The base URL of the OpenAI-compatible API (e.g., `https://api.openai.com/v1`)                                                                                                                                                                                                                                                               |
| **API Version**                       | No       | The `api-version` for Azure OpenAI-style endpoints (e.g., `2025-04-01-preview`). When set, requests use the Azure deployment path (`{API URL}/openai/deployments/{model}/chat/completions?api-version=...`); leave blank for standard OpenAI-compatible endpoints.                                                                         |
| **Anthropic API URL**                 | No       | The Anthropic-compatible endpoint. Left blank, it is discovered automatically.                                                                                                                                                                                                                                                              |
| **API Key**                           | No       | The authentication key for the API, encrypted at rest. Leave blank for local deployments that do not require authentication.                                                                                                                                                                                                                |
| **Microsoft Entra ID Authentication** | No       | When enabled, an Entra service principal acquires access tokens. See [Authenticating with Microsoft Entra ID](#authenticating-with-microsoft-entra-id).                                                                                                                                                                                |
| **Default vision model**              | No       | When the main model cannot parse images, this connection describes them. See [Default Vision Model](#14617-default-vision-model). The switch maps to the **Vision** role in the model list: turning it on assigns that role to the Primary model (or the first model when none is Primary); turning it off removes the role from every model. |
| **Additional Headers**                | No       | Custom HTTP headers, one per line, in `Name: Value` format.                                                                                                                                                                                                                                                                                 |
| **Status**                            | No       | Whether this connection is enabled. Only one AI connection can be enabled at a time; enabling a connection disables the others.                                                                                                                                                                                                             |

4. Register at least one model under **Add model** and assign roles to it:

| Field            | Required | Description                                                                                                                                                           |
| ---------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Model name**   | Yes      | Select or type the model name                                                                                                                                         |
| **Display name** | No       | The name shown in lists. Defaults to the model name                                                                                                                   |
| **Roles**        | No       | Primary, Thinking, or Vision. Each role can be assigned to at most one model. See [Two Model Configuration](#14613-two-model-configuration) for how roles map to usage. |
| **Max tokens**   | No       | The output limit of the model                                                                                                                                         |

5. Click **Test Connection** to verify the endpoint and credentials.
6. Click **Save**.

:::note
Switching the provider clears the registered models. Choose the provider first.
:::

#### Authenticating with Microsoft Entra ID

When your model service is hosted on Microsoft Azure and secured by Microsoft Entra ID (formerly Azure Active Directory), enable **Microsoft Entra ID Authentication**. IDMP then acquires an access token with service principal credentials and sends it as a bearer token to the API endpoint, so no API key is needed.

After turning on the switch, fill in the following fields:

| Field                       | Required                          | Description                                                                                                                                                                                                                                      |
| --------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Tenant ID**               | Yes                               | The Microsoft Entra tenant (directory) ID, shown as **Directory (tenant) ID** on the app registration overview page                                                                                                                              |
| **Client ID**               | Yes                               | The client ID (application ID) of the application (service principal), shown as **Application (client) ID** on the app registration overview page                                                                                                |
| **Scope**                   | Yes                               | The scope parameter for token requests. Client-credentials flows require the `/.default` suffix: for direct access to Azure OpenAI, use `https://cognitiveservices.azure.com/.default`; for an internal GenAI proxy, enter the audience URI registered for that proxy plus `/.default` (e.g. `api://bss-daia-cwydap-apim-genai-proxy-tst/.default`). When a single `api://` or `https://` resource URI without `/.default` is entered, the backend appends `/.default` automatically. |
| **Client Secret**           | Either/or                         | The client secret of the service principal, encrypted at rest                                                                                                                                                                                    |
| **Certificate**             | Either/or                         | The PEM content of the service principal certificate (public part), starting with `-----BEGIN CERTIFICATE-----`                                                                                                                                  |
| **Certificate Private Key** | Required when using a certificate | The PEM private key paired with the certificate, encrypted at rest. When authenticating with a certificate, it must be entered together with the certificate.                                                                                    |
| **Token Endpoint**          | No                                | The Entra token issuing endpoint. When left blank, `https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token` is used. Replace it for sovereign clouds such as Microsoft Azure operated by 21Vianet.                                         |

Credential rules:

- You must provide either a **Client Secret** or a **Certificate** together with its **Certificate Private Key**. A token cannot be obtained when both are blank.
- When both are provided, the certificate is used and the client secret is ignored. Enter only the one you intend to use.
- The private key must match the certificate, otherwise the token request fails.
- The client secret and the private key are sensitive values. They are encrypted at rest and no longer shown in plain text after saving.
- Click **Test Connection** to verify the credentials. When no API key is entered, the test acquires a token first and then checks endpoint connectivity and the model list.
- IDMP supports only the **service-principal (client-credentials)** flow (client secret or certificate-signed assertion). Interactive user login (for example Azure CLI / `az login`) and managed identities are **not** supported. Ensure the app registration has been granted application permission and admin consent for the target audience (Azure OpenAI or the corporate GenAI proxy), and that the proxy accepts client-credentials requests from that service principal.

:::note
The Entra token endpoint must belong to the same cloud as the tenant. For Microsoft Azure operated by 21Vianet, set **Token Endpoint** to `https://login.partner.microsoftonline.cn/{tenant}/oauth2/v2.0/token`.
:::

:::tip Azure OpenAI-style endpoints
When connecting to an Azure OpenAI-style endpoint (including direct Azure OpenAI or an Azure API Management GenAI proxy), fill in **API Version** in addition to the Entra credentials:

- Set **API URL** to the gateway base, for example `https://<resource>.openai.azure.com` or `https://<gateway>/genai-proxy/v1`.
- Set **API Version** to the `api-version` the gateway requires, for example `2025-04-01-preview`.
- The model name must be the deployment name; it is used verbatim in the request path.

IDMP then sends requests to `{API URL}/openai/deployments/{model}/chat/completions?api-version={API Version}`. Leave **API Version** blank for standard OpenAI-compatible endpoints.
:::

:::warning Troubleshooting Entra token acquisition failures
Token requests are issued by the IDMP ai-agent backend. Troubleshoot in this order:

1. **Outbound connectivity (test from the IDMP backend container/host, not a workstation)**: verify DNS resolves `login.microsoftonline.com` and port 443 is reachable directly or through the corporate outbound proxy. Run `curl -v --max-time 10 -o /dev/null -w '%{time_namelookup} %{time_connect} %{time_appconnect} %{http_code}\n' https://login.microsoftonline.com/<tenant>/oauth2/v2.0/token` to see which phase stalls; stalling at connect/TLS points to network, firewall, or TLS trust issues.
2. **Proxy and certificates**: if the backend requires an outbound proxy, inject `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` into the ai-agent process environment (make sure `NO_PROXY` does not accidentally include Microsoft login domains). If the corporate proxy uses a private CA, ensure the backend trusts that CA.
3. **Configuration and consent**: verify the tenant ID, client ID, client secret/certificate, scope (`<resource-uri>/.default`), and that the token endpoint matches the tenant cloud. Confirm the app registration is granted the target proxy audience and accepted by the proxy.
4. **Use the error code**: **Test Connection** and the AI Assistant distinguish `entra_token_unreachable` (token endpoint unreachable or timed out — check network/proxy/TLS/endpoint) from `entra_token_rejected` (Entra rejected the request — check tenant/client/credential/scope/consent). Error diagnostics include the token endpoint host, the scope actually sent, attempt count, total elapsed time, and a redacted OAuth error summary; secrets and access tokens are never included.

Each token request times out after about 30 seconds, and transient failures are retried once (about 61 seconds total). Deterministic OAuth 4xx rejections are not retried.
:::

## 14.6.1.3 Two Model Configuration

IDMP uses two separate models from the same AI connection:

- **Q&A Model** — handles everyday interactions: answering natural language queries, generating panel suggestions, creating analysis configurations, and narrating panel insights. This model should be fast and cost-effective.
- **Deep Thinking Model** — handles computationally intensive tasks that benefit from extended reasoning chains, most notably Root Cause Analysis. This model can be slower and more expensive; it is only invoked when deep analysis is explicitly requested.

In the AI Assistant, users can toggle **Deep Thinking** mode to route their query to the Deep Thinking Model instead of the Q&A Model.

## 14.6.1.4 Local Deployment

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

## 14.6.1.5 TLS/SSL Configuration

When the AI server uses a self-signed certificate or a certificate issued by a private CA, IDMP's default TLS verification fails with a PKIX path building error. You need to configure custom CA certificates or skip verification via environment variables.

### Environment Variables

| Variable               | Description                                                                                                                                                              | Default                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| `IDMP_TLS_CA_BUNDLE`   | Custom CA certificate paths. Supports multi-paths (using system path separator — `:` on Linux/macOS, `;` on Windows), directory scanning, and mixed file+directory mode. | Empty (uses system default trust store) |
| `IDMP_TLS_SKIP_VERIFY` | Set to `true` to skip TLS certificate verification (development/test only)                                                                                               | Empty (no skip)                         |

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

## 14.6.1.6 Disabling AI Features

To disable AI features system-wide, click the avatar icon in the top-right corner of the browser, navigate to **Admin Console**, and pause or delete the AI connection.

You can also turn off AI suggestions directly from the analysis list or dashboard list page.

## 14.6.1.7 Default Vision Model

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
