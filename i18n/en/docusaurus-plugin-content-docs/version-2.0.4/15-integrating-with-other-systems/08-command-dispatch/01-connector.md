---
title: Develop and Deploy
sidebar_label: Develop and Deploy
---

# 15.8.1 Develop and Deploy

The Connectors shipped with IDMP cover common target systems such as OPC UA and Feishu Project. When the target system is not covered, build your own Connector: use the TDengine Connector SDK to implement a standalone process that wraps the target system's protocol calls as commands in a manifest, register it with ICF, and then configure connections, create command actions, and dispatch commands from IDMP.

This page is for Connector developers. The first part covers the development model, SDK usage, adapter implementation, manifest authoring, local debugging, and packaging; the second part covers where packages go on the server, how scanning works, and how to create a connection. For daily use of connections, command actions, and dispatch, see [15.8 Command Dispatch](./index.md).

## 15.8.1.1 Development Model and Responsibilities

ICF and the Connector use exactly two gRPC channels: the Connector calls `Register` to register its identity and manifest, and then opens the bidirectional `Control` stream to receive business commands. Beyond registration and the control stream, ICF never asks the Connector to browse objects, read, write, or subscribe; every command is delivered through `ExecuteCommand`. Development therefore concentrates on two tasks — implementing the adapter and generating the manifest — while the SDK owns communication, heartbeats, concurrency, and lifecycle.

| Layer | Responsibility |
|---|---|
| ICF (IDMP backend) | Package registration and instance lifecycle, command admission (identity, permissions, idempotency, quotas), record-before-send, execution state and results, audit |
| Connector SDK | Read the controlled startup input, register, push the manifest, manage sessions, heartbeats and leases, reconnect, run concurrency queues and backpressure, drain and shut down, emit the exit summary |
| Adapter (your code) | Connect to the target system, generate the manifest, map command IDs and inputs to target calls, assemble outputs, classify errors and diagnostics |

One Connector process is started by one ICF instance and uses that instance's installation directory as its working directory. A Connector cannot run standalone: without the startup input supplied by ICF, the standard entry point refuses to start and exits.

## 15.8.1.2 Development Environment

The Connector entry point must be a native executable started by ICF as a child process; the Connector SDK is currently implemented in Rust.

| Item | Requirement |
|---|---|
| Language and toolchain | Rust 1.94.0 (pinned by the `rust-toolchain.toml` in the SDK suite); `protoc` is required |
| Dependency access | The first build needs access to crates.io or a pre-populated local Cargo cache |
| Target platform | The build platform must match the server running IDMP (`macos`, `linux`, `windows` × `arm64`, `x86_64`) |
| Debugging tool | The `icf` command-line tool in the SDK suite (`new`, `debug`, `package`, `validate`) |

## 15.8.1.3 Preparing the SDK Suite

The Connector SDK is delivered as a versioned suite that contains the runtime sources, protocol definitions, the minimal template, the `icf` tool, and documentation. After receiving the archive and its companion `SHA256SUMS`, verify the archive in an empty directory before unpacking. Replace the version and platform in the commands below with the actual suite name.

```bash
# Verify the archive; the output should show the archive name and OK
shasum -a 256 -c SHA256SUMS

# Unpack the suite
tar -xzf icf-sdk-1.0.1-macos-arm64.tar.gz

# Enter the suite and verify its files against the inner manifest
cd icf-sdk-1.0.1-macos-arm64
shasum -a 256 -c SHA256SUMS

# Put the suite's bin directory first on PATH and check the tool
export PATH="$PWD/bin:$PATH"
icf --version
```

`icf --version` prints the SDK version and the control protocol version, for example `icf 1.0.1; SDK 1.0.1; control protocol 1.0`. The `export` applies only to the current terminal session; new terminals need to set it again, or you can call `bin/icf` directly.

| Subcommand | Purpose |
|---|---|
| `icf new` | Generate a standalone Connector project from the minimal template |
| `icf debug` | Start a real Connector process against a mock ICF, assert a scenario, and emit a report |
| `icf validate` | Statically validate a project or installation archive without executing it |
| `icf package` | Collect a built executable into a distributable installation archive |

Run `icf <subcommand> --help` for the arguments of each subcommand.

## 15.8.1.4 Generating the Project Skeleton

Generate the project in a development directory outside the SDK suite. The generated project contains a memory-only demonstration adapter but a complete communication and registration path, which is enough to confirm the toolchain and the debugging flow.

