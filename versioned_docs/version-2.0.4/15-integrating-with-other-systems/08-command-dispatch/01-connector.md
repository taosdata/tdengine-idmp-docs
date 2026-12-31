---
title: 开发和部署
sidebar_label: 开发与部署
---

# 15.8.1 开发和部署

IDMP 发行版内置的 Connector 覆盖 OPC UA 与飞书项目等常见目标系统。当目标系统不在覆盖范围内时，需要自行开发 Connector：使用 TDengine 提供的 Connector SDK 实现一个独立进程，把目标系统的协议调用封装成 manifest 中的指令，注册到 ICF 后即可在 IDMP 中配置连接、创建指令任务并下发。

本页面向 Connector 开发者，前半部分说明开发模型、SDK 使用、适配器实现、manifest 编写、本地调试与打包；后半部分说明安装包在服务器上的放置规则、扫描与连接创建。连接、指令任务与实际下发的使用方式见 [15.8 指令下发](./index.md)。

## 15.8.1.1 开发模型与职责划分

ICF 与 Connector 之间只使用两条 gRPC 通道：Connector 主动调用 `Register` 注册身份与 manifest，随后打开双向流 `Control` 接收业务指令。除注册与控制流之外，ICF 不向 Connector 发起对象发现、读写或订阅请求，指令统一通过 `ExecuteCommand` 下发。因此开发工作集中在「实现适配器」和「生成 manifest」两件事上，通信、心跳、并发与生命周期由 SDK 承担。

| 层次 | 职责 |
|---|---|
| ICF（IDMP 后端） | 包登记与实例生命周期、指令准入（权限、幂等、限额）、先记录后发送、执行状态与结果、审计 |
| Connector SDK | 读取受控启动输入、注册、上报 manifest、会话与心跳租约、重连、并发队列与背压、排空与关闭、退出摘要 |
| 适配器（需要开发） | 连接目标系统、生成 manifest、把指令 ID 与输入映射为目标系统调用、组装输出、分类错误与诊断 |

一个 Connector 进程由一个 ICF 实例启动，工作目录为该实例的安装目录。Connector 不能独立常驻运行：未获得 ICF 下发的启动输入时，标准入口会拒绝启动并退出。

## 15.8.1.2 开发环境要求

Connector 入口必须是原生可执行文件，由 ICF 以子进程方式拉起；当前 Connector SDK 为 Rust 实现。

| 项目 | 要求 |
|---|---|
| 语言与工具链 | Rust 1.94.0（由 SDK 套件固定的 `rust-toolchain.toml` 约束），需要 `protoc` |
| 依赖获取 | 首次构建需要访问 crates.io 或已预热的本地 Cargo 缓存 |
| 目标平台 | 构建产物平台必须与部署 IDMP 的服务器一致（`macos`、`linux`、`windows` × `arm64`、`x86_64`） |
| 调试工具 | SDK 套件内的 `icf` 命令行工具（`new`、`debug`、`package`、`validate`） |

## 15.8.1.3 准备 SDK 开发套件

Connector SDK 以版本化套件形式提供，套件内包含运行库源码、协议定义、最小模板、`icf` 工具和文档。取得压缩包与配套的 `SHA256SUMS` 后，先在空目录中校验再解压。以下命令中的版本号与平台按实际套件替换。

```bash
# 校验压缩包完整性；输出应显示包名与 OK，失败时不要继续
shasum -a 256 -c SHA256SUMS

# 解压套件
tar -xzf icf-sdk-1.0.1-macos-arm64.tar.gz

# 进入套件目录，并用套件内的清单再次核对文件
cd icf-sdk-1.0.1-macos-arm64
shasum -a 256 -c SHA256SUMS

# 将套件的 bin 目录置于 PATH 最前，确认工具可用
export PATH="$PWD/bin:$PATH"
icf --version
```

`icf --version` 会同时打印 SDK 版本与控制协议版本，例如 `icf 1.0.1; SDK 1.0.1; control protocol 1.0`。`export` 只对当前终端会话有效，新终端需要重新设置；也可以直接用 `bin/icf` 调用。

