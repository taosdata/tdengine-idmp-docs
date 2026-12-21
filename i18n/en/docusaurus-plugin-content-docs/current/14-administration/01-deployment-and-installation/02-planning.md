---
title: Deployment Planning
sidebar_label: Deployment Planning
---
# 14.1.2 Deployment Planning

## 14.1.2.1 Hardware Requirements

The minimum hardware requirements to run TDengine IDMP are:

- **CPU:** 4 cores
- **Memory:** 10 GB
- **Disk:** 50 GB free space

For production deployments, size resources based on the number of elements (assets) managed.

### 14.1.2.1.1 IDMP Service Resources

|   Element Scale   |    CPU    | Memory |  Disk  | Typical Use Case            |
| :------------------: | :---------: | :-------: | :------: | :---------------------------- |
|      < 5,000      |  4 cores  |  10 GB  | 50 GB | PoC / demo / small projects |
|  5,000 – 50,000  |  8 cores  |  16 GB  | 100 GB | Small to medium production  |
| 50,000 – 100,000 | 16 cores |  32 GB  | 200 GB | Medium production           |
| 100,000 – 500,000 | 32 cores |  64 GB  | 500 GB | Large production            |
|     > 500,000     | 64+ cores | 128+ GB | 1 TB+ | Very large production       |

### 14.1.2.1.2 External Dependency Resources

When element scale is large, plan dedicated resources for external dependency components:

| Component | 10K–100K Elements | 100K–500K Elements |           500K+ Elements           |
| :---------- | :------------------: | :-------------------: | :----------------------------------: |
| Redis     |   2 cores / 4 GB   |   4 cores / 8 GB   |     8 cores / 16 GB (cluster)     |
| MySQL     |   4 cores / 8 GB   |   8 cores / 16 GB   | 16 cores / 32 GB (primary-replica) |
| DFS       |       100 GB       |       500 GB       |               1 TB+               |

### 14.1.2.1.3 Planning Guidelines

- **Disk type:** Use SSDs in production for significantly better query and import/export performance.
- **Network bandwidth:** For large-scale deployments, use 10 Gbps internal networking to support data collection and query throughput.
- **Growth headroom:** Plan resources at 1.5× the expected peak element count to accommodate business growth.