```bash
# Generate the project; --display-name is the Connector name shown in IDMP
icf new my-connector --display-name "My Connector"

# Enter the project and build the release executable
cd my-connector
cargo build --release

# Keep Cargo.lock from the first build and use locked dependencies afterwards
cargo test --locked

# Run one memory scenario with the built executable to verify registration,
# execution, and cleanup
icf debug --project . --binary target/release/my-connector \
  --config debug/local.json --scenario debug/write-setpoint.json \
  --report-dir reports/baseline
```

An `icf debug` exit code of 0 means the scenario assertions passed. The project layout is:

| Path | Description |
|---|---|
| `manifest.json` | Installation manifest declaring the type, version, platform, and entry point; used by scanning and the launcher |
| `src/main.rs` | Standard entry point: builds a `ConnectorRuntime` and calls `run_from_stdio()` |
| `src/adapter.rs` | Adapter implementation; replace it with target access logic |
| `tests/memory.rs` | Unit tests for the memory adapter |
| `debug/` | Configuration and scenario files for local debugging |
| `docs/development.md` | Adapter implementation notes for the generated project |
| `.icf/sdk-<version>/` | Versioned local SDK dependency; no external paths are referenced |

## 15.8.1.5 Implementing the Adapter

The adapter implements the `ConnectorAdapter` trait, through which the SDK obtains the manifest and executes commands. `manifests`, `execute_command`, and `health` are required; the other methods have default implementations.

| Method | Responsibility |
|---|---|
| `manifests` | Generate the runtime manifests for each language once at startup; return manifests even when the target system is unreachable and report the problem through `health` |
| `execute_command` | Validate inputs, convert types, call the target system, assemble outputs, and return a unified error code plus raw diagnostics |
| `cancel` | Implement when the target system supports cancellation; the default reports "not supported" |
| `health` | Return instance-level availability; do not split it by target object |
| `drain` | Stop accepting new work and finish in-flight calls within the remaining time |
| `close` | Release target connections and temporary resources; return `true` only when released completely |
| `max_concurrent_executions` | Number of concurrent commands the adapter tolerates; defaults to 1 |

The following rules are mandatory because they determine whether an execution record can be trusted:

- **Keep command IDs stable.** Actions store the command ID, so the `id` of the same business command must not change when the manifest is regenerated.
- **Validate before dispatch.** Missing inputs, type mismatches, or out-of-range values must return an error before the target is called, keeping the delivery state at `NOT_SENT`.
- **Register before calling.** Call `begin_dispatch()` immediately before submitting to the target; a successful registration only means the command entered a possibly-sent stage, and the delivery state is still `UNKNOWN`.
- **Record only proven states.** Call `record_delivery_state(DeliveryState::Sent)` only with explicit evidence from the target; `SENT` never regresses.
- **Never guess.** When a timeout or a broken connection makes the result unknown, return `UNKNOWN` and let users check the target system; neither the SDK nor ICF replays the command.
- **Report release honestly.** If resources cannot be fully released, return `false` from `close`; ICF then marks the shutdown as incomplete.
- **Do not block heartbeats.** Blocking target libraries must be isolated into bounded execution resources and must not occupy communication tasks.

The snippet below is taken from the minimal template and omits the target access code to show only the structure. See the generated `src/adapter.rs` for a complete runnable implementation.

```rust
use icf_sdk::{icf_protocol::*, manifest as m, *};

struct MyAdapter {
    // target client, configuration snapshot, and so on
}

impl ConnectorAdapter for MyAdapter {
    // Called once at startup; return a manifest even if the target is unreachable
    fn manifests(&self) -> SdkFuture<'_, Vec<LocalizedManifest>> {
        Box::pin(async { Ok(vec![/* runtime manifests per language */]) })
    }

    fn execute_command(
        &self,
        context: OperationContext,
        request: ExecuteCommandRequest,
    ) -> SdkFuture<'_, ExecuteCommandResponse> {
        Box::pin(async move {
            // 1. Validate the command ID and inputs; return FAILED + NOT_SENT on failure
            // 2. Register the dispatch immediately before submitting to the target
            context.begin_dispatch()?;
            // 3. Call the target system
            // 4. Record the delivery state only with explicit evidence
            context.record_delivery_state(DeliveryState::Sent)?;
            // 5. Return the execution state, outputs, error, and diagnostics
            Ok(ExecuteCommandResponse { result: Some(CommandResult { /* ... */ ..Default::default() }) })
        })
    }

    // Instance-level availability for the connection detail page and health checks
    fn health(&self) -> SdkFuture<'_, TargetHealth> {
        Box::pin(async { Ok(TargetHealth { /* ... */ }) })
    }
}
```