| 子命令 | 用途 |
|---|---|
| `icf new` | 从最小模板生成独立的 Connector 工程 |
| `icf debug` | 启动真实 Connector 进程，对接模拟 ICF 并按场景断言，产出报告 |
| `icf validate` | 静态校验工程或安装包，不执行程序 |
| `icf package` | 把已构建的程序收集为可分发的安装包 |

各子命令参数用 `icf <子命令> --help` 查看。

## 15.8.1.4 生成工程骨架

在 SDK 套件之外的开发目录中生成工程。工程只包含一个内存演示适配器，通信与注册链路完整，可用于确认工具链和调试流程。

```bash
# 生成工程；--display-name 为 IDMP 中显示的 Connector 名称
icf new my-connector --display-name "My Connector"

# 进入工程并构建 release 程序
cd my-connector
cargo build --release

# 首次构建后保存 Cargo.lock，后续构建使用锁定依赖
cargo test --locked

# 用已构建程序跑一轮内存场景，确认注册、执行与清理链路
icf debug --project . --binary target/release/my-connector \
  --config debug/local.json --scenario debug/write-setpoint.json \
  --report-dir reports/baseline
```

`icf debug` 退出码为 0 表示场景断言通过。此时工程结构如下：

| 路径 | 说明 |
|---|---|
| `manifest.json` | 安装包 manifest，声明类型、版本、平台与入口；扫描和启动器使用 |
| `src/main.rs` | 标准入口：构造 `ConnectorRuntime` 并调用 `run_from_stdio()` |
| `src/adapter.rs` | 适配器实现，替换为目标系统访问逻辑的位置 |
| `tests/memory.rs` | 针对内存适配器的单元测试 |
| `debug/` | 本地调试用的配置与场景文件 |
| `docs/development.md` | 生成工程内的适配器实现说明 |
| `.icf/sdk-<版本>/` | 版本化本地 SDK 依赖，不引用外部路径 |

## 15.8.1.5 实现适配器

适配器实现 `ConnectorAdapter` trait，SDK 通过它获取 manifest 并执行指令。`manifests`、`execute_command`、`health` 必须实现，其余方法有默认实现。

| 方法 | 职责 |
|---|---|
| `manifests` | 启动时一次生成各语言的运行时 manifest；目标系统不可达时仍须返回 manifest，并通过 `health` 报告问题 |
| `execute_command` | 校验输入、转换类型、调用目标系统、组装输出、给出统一错误码与原始诊断 |
| `cancel` | 目标系统支持取消时的实现；缺省返回不支持 |
| `health` | 返回实例级可用性；不按目标对象拆分 |
| `drain` | 停止接收新业务并在剩余时间内处理在途调用 |
| `close` | 释放目标连接与临时资源；确实释放完成才返回 `true` |
| `max_concurrent_executions` | 适配器可承受的并发指令数，缺省为 1 |

实现时必须遵守以下约束，它们直接决定执行记录是否可信：

- **指令 ID 稳定。** Action 保存的是指令 ID，每次重新生成 manifest 时同一业务指令的 `id` 必须保持不变。
- **先校验后下发。** 输入缺失、类型不符或超出范围时，必须在调用目标系统之前返回错误，发送确定性保持 `NOT_SENT`。
- **先登记再调用。** 真正提交给目标系统之前调用 `begin_dispatch()`；登记成功只表示进入可能发送阶段，此时发送确定性仍为 `UNKNOWN`。
- **只记录有证据的状态。** 拿到目标系统的明确证据后才调用 `record_delivery_state(DeliveryState::Sent)`；`SENT` 不能回退。
- **不确定就不猜。** 超时、断链导致结果无法确认时按 `UNKNOWN` 返回，由用户核对目标系统状态；SDK 与 ICF 都不会自动重发。
- **释放要如实。** 资源未能完全释放时 `close` 返回 `false`，ICF 会把本次关闭记为不完整。
- **不阻塞心跳。** 阻塞式目标库必须隔离到有界执行资源中，不能占用通信任务。