:::note
These figures are reference guidelines. Actual resource needs depend on modeling complexity and workload characteristics. For TDengine TSDB capacity planning, refer to the [TDengine TSDB documentation](https://docs.tdengine.com/operation/planning/).
:::

### 14.1.2.1.4 Recommended Hardware Configurations

When TDengine TSDB, IDMP, and a privately deployed large language model are delivered and deployed together as an integrated appliance, use one of the following four tiers for overall hardware sizing. Each tier satisfies the IDMP service resource and external dependency resource requirements described above, and additionally covers the TSDB and privately deployed large language model requirements.

| Tier         | Supported Scale            | Server Configuration                                                                                                                                                                                                        | Machines | Power |
| :------------- | :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------: | :-----: |
| **Entry**    | 10K tags / 5,000 elements | 1 × PC Server (TSDB and IDMP co-located, 32 cores / 128 GB, 2×4T HDD)<br />1 × GPU Server (4×RTX 5090 32G, 128 GB VRAM)                                                                                                 |    2    | 5 kW |
| **Standard** | 50K tags / 30K elements   | 3 × TSDB Server (32 cores / 128 GB, 8×4T HDD, three replicas)<br />1 × IDMP Server (16 cores / 64 GB)<br />1 × GPU Server (8×RTX 5090 32G, 256 GB VRAM)                                                                |    5    | 10 kW |
| **Advanced** | 500K tags / 250K elements | 3 × TSDB Server (2×32 cores / 256 GB, 8×4T SSD + 8×24T HDD, three replicas)<br />1 × IDMP Server (32 cores / 128 GB)<br />1 × GPU Server (4×H200 SXM 141G, 564 GB VRAM)                                              |    5    | 15 kW |
| **Flagship** | 1M tags / 500K elements   | 3 × TSDB Server (2×64 cores / 512 GB, 8×8T SSD + 16×32T HDD, three replicas)<br />3 × IDMP Server (2 instances + 1 API gateway, 32 cores / 256 GB)<br />2 × GPU Server (8×H200 SXM 141G each, 2256 GB VRAM in total) |    8    | 30 kW |

Deployment topology per tier: Entry uses [Single Instance](./01-deployment-architecture.md#14112-single-instance); Standard and Advanced use a single IDMP instance with a three-replica TSDB cluster; Flagship uses [HA Minimal](./01-deployment-architecture.md#14113-ha-minimal) (API gateway plus two IDMP instances).

Recommended privately deployed large models per tier: Entry and Standard use Qwen3.8-27B; Advanced and Flagship use DeepSeek-V4-Flash.

## 14.1.2.2 Supported Operating Systems

|   OS   |  Supported Versions  | x86_64 | arm64 |
| :-------: | :--------------------: | :------: | :-----: |
| Ubuntu |     20.04, 22.04     |  Yes  |  Yes  |
| Debian |      10, 11, 12      |  Yes  |  Yes  |
| CentOS |          8          |  Yes  |  Yes  |
|  macOS  |      13, 14, 15      |  Yes  |  Yes  |
| Windows | 10, 11, Server 2019+ |  Yes  |  Yes  |

## 14.1.2.3 Software Prerequisites

| Dependency               | Version                                                                                     |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| Python                   | 3.12                                                                                        |
| Java                     | 21 or later                                                                                 |
| glibc                    | 2.25 or later                                                                               |
| TDengine TSDB Enterprise | 3.3.7.0 or later                                                                            |
| SMTP mail service        | Required for email notifications; deploy internally if the server cannot reach the internet |

## 14.1.2.4 Network Ports

TDengine IDMP uses the following ports by default:

| Port | Protocol | Description                                                                           |
| ------ | ---------- | --------------------------------------------------------------------------------------- |
| 6042 | HTTP     | External port — IDMP web UI and REST API (browser and API access)                    |
| 6034 | HTTPS    | External port — Secure access to the web UI and REST API; recommended for production |
| 6037 | MCP      | External port — AI Agent access port                                                 |
| 6059 | HTTP     | External port — CLS Web UI port                                                      |
| 6039 | TCP      | Built-in H2 database, listening only on `127.0.0.1`                                  |
| 6040 | HTTP     | Internal port — Internal chat service API                                            |

Open external ports 6042 and 6034 in the firewall as needed. The H2 web console is disabled. Do not open or publish ports 6038 or 6039. Tools that connect directly to H2, such as eventSync, must share its network namespace and connect to `127.0.0.1:6039`.

During an upgrade, remove any custom service options that allow remote access or start the web console. Reload the service definitions and restart H2 and the backend. For containers, remove old port mappings and recreate the containers with the updated image. This change does not rotate database credentials.

For deployments using the built-in H2 database, run the following command on the Linux host or inside the H2 container. Only `127.0.0.1:6039` should be listening. Port 6038 should have no listener. Verify that neither port accepts connections from another host, then sign in to IDMP and check that metadata loads.

```bash
ss -ltn '( sport = :6038 or sport = :6039 )'
```

### 14.1.2.4.1 Built-in H2 database credentials

The three built-in H2 databases share one account by default. On a fresh installation, enter a username at the Linux or macOS prompt or in the Windows wizard. Leave it blank to use `admin`. For silent installations or containers, set `IDMP_H2_USERNAME` before the first startup, for example `idmp_owner`. Use 1 to 128 letters, digits, underscores, dots, @ signs or hyphens. The names `PUBLIC` and `_SYSTEM` are reserved.

The default datasource, `transaction-log` and `internal_data` use the same credential expressions in `application.yml`.

```yaml
username: "${idmp-h2::username:${tda.data-dir}}"
password: "${idmp-h2::password:${tda.data-dir}}"
```

Keep the default expressions for IDMP-managed credentials. Each expression requires `username:` or `password:` immediately after `idmp-h2::`, followed by the instance data directory `${tda.data-dir}`. A missing or misspelled prefix prevents the backend from starting.

When you specify a username or password directly for a Quarkus datasource, omit these prefixes. Each override applies only to that field and leaves the database credentials unchanged.

Legacy databases have neither the `.idmp-h2` directory nor the `.idmp-h2.managed` marker. In-place upgrades preserve existing credentials without prompting. Legacy databases without a custom username continue to use `admin`. Upgrades retain the publicly known legacy password where applicable. Restrict local access.

**External passwords**. When you specify passwords for all three H2 datasources in Quarkus, a new instance creates `.idmp-h2.username` under `tda.data-dir`. This file stores the shared username, including `admin`. If you also specify all three usernames, it stores only `!explicit`. External passwords remain in their original configuration source.

If initial startup fails before any database file exists, correct `IDMP_H2_USERNAME` and retry. Once any of `tda.mv.db`, `transact.mv.db` or `internal_data.mv.db` exists, changing the installation variable cannot rename an account. Keep the marker file and the external configuration. If a password is missing, supply it again before restarting. IDMP will neither use the legacy password nor generate a replacement.

**Offline tools**. Supply the primary database credentials through `QUARKUS_DATASOURCE_USERNAME` and `QUARKUS_DATASOURCE_PASSWORD`. If set, the Java system properties `quarkus.datasource.username` and `quarkus.datasource.password` take precedence over their respective environment variables. Limit credentials to processes that need access to this instance. Keep passwords out of command lines and logs.

**Rebuilding the primary database**. If IDMP already manages the account, `RecreateDatabase` uses the stored values for any omitted fields. The tool stops before connecting if an explicit username differs from the stored username. Remove the conflicting override or specify the original username.

If all three databases are absent and no credentials are configured, omit the explicit primary datasource password to initialize managed credentials. The tool uses the explicit primary datasource username first, then `IDMP_H2_USERNAME`, then `admin`. It reads the password from `IDMP_H2_PASSWORD_FILE` or generates one if no file is specified. Once the tool saves these credentials, the backend can start without the temporary username override. An explicit Quarkus primary datasource password applies only to the current connection. The tool does not save it, so supply matching credentials when starting the backend.

**macOS PKG upgrades**. If `config/application.yml` or `service/tdengine-idmp-backend.env` is a symbolic link, the installer preserves the chain of links, target files and file permissions inside the installation directory. Maintain external targets separately. If a target conflicts with a new package file, keep `/var/lib/tdengine-idmp/pkg-upgrade`, resolve the conflict at the reported path and retry.

**IDMP-managed credentials**

During initialization, the installer or backend writes the username, password and instance ID to `username`, `password` and `instance`. After all three files have been flushed to disk, IDMP renames the temporary directory to `.idmp-h2` under `tda.data-dir`. Changing installation variables does not rename existing accounts.

IDMP backups exclude `.idmp-h2` and temporary directories whose names start with `.idmp-h2-`. Keep a separate encrypted copy of the entire `.idmp-h2` directory and preserve its permissions. The `.idmp-h2.managed` marker contains only the instance ID. If a credential file is missing or the instance ID is invalid on an existing database, check the mount and data directory first, then restore the credentials from that instance’s encrypted copy. Do not delete the directory to reinitialize credentials.

When setting a new managed H2 password, use 8 to 128 characters. Spaces, tabs and other whitespace are not allowed anywhere in the password. The installer rejects leading and trailing spaces without trimming them. A password file may end with a single line ending (LF or CRLF).

Upgrades and restarts reuse the existing password. Even if it contains spaces or tabs, you do not need to change or reenter it.

- On Linux and macOS, `install.sh` shows the requirements and hides your input. Press Enter to generate a random password. The installer checks your first entry before asking for confirmation. If the password is invalid or the entries differ, enter the password again without reentering the username.
- The Windows installer accepts a password file. For silent installation, set `IDMP_H2_PASSWORD_FILE` to a private, single-line UTF-8 file. If no file is specified, the installer generates a password. If the file is invalid, correct it and rerun the installer.
- Docker images contain no instance credentials or H2 initialization marker. Provide a separate empty data volume for each new instance. The backend generates a random password on first startup. To supply a password, mount the file read-only in the backend and set `IDMP_H2_PASSWORD_FILE` to its path inside the container. Keep the original volume when recreating a container to reuse its credentials.

IDMP stores the managed password in plaintext at `.idmp-h2/password` under `tda.data-dir`. On Unix, the directory mode is `0700` and the file mode is `0600`. Changing the initial input file does not reset the password. Do not edit or remove the stored credentials.

If you customize `tda.data-dir`, keep the directory and every symbolic link along its path outside program directories such as `bin`, `standalone` and `tools`. Preserve the application files in the data directory even when you use MySQL or PostgreSQL.

IDMP backups contain an instance identifier and exclude the password directory. Back up the entire `.idmp-h2` directory separately using encryption. For cross-host restore: when the target is a managed instance (has `.idmp-h2/`), SQL logical packages from new backups use the target's managed credentials automatically and do not require the source `.idmp-h2`; physical `.mv.db` restore (old packages or when physical format is selected) requires matching instance identifiers, so restore the matching credential directory and permissions first. An unmanaged legacy target without credentials falls back to the bundled `.mv.db` automatically; to use SQL logical restore, pass the backend's actual H2 account and password. If the three H2 data sources use different accounts/passwords, SQL restore rebuilds all three databases with one shared target credential set; use `--h2-restore-format mvdb` / `-H2RestoreFormat mvdb` for physical `.mv.db` restore instead (requires matching instance identifiers).

## 14.1.2.5 Installation Directory

TDengine IDMP installs by default under `/usr/local/taos/idmp`. The directory structure is:

| Directory    | Description                                              |
| -------------- | ---------------------------------------------------------- |
| `app`        | Symlink to`standalone/app`                               |
| `backend`    | Backend service binaries                                 |
| `bin`        | Start/stop scripts                                       |
| `chat`       | Chat service files                                       |
| `config`     | Service configuration files (including`application.yml`) |
| `data`       | Data files (symlink to`/var/lib/taos`)                   |
| `frontend`   | Frontend assets                                          |
| `lib`        | Backend library dependencies                             |
| `logs`       | Log files (symlink to`/var/log/taos`)                    |
| `quarkus`    | Backend service framework files                          |
| `service`    | System service configuration                             |
| `standalone` | Integrated frontend/backend service files                |