## 15.8.1.6 Authoring the Manifest

The manifest has two layers. The `manifest.json` inside the package is used for package validation and startup, and by scanning. After startup, the adapter completes `connection` and `commands`, and the SDK merges and reports them at registration. Both layers share the same field set, and because `connection` and `commands` are excluded from the package digest, the runtime completion does not invalidate package validation.

### Installation manifest fields

The installation manifest only needs the information required to start and register the Connector; ICF validates it against the schema when scanning.

| Field | Required | Description |
|---|---|---|
| `name` | Yes | Connector type identifier, globally stable, lowercase words separated by hyphens recommended |
| `version` | Yes | Package version as SemVer; a Rust project uses `package.version` from `Cargo.toml` as the single source, and a mismatch fails both packaging and validation |
| `display_name` | Yes | Display name |
| `description` | No | Display description |
| `vendor` | No | Provider |
| `language` | Yes | Language of the display text: `zh`, `en`, `de`, `es`, `ko` |
| `platform_os` / `platform_arch` | Yes | Package platform, which must match the deployment server |
| `entrypoint.path` / `entrypoint.args` | Yes | Executable entry point inside the package; the path must be under `bin/` |
| `manifest_preview.args` | No | Offline preview arguments used to read connection property definitions before a connection is created |

### Connection properties

`connection.properties` describes the target connection fields. ICF displays them read-only; editing capability is declared by `connection.editable`. Each property carries its current configured value; sensitive properties are marked `secret: true`, carry no `value`, and use `configured` to indicate whether a value exists.

### Commands

`commands` is a command collection: `display_name` is the collection title and `items` is the array of commands. Each command declares `id`, `display_order`, `display_name`, `description`, `inputs`, and `outputs`. A command only describes what must be filled in and what is returned; whether the adapter writes a value, calls a method, or calls a business interface is decided by the command `id`.

Follow these rules when splitting commands:

- One input has exactly one type, range, and unit; when target objects differ in type, range, or unit, define separate commands.
- Values that must be dispatched together belong to different inputs of the same command, such as low and high alarm limits.
- Mutually exclusive operations are separate commands, such as start, stop, and reset; the manifest does not describe relations between commands.
- Business constraints between parameters (for example, low limit less than high limit) are validated by the adapter or the target system and reported as execution errors.

### Parameter descriptions

Connection properties, command inputs, and command outputs share one parameter description, though each area allows a different subset of fields.

| Field | Description |
|---|---|
| `name` | Parameter name, unique within a command; the adapter reads inputs by name |
| `sequence` | Parameter index starting at 1; the adapter assembles arguments by sequence |
| `display_name` / `description` | Label and hint text |
| `type` | Data type, see the list below |
| `required` | Whether the input is mandatory |
| `options` | Enumeration entries `[{ value, label }]`, required for `enum` |
| `default` | Default value |
| `minimum` / `maximum` | Inclusive numeric range |
| `minLength` / `maxLength` | String length range |
| `unit` | Unit as `{ display_name, description }` |
| `placeholder` / `multiline` / `multiple` | Input placeholder, multi-line input, multi-value input |
| `value` / `secret` / `configured` | Connection properties only: current value, secret marker, configured marker |

Supported `type` values: `boolean`, `string`, `enum`, `int8`, `int16`, `int32`, `int64`, `uint8`, `uint16`, `uint32`, `uint64`, `float`, `double`, `bytes`, and `timestamp`. `int64` and `uint64` values, including enumeration values, are expressed as decimal strings in JSON to avoid precision loss in the browser; `timestamp` uses an RFC 3339 UTC string.

### Example

The example below omits version and platform details and shows connection properties plus one command with two inputs.