下面的片段取自最小模板，省略了具体目标访问代码，仅展示结构。完整可运行实现见 `icf new` 生成的 `src/adapter.rs`。

```rust
use icf_sdk::{icf_protocol::*, manifest as m, *};

struct MyAdapter {
    // 目标系统客户端、配置快照等
}

impl ConnectorAdapter for MyAdapter {
    // 启动时调用一次；目标不可达也要返回 manifest，并通过 health 报告
    fn manifests(&self) -> SdkFuture<'_, Vec<LocalizedManifest>> {
        Box::pin(async { Ok(vec![/* 各语言运行时 manifest */]) })
    }

    fn execute_command(
        &self,
        context: OperationContext,
        request: ExecuteCommandRequest,
    ) -> SdkFuture<'_, ExecuteCommandResponse> {
        Box::pin(async move {
            // 1. 校验指令 ID 与输入；失败时返回 FAILED + NOT_SENT
            // 2. 提交目标系统前登记派发
            context.begin_dispatch()?;
            // 3. 调用目标系统
            // 4. 有明确证据时记录发送确定性
            context.record_delivery_state(DeliveryState::Sent)?;
            // 5. 返回执行状态、输出、错误与诊断
            Ok(ExecuteCommandResponse { result: Some(CommandResult { /* ... */ ..Default::default() }) })
        })
    }

    // 实例级可用性，供连接详情与健康检查展示
    fn health(&self) -> SdkFuture<'_, TargetHealth> {
        Box::pin(async { Ok(TargetHealth { /* ... */ }) })
    }
}
```

## 15.8.1.6 编写 manifest

manifest 分为两层：安装包内的 `manifest.json` 参与包校验与启动，供扫描使用；启动后由适配器补齐 `connection` 与 `commands`，SDK 在注册前合并并上报。两层使用同一套字段，`connection` 与 `commands` 不参与包摘要计算，因此运行时补齐不会让包校验失败。

### 安装包 manifest 字段

安装包 manifest 只需要启动与登记所需的最小信息，ICF 扫描时会按 schema 校验。

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | 是 | Connector 类型标识，全局稳定，建议小写短横线 |
| `version` | 是 | 包版本，SemVer；Rust 工程以 `Cargo.toml` 的 `package.version` 为准，两者不一致时打包与校验都会失败 |
| `display_name` | 是 | 显示名称 |
| `description` | 否 | 显示说明 |
| `vendor` | 否 | 提供方 |
| `language` | 是 | manifest 中显示文字的语言，取值 `zh`、`en`、`de`、`es`、`ko` |
| `platform_os` / `platform_arch` | 是 | 包平台，必须与部署服务器一致 |
| `entrypoint.path` / `entrypoint.args` | 是 | 包内可执行入口及参数；路径必须位于 `bin/` 下 |
| `manifest_preview.args` | 否 | 离线预览命令参数，用于创建连接前读取连接属性定义 |

### 连接属性

`connection.properties` 描述目标连接的字段，ICF 只读展示，编辑能力由 `connection.editable` 声明。每个属性给出当前配置值；敏感属性标记 `secret: true`，不携带 `value`，只用 `configured` 表示是否已配置。

### 指令

`commands` 是指令集合对象：`display_name` 为集合标题，`items` 为指令数组。每条指令声明 `id`、`display_order`、`display_name`、`description`、`inputs`、`outputs`。指令只描述「需要填写什么、会返回什么」，最终写值、调用方法还是调用业务接口，由适配器按 `id` 决定。

划分指令时遵循以下原则：

- 一个输入只能有一套类型、范围和单位；目标对象的类型、范围或单位不同时必须拆成不同指令。
- 需要一起下发的多个值放在同一条指令的多个输入中，例如报警下限与上限。
- 互斥操作各自是一条指令，例如启动、停止、复位；manifest 不描述指令之间的关系。
- 参数之间的业务约束（如「下限小于上限」）由适配器或目标系统校验，违反时通过执行结果返回错误。