```json
{
  "name": "my-connector",
  "display_name": "My Connector",
  "version": "0.1.0",
  "language": "en",
  "platform_os": "linux",
  "platform_arch": "x86_64",
  "entrypoint": { "path": "bin/my-connector", "args": [] },
  "manifest_preview": { "args": ["--print-manifest", "--offline"] },
  "connection": {
    "display_name": "Connection",
    "properties": [
      { "name": "endpoint", "display_name": "Endpoint", "type": "string", "value": "http://10.0.0.10:8080" },
      { "name": "password", "display_name": "Password", "type": "string", "secret": true, "configured": true }
    ]
  },
  "commands": {
    "display_name": "Commands",
    "items": [
      {
        "id": "write-setpoint",
        "display_order": 1,
        "display_name": "Write setpoint",
        "description": "Write a new temperature setpoint to the target object",
        "inputs": [
          {
            "name": "target",
            "sequence": 1,
            "display_name": "Target",
            "type": "enum",
            "required": true,
            "options": [{ "value": "reactor01", "label": "Reactor 01" }]
          },
          {
            "name": "value",
            "sequence": 2,
            "display_name": "Setpoint",
            "type": "double",
            "required": true,
            "minimum": 0,
            "maximum": 200,
            "unit": { "display_name": "°C", "description": "degree Celsius" }
          }
        ],
        "outputs": [
          { "name": "applied", "sequence": 1, "display_name": "Applied", "type": "boolean" }
        ]
      }
    ]
  }
}
```

### Multiple languages

One manifest carries exactly one language. For multiple languages the adapter generates several manifests, and `name`, `id`, `type`, and `options[].value` must be identical across them. ICF selects the requested language, falls back to `en`, and then to the first stored manifest. Text supplied by the target system itself is displayed as is and is not translated.

## 15.8.1.7 Reading Connection Configuration

Connection parameters come from one of two sources, decided by `connection.editable`, and the adapter must read the matching source at startup.

| Mode | Declaration | Configuration source | Typical use |
|---|---|---|---|
| Read-only configuration | `connection.editable` absent or `false` | The Connector's own configuration file, usually under `config/` in the installation directory, optionally overridden by an environment variable | Configuration not maintained by IDMP users, such as an integration that relies on a local CLI login |
| Editable connection | `connection.editable: true` | Entered by users on the IDMP connection page and passed at startup as a private per-instance JSON file through `ICF_CONNECTION_CONFIG` | One Connector that must reach several different target systems |

Rules for editable connections:

- If the environment variable is missing or the file is invalid at startup, the Connector must fail and report the reason; it must not fall back to the default configuration in the installation directory.
- The instance JSON is a flat object mapping property names to values and contains every property declared in the manifest; sensitive values are passed to the process in clear text and exist only in process memory and the private per-instance file.
- Configuration changes take effect after the instance is restarted; there is no hot reload.

In both modes the process working directory is the installation directory, and relative paths resolve against it. Files under `config/` are excluded from the digest check and may be edited after deployment; changes to any other file make package validation fail.

:::warning
Sensitive values belong only in the private per-instance configuration. Passwords, private keys, and tokens must never appear in the manifest, logs, command-line arguments, or execution results. Diagnostics are filtered against known credentials before they are sent to ICF, but anything the adapter prints itself remains the adapter's responsibility.
:::

## 15.8.1.8 Controlled Startup and Exit

ICF starts the process with the entry point, its `entrypoint.args`, and `--bootstrap-stdin`, then writes a single JSON document to standard input and closes it. The adapter does not need to parse this input; the SDK's standard entry point performs reading, registration, and stream establishment.

| Startup field | Description |
|---|---|
| `bootstrap_schema_version` | Fixed at `1.0.0` |
| `gateway_url` | ICF gateway address; loopback with an explicit port for plaintext, `https` for TLS |
| `instance_id` / `generation` | Instance identity and the generation of this start |
| `bootstrap_token` | Startup credential used for registration |
| `startup_timeout_ms` / `shutdown_timeout_ms` | Startup and shutdown deadlines |
| `tls_server_name` / `ca_bundle_path` | Provided only in TLS mode |

On exit the process writes one `kind=runtime_exit` summary to standard error containing the reason, the error, whether resources were released, and the number of unfinished and uncertain requests. The parent reads standard output and standard error with bounded buffers; standard output never carries the control protocol.

| Exit code | Meaning |
|---|---|
| 0 | Clean shutdown or termination signal, with all resources released |
| 2 | Startup failure, for example missing startup input or invalid configuration |
| 3 | Runtime failure with cleanup completed |
| 4 | Unreleased resources, unfinished requests, or requests with an unknown result |

## 15.8.1.9 Local Debugging

`icf debug` starts a real Connector child process together with a mock ICF and the controlled startup input, drives the operations described by a scenario file, and emits a report. The command never builds the project, so build first.