### 参数描述

连接属性、指令输入和指令输出共用一套参数描述，但各区域允许的字段不同。

| 字段 | 说明 |
|---|---|
| `name` | 参数名，指令内唯一；适配器按名称读取输入值 |
| `sequence` | 参数序号，从 1 开始；适配器按序号组装参数 |
| `display_name` / `description` | 标签与提示文字 |
| `type` | 数据类型，见下表 |
| `required` | 是否必填（输入） |
| `options` | 枚举项 `[{ value, label }]`，`enum` 必填 |
| `default` | 默认值 |
| `minimum` / `maximum` | 数值闭区间 |
| `minLength` / `maxLength` | 字符串长度范围 |
| `unit` | 单位 `{ display_name, description }` |
| `placeholder` / `multiline` / `multiple` | 输入框占位提示、多行、多值 |
| `value` / `secret` / `configured` | 仅连接属性：当前值、敏感标记、是否已配置 |

支持的 `type`：`boolean`、`string`、`enum`、`int8`、`int16`、`int32`、`int64`、`uint8`、`uint16`、`uint32`、`uint64`、`float`、`double`、`bytes`、`timestamp`。`int64`、`uint64` 及其枚举值在 JSON 中以十进制字符串表达，避免前端精度损失；`timestamp` 使用 RFC 3339 UTC 字符串。

### 示例

以下示例省略了包平台与版本细节，展示连接属性与一条带两个输入的指令。

```json
{
  "name": "my-connector",
  "display_name": "My Connector",
  "version": "0.1.0",
  "language": "zh",
  "platform_os": "linux",
  "platform_arch": "x86_64",
  "entrypoint": { "path": "bin/my-connector", "args": [] },
  "manifest_preview": { "args": ["--print-manifest", "--offline"] },
  "connection": {
    "display_name": "连接信息",
    "properties": [
      { "name": "endpoint", "display_name": "服务地址", "type": "string", "value": "http://10.0.0.10:8080" },
      { "name": "password", "display_name": "密码", "type": "string", "secret": true, "configured": true }
    ]
  },
  "commands": {
    "display_name": "指令",
    "items": [
      {
        "id": "write-setpoint",
        "display_order": 1,
        "display_name": "写入设定值",
        "description": "把新的温度设定值写入目标对象",
        "inputs": [
          {
            "name": "target",
            "sequence": 1,
            "display_name": "目标对象",
            "type": "enum",
            "required": true,
            "options": [{ "value": "reactor01", "label": "反应釜 01" }]
          },
          {
            "name": "value",
            "sequence": 2,
            "display_name": "设定值",
            "type": "double",
            "required": true,
            "minimum": 0,
            "maximum": 200,
            "unit": { "display_name": "°C", "description": "摄氏度" }
          }
        ],
        "outputs": [
          { "name": "applied", "sequence": 1, "display_name": "已应用", "type": "boolean" }
        ]
      }
    ]
  }
}
```

### 多语言

一份 manifest 只含一种语言。需要多语言时由适配器生成多份，各语言的 `name`、`id`、`type`、`options[].value` 必须一致。ICF 按请求语言选取，缺少时回退到 `en`，再回退到已存储的首份内容。目标系统自己提供的文字保持原样，不翻译。

## 15.8.1.7 读取连接配置

连接参数有两种来源，由 manifest 的 `connection.editable` 决定，适配器需要在启动时按对应方式读取。

| 模式 | 声明 | 配置来源 | 适用场景 |
|---|---|---|---|
| 只读配置 | `connection.editable` 缺省或为 `false` | Connector 自身的配置文件（通常在安装目录 `config/` 下，也可由环境变量指定路径） | 配置内容不由 IDMP 用户维护，例如依赖本机 CLI 认证的接入 |
| 可编辑连接 | `connection.editable: true` | 用户在 IDMP 连接页面填写，启动时通过环境变量 `ICF_CONNECTION_CONFIG` 传入实例私有 JSON 文件 | 同一 Connector 需要连接多个不同目标系统 |

可编辑连接的约定：

- 启动时若环境变量缺失或文件无效，必须启动失败并报告原因，不能回退到安装目录的默认配置。
- 实例 JSON 是「属性名到值」的扁平对象，包含 manifest 中声明的全部属性；敏感属性以明文传给进程，只在进程内存和实例私有文件中出现。
- 用户修改配置后需要重新启动实例才生效；运行期间不会热更新。

无论哪种模式，进程工作目录都是安装目录，相对路径以安装目录为基准。包内 `config/` 下的文件不参与摘要校验，允许部署后修改；其余文件改动会导致包校验失败。

:::warning
敏感值只能出现在实例私有配置中。密码、私钥、令牌不得写入 manifest、日志、命令行参数或执行结果；诊断信息在发送给 ICF 前也会按已知凭据过滤，但适配器自行打印的内容仍需自行负责。
:::

## 15.8.1.8 受控启动与退出

ICF 以「入口文件 + `entrypoint.args` + `--bootstrap-stdin`」启动进程，并向标准输入写入一份 JSON 后关闭。适配器不需要解析这些内容，SDK 的标准入口会完成读取、注册与建流。

| 启动字段 | 说明 |
|---|---|
| `bootstrap_schema_version` | 固定为 `1.0.0` |
| `gateway_url` | ICF 网关地址；明文为本机回环显式端口，TLS 时为 `https` |
| `instance_id` / `generation` | 实例标识与本次启动代次 |
| `bootstrap_token` | 启动凭据，用于注册 |
| `startup_timeout_ms` / `shutdown_timeout_ms` | 启动与关闭期限 |
| `tls_server_name` / `ca_bundle_path` | 仅 TLS 模式提供 |

退出时进程向标准错误输出一条 `kind=runtime_exit` 摘要，包含原因、错误、资源是否释放以及未完成与不确定的请求数；父进程有界读取标准输出与标准错误，标准输出不承载控制协议。

| 退出码 | 含义 |
|---|---|
| 0 | 正常关闭或收到终止信号，且资源全部释放 |
| 2 | 启动失败，例如缺少启动输入、配置无效 |
| 3 | 运行期故障，但清理完成 |
| 4 | 存在未释放资源、未完成或结果不确定的请求 |

## 15.8.1.9 本地调试

`icf debug` 启动真实的 Connector 子进程，同时提供模拟 ICF 与受控启动输入，按场景文件驱动操作并输出报告。该命令不会自动构建，需先自行编译。

```bash
cargo build --release --locked

# 明文传输（默认），配置与场景为本轮输入，报告目录必须不存在
icf debug --project . --binary target/release/my-connector \
  --config debug/local.json --scenario debug/write-setpoint.json \
  --report-dir reports/run-01

# 显式 TLS 调试，工具会生成并读取测试证书
icf debug --project . --binary target/release/my-connector \
  --config debug/local.json --scenario debug/write-setpoint.json \
  --report-dir reports/run-tls --transport tls

# 直接用安装包调试，验证包内入口在脱离源码后仍可运行
icf debug --package dist/my-connector-0.1.0-linux-x86_64.tar.gz \
  --config debug/local.json --scenario debug/write-setpoint.json \
  --report-dir reports/run-package
```

`--config` 提供目标配置与测试输入，`--scenario` 描述请求、断言与清理步骤，`--report-dir` 每轮必须使用新目录，避免覆盖上一轮证据。判定以 `report.json` 为准，`report.md` 由它生成。

| 退出码 | 含义 |
|---|---|
| 0 | 场景断言通过 |
| 1 | 场景断言失败 |
| 2 | 输入预检被拒绝 |
| 3 | 工具自身错误 |
| 4 | 证据不足，结论不确定 |

报告中的 `PASS` 只表示场景预期得到满足。已发送但未结束的指令列在 pending 中，无法确认结果的列在 uncertain 中，都不能当作执行成功。`icf debug` 是有期限的场景化工具，不会让进程长期驻留；需要更长时间的观察时，应把操作、观察与清理步骤写成明确的场景。