```bash
cargo build --release --locked

# Plaintext transport (default); the report directory must not exist
icf debug --project . --binary target/release/my-connector \
  --config debug/local.json --scenario debug/write-setpoint.json \
  --report-dir reports/run-01

# Explicit TLS debugging; the tool generates and reads test certificates
icf debug --project . --binary target/release/my-connector \
  --config debug/local.json --scenario debug/write-setpoint.json \
  --report-dir reports/run-tls --transport tls

# Debug an installation archive to verify the packaged entry point without sources
icf debug --package dist/my-connector-0.1.0-linux-x86_64.tar.gz \
  --config debug/local.json --scenario debug/write-setpoint.json \
  --report-dir reports/run-package
```

`--config` supplies the target configuration and test inputs, `--scenario` describes requests, assertions, and cleanup steps, and `--report-dir` must be a new directory for every run so previous evidence is not overwritten. `report.json` is the authoritative result and `report.md` is generated from it.

| Exit code | Meaning |
|---|---|
| 0 | Scenario assertions passed |
| 1 | Scenario assertions failed |
| 2 | Input pre-check rejected |
| 3 | Tool error |
| 4 | Insufficient evidence; the result is inconclusive |

A `PASS` in the report only means the scenario expectations were met. Commands that were sent but not finished are listed as pending, and commands whose result cannot be confirmed are listed as uncertain; neither counts as success. `icf debug` is a deadline-bound scenario tool and does not keep a process resident. For longer observation, encode the operations, observations, and cleanup as an explicit scenario.

## 15.8.1.10 Packaging and Static Validation

```bash
# Statically validate the project description and the built entry point; nothing is executed
icf validate --project . --binary target/release/my-connector --report-dir reports/project-check

# Build the installation archive; the platform must match the manifest and the executable
icf package --project . --binary target/release/my-connector \
  --platform linux-x86_64 --output-dir dist

# Statically validate the produced archive
icf validate --package dist/my-connector-0.1.0-linux-x86_64.tar.gz --report-dir reports/package-check
```

The archive root contains exactly the following entries; any extra file fails validation.

| Path | Description |
|---|---|
| `manifest.json` | Installation manifest |
| `checksums.sha256` | Integrity list covering every file except itself |
| `bin/<entrypoint>` | Native executable entry point; must have execute permission |
| `config/` | Configuration files that may be edited after deployment (optional) |
| `docs/README.md` / `docs/CHANGELOG.md` | In-package readme and changelog; both required |
| `licenses/` | License texts and modified third-party sources (optional; required when distributing them with the binary) |

Packaging rules:

- The archive name is `<name>-<version>-<platform>.tar.gz` and must agree with the name, version, and platform in the manifest.
- The package identity is `name` + `version`, bound to the content digest. Once a `name` + `version` is registered its content can no longer change, or scanning reports a conflict with the existing registration; bump `version` whenever the content changes.
- Every file except those under `config/` is covered by the digest, so editing packaged files by hand makes deployment validation fail.
- Passing static validation only means the structure and platform are acceptable; it does not prove that target access works, and `runtime_verified` in the report stays `false`.

## 15.8.1.11 Deployment Constraints

Once the package is built, place it in the Connector root directory of the IDMP server, scan it, and create a connection. Confirm the following prerequisites first.

| Constraint | Description |
|---|---|
| Same host | The Connector runs on the same server as the IDMP backend and reaches the ICF gateway over loopback; cross-host deployment is not available |
| Matching platform | `platform_os` and `platform_arch` in the package must match the server, and the entry point executable is validated against that platform |
| Separate process | Each Connector instance is one child process started and stopped by ICF; it must not be run as a manual long-lived process |
| No automatic installation | ICF only scans unpacked directories; it never uploads, unpacks, downloads, or runs installation scripts |
| Target reachable | The server hosting the Connector must satisfy the network, authentication, and certificate requirements of the target system |
| Enabling switch | ICF is controlled by `tda.icf.enabled` and is enabled by default; when disabled, both the management entry and command dispatch are unavailable |

## 15.8.1.12 Deployment Directory and Scan Rules

ICF scans one fixed local directory, called the Connector root directory.

- The setting is `tda.icf.connector-root` and must be an absolute path.
- When it is not set, ICF uses `icf/connectors` under the IDMP data directory, that is `<tda.data-dir>/icf/connectors`.
- The directory holds runtime data and is not the source location of the packages; replace the example paths with the actual deployment paths.