## 15.8.1.10 打包与静态校验

```bash
# 静态校验工程描述与已构建入口，不执行程序
icf validate --project . --binary target/release/my-connector --report-dir reports/project-check

# 生成安装包；平台参数必须与 manifest 及可执行文件一致
icf package --project . --binary target/release/my-connector \
  --platform linux-x86_64 --output-dir dist

# 对已生成的归档再做一次静态校验
icf validate --package dist/my-connector-0.1.0-linux-x86_64.tar.gz --report-dir reports/package-check
```

安装包解包根目录下的文件固定为以下几类，多余文件会导致校验失败。

| 路径 | 说明 |
|---|---|
| `manifest.json` | 安装包 manifest |
| `checksums.sha256` | 完整性清单，覆盖除自身外的全部文件 |
| `bin/<entrypoint>` | 原生可执行入口，需具备执行权限 |
| `config/` | 部署后可修改的配置文件（可选） |
| `docs/README.md` / `docs/CHANGELOG.md` | 包内说明与变更记录，必需 |
| `licenses/` | 许可正文与修改后的第三方源码（可选，随二进制分发时必需） |

打包要点：

- 归档名为 `<name>-<version>-<platform>.tar.gz`，与 manifest 中的名称、版本、平台一致。
- 包的对外身份是 `name` + `version`，并绑定内容摘要；同一个 `name` + `version` 一旦登记，内容不允许再变，否则扫描会判定为与既有内容冲突。内容有变化时必须提升 `version`。
- `config/` 之外的文件都在校验范围内，打包后手工修改包内文件会导致部署时校验失败。
- 静态校验通过只表示结构与平台符合要求，不表示目标系统访问已验证；报告中 `runtime_verified` 为 `false`。

## 15.8.1.11 部署约束

开发完成并生成安装包后，把包放到 IDMP 服务器的连接器根目录，经扫描登记、创建连接即可使用。部署前需要确认以下前提。

| 约束 | 说明 |
|---|---|
| 同机部署 | Connector 与 IDMP 后端运行在同一台服务器上，通过本机回环连接 ICF 网关；跨主机部署尚未提供 |
| 平台一致 | 安装包的 `platform_os` 与 `platform_arch` 必须与服务器一致，入口可执行文件的格式也按该平台校验 |
| 独立进程 | 一个 Connector 实例对应一个子进程，由 ICF 启动与停止，不能手工常驻运行 |
| 无自动安装 | ICF 只扫描已解包目录，不上传、不解压、不下载、不执行安装脚本 |
| 目标可达 | Connector 所在服务器到目标系统的网络、认证与证书条件必须满足该 Connector 的要求 |
| 开关 | ICF 由配置项 `tda.icf.enabled` 控制，默认启用；关闭后管理入口与指令下发都不可用 |

## 15.8.1.12 部署目录与扫描规则

ICF 扫描一个固定的本机目录，称为连接器根目录。

- 配置项为 `tda.icf.connector-root`，必须是绝对路径。
- 未配置时使用 IDMP 数据目录下的 `icf/connectors`，即 `<tda.data-dir>/icf/connectors`。
- 目录属于运行数据，不是安装包来源目录；示例中的路径按实际部署替换。

```text
<connector-root>/
├── my-connector-0.1.0-linux-x86_64/     # 一个直接子目录就是一个包
│   ├── manifest.json                    # 必须直接位于包根
│   ├── checksums.sha256
│   ├── bin/my-connector
│   ├── config/connector.toml
│   └── docs/README.md
└── opcua-connector-1.0.1-linux-x86_64/
    ├── manifest.json
    └── ...
```

注：opcua 1.0.1 安装包不再附带 `config/` 目录，连接配置由实例配置下发；通用可选 `config/` 规则仍适用于只读配置的 Connector。

扫描只处理根目录下的直接子目录，规则如下。

| 情况 | 结果 |
|---|---|
| 目录直接包含合法 `manifest.json`，平台与节点一致，完整性校验通过 | 登记为有效安装，可创建连接 |
| 目录缺少 `manifest.json`，或需要多套一层目录才能看到它 | 不登记 |
| 根目录中直接放置 `.tar.gz` 归档或单个可执行文件 | 不登记 |
| 包平台与服务器平台不一致 | 跳过，报告中标记为平台不匹配 |
| 同一个 `name` + `version` 出现在多个目录 | 两处都判定无效，需保留唯一一份 |
| 文件被改动、摘要与 `checksums.sha256` 不一致 | 判定无效 |
| 同一 `name` + `version` 的既有登记内容摘要不同 | 判定无效，需提升版本号 |

完整性校验覆盖文件白名单、路径与符号链接约束、文件数量与大小、摘要、manifest schema、平台以及入口文件格式（macOS 为 Mach-O、Linux 为 ELF、Windows 为 PE，且位数与平台一致）。`config/` 下的文件不按原始内容锁定，这是部署后修改配置的依据；其余文件改动都会导致校验失败。

扫描是异步任务，结果按包逐条返回，包含每个目录的状态与错误码；单个目录无效不会中断其他包的登记。

## 15.8.1.13 安装步骤

1. **确认平台**。查看服务器操作系统与架构，选择对应安装包；平台不一致的包即使放入目录也不会被登记。
2. **解压到连接器根目录**。在根目录下创建子目录（建议命名为 `<名称>-<版本>-<平台>`），把归档解到该子目录，使 `manifest.json` 直接位于子目录根部。归档、报告与解包临时文件放在根目录之外。
3. **填写随包配置**（仅只读配置的 Connector）。编辑包内 `config/` 下的配置文件，填入目标地址、账号等参数；目标系统凭据只写在该文件中，不要写入 manifest 或工单记录。
4. **扫描并登记**。进入**管理后台 → 连接**，点击 **+**，**类型**选择「**连接器**」，点击**扫描**。系统枚举连接器根目录并校验候选包，随后刷新列表。
5. **创建连接**。从下拉列表选择连接器包，核对提供商、版本与平台，填写**名称**后保存。保存后系统自动创建实例、启用并启动；启动结果在后台跟踪。
6. **核对就绪状态**。启动成功后，连接详情展示**连接属性**与**指令清单**，两者都来自 Connector 上报的能力描述。启动失败时连接保留，可查看原因、禁用或删除。
7. **配置并下发**。在**基础库 → 动作模板**中创建指令任务并选择该连接与指令，之后可在元素动作、元素模板和实时分析中引用。

可编辑连接的连接参数在连接创建或编辑页面填写，由 ICF 在启动时下发给实例；只读配置的连接参数必须在第 3 步的配置文件里预先填好。两类模式的差别见 15.8.1.7 节。

:::note
连接器与 IDMP 部署在同一台服务器。能力描述在启动时生成，进程运行期间不再变化；目标系统的对象或配置发生变化后，重启该连接以刷新能力描述。
:::

## 15.8.1.14 交付自检清单

交付前逐项确认：

- [ ] 适配器实现 `manifests`、`execute_command`、`health`，需要时实现 `cancel`、`drain`、`close`
- [ ] 指令 ID 在多次启动间保持稳定，Action 已保存的 ID 不会失效
- [ ] 输入校验与类型转换在调用目标系统之前完成，失败返回 `NOT_SENT`
- [ ] 调用目标系统前调用 `begin_dispatch()`，只在有证据时记录发送确定性
- [ ] 超时与失联按 `UNKNOWN` 返回，没有自动重发逻辑
- [ ] 敏感值未出现在 manifest、日志、命令行与执行结果中
- [ ] 多语言 manifest 的标识字段一致，显示文字已完整翻译
- [ ] `cargo test --locked`、`icf debug`（明文与 TLS）、`icf validate`、`icf package` 全部通过
- [ ] 安装包平台与部署服务器一致，版本号已按变更提升
- [ ] 安装包已解压到连接器根目录下的独立子目录，扫描通过且连接可以启动