```text
<connector-root>/
├── my-connector-0.1.0-linux-x86_64/     # one direct subdirectory is one package
│   ├── manifest.json                    # must sit directly in the package root
│   ├── checksums.sha256
│   ├── bin/my-connector
│   ├── config/connector.toml
│   └── docs/README.md
└── opcua-connector-1.0.1-linux-x86_64/
    ├── manifest.json
    └── ...
```

Note: The opcua 1.0.1 package in this example no longer bundles a `config/` directory, because its connection configuration is delivered per instance. The general optional `config/` rules above still apply to Connectors that use read-only configuration files.

Scanning only processes direct subdirectories of the root, as follows.

| Situation | Result |
|---|---|
| The directory directly contains a valid `manifest.json`, the platform matches the node, and integrity validation passes | Registered as a valid installation, ready for connections |
| `manifest.json` is missing, or one extra directory level is needed to reach it | Not registered |
| An archive (`tar.gz`) or a bare executable is placed directly in the root | Not registered |
| The package platform differs from the server platform | Skipped and reported as a platform mismatch |
| The same `name` + `version` appears in more than one directory | Both are marked invalid; keep exactly one copy |
| Files were modified and no longer match `checksums.sha256` | Marked invalid |
| A registration for the same `name` + `version` exists with a different content digest | Marked invalid; bump the version |

Integrity validation covers the file whitelist, path and symbolic link constraints, file count and size, digests, the manifest schema, the platform, and the entry point format (Mach-O on macOS, ELF on Linux, PE on Windows, with matching word size). Files under `config/` are not locked to their original content, which is what allows configuration edits after deployment; changes to any other file make validation fail.

Scanning is asynchronous and reports the outcome per package, including the state and error code of each directory. One invalid directory does not stop the registration of the others.

## 15.8.1.13 Installation Steps

1. **Confirm the platform.** Check the server operating system and architecture and pick the matching package; a package for another platform is not registered even if it is placed in the root.
2. **Unpack into the Connector root.** Create a subdirectory under the root (naming it `<name>-<version>-<platform>` is recommended) and unpack the archive there so that `manifest.json` sits directly in that subdirectory. Keep archives, reports, and temporary unpack directories outside the root.
3. **Fill in the bundled configuration** (read-only configuration Connectors only). Edit the configuration file under `config/` in the package to set the endpoint, account, and other parameters. Target credentials belong in that file only; never write them into the manifest or a ticket.
4. **Scan and register.** Go to **Admin Console → Connections**, click **+**, select **Connector** as the **Type**, and click **Scan**. IDMP enumerates the Connector root and validates the candidates, then refreshes the list.
5. **Create the connection.** Select the package from the drop-down list, verify the provider, version, and platform, enter a **Name**, and save. IDMP then creates the instance, enables it, and starts it; the startup result is tracked in the background.
6. **Confirm readiness.** When startup succeeds, the connection detail page shows **Connection properties** and the **Command list**, both from the manifest reported by the Connector. When startup fails, the connection is retained and you can view the reason, disable it, or delete it.
7. **Configure and dispatch.** Create a Command Action in **Libraries → Action Templates**, select this connection and command, and reference the template from element actions, element templates, and RT analyses.

Connection parameters for an editable connection are entered on the connection create or edit page and are passed to the instance by ICF at startup; parameters for a read-only connection must be prepared in the configuration file from step 3. For the difference between the two modes, see 15.8.1.7.

:::note
The Connector is deployed on the same server as IDMP. The manifest is generated at startup and does not change while the process runs; after target objects or configuration change, restart the connection to refresh the manifest.
:::

## 15.8.1.14 Delivery Checklist

Confirm each item before delivery:

- [ ] The adapter implements `manifests`, `execute_command`, and `health`, plus `cancel`, `drain`, and `close` where applicable
- [ ] Command IDs stay stable across restarts, so IDs already stored in actions remain valid
- [ ] Input validation and type conversion happen before the target call, and failures return `NOT_SENT`
- [ ] `begin_dispatch()` is called before submitting to the target, and the delivery state is recorded only with evidence
- [ ] Timeouts and lost connections return `UNKNOWN`, and there is no automatic replay
- [ ] Sensitive values never appear in the manifest, logs, command line, or execution results
- [ ] Identifier fields are identical across language manifests and all display text is translated
- [ ] `cargo test --locked`, `icf debug` (plaintext and TLS), `icf validate`, and `icf package` all pass
- [ ] The package platform matches the deployment server and the version was bumped for the change
- [ ] The package is unpacked into its own subdirectory of the Connector root, scanning passes, and the connection starts
