---
title: Local Deployment
sidebar_label: Local Deployment
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import GatewayBasePathConfig from './common/_gateway-base-path.md'

# 14.3.2 Local Deployment

This guide explains how to deploy TDengine IDMP with an installer package on Linux, macOS, or Windows.

To install TSDB, IDMP, TDgpt, and other modules together with a single command, use All-in-One deployment. See [section 14.13](../40-all-in-one-deploy/index.md).

## 14.3.2.1 Prerequisites

:::warning
TDengine IDMP requires TDengine TSDB-Enterprise 3.4.1.7 or later. Install and start TDengine TSDB-Enterprise before installing TDengine IDMP.
:::

Before installation, confirm the following:

- TDengine TSDB-Enterprise 3.4.1.7 or later is installed and running. See [Deploy with an installer package](https://docs.tdengine.com/get-started/package/).
- Java 21 or later (installed automatically by the install command)
- glibc 2.28 or later (Linux only)
- Microsoft Visual C++ Redistributable 14.44 or later (installed automatically by the install command; Windows only)
- A stable internet connection
- A correctly configured system time zone. See your operating system documentation.

For complete hardware and OS requirements, see [Planning](../02-planning.md).

## 14.3.2.2 Install TDengine IDMP

Follow the one-line install command provided for TDengine IDMP-Enterprise in the TDengine Download Center. Copy and paste it into a terminal to install.

:::tip
On Linux, run the command as `root`. On Windows, open an elevated PowerShell window as Administrator before running the command.
:::

### Common installation errors

IDMP requires a supported Java runtime. During installation, the script checks whether Java is installed and whether the version meets the requirement. Common errors:

1. `Java Version 21+ is required, but not found at: ...`
   - Java is not installed. Install Java 21 or later.
   - Java is installed but not found. Create a symlink, for example: `ln -s /path/to/your-java-executable /usr/local/bin/java`.
2. `Java Version 21+ is required, but version X is found at: ...`
   - The Java version is too low. Install Java 21 or later.
   - A qualifying Java is installed but not found first on `PATH`. Create a symlink as above, and ensure the correct Java executable has the highest priority on `PATH`. The error message prints the search path used by the installer.

If the first Windows installation stops unexpectedly, rerun the installer and select the same installation directory. Keep the `.idmp-h2-init-pending` marker in the data directory. If no database exists yet, the installer regenerates paths for the selected directory. After installation, verify that `tda.data-dir` in `application.yml` points to `data\idmp` under that directory.

## 14.3.2.3 Configure the TSDB connection

TDengine IDMP requires TDengine TSDB-Enterprise 3.4.1.7 or later. Before starting IDMP, configure the TDengine TSDB-Enterprise connection. Open the IDMP configuration file with a text editor. The default location is:

- Linux/macOS: `/usr/local/taos/idmp/config/application.yml`
- Windows: `C:\TDengine\idmp\config\application.yml`

Under `tda.default-connection`, set the connection details:

```yaml
tda:
  default-connection:
    enable: true
    auth-type: UserPassword # can be set to UserPassword or Token
    url: http://192.168.1.100:6041
    username: root
    password: taosdata
    explorer-url: http://192.168.1.100:6060
```

Where:

- **auth-type:** Authentication method. Supports UserPassword (default) and Token.
- **url:** The IP address and port of the taosAdapter component in TDengine TSDB-Enterprise. The default port is 6041.
- **username** and **password:** Credentials for TDengine TSDB-Enterprise. Defaults are `root` and `taosdata`.
- **explorer-url:** The taosExplorer URL. The default port is 6060. **If you access IDMP remotely, set this to the server's actual IP address or domain name**; otherwise the browser cannot reach Explorer.

:::info Complete Configuration Reference

- For the complete IDMP configuration file reference, see: [TDengine IDMP Configuration File Reference](/administration/installation/config-reference/)
- <GatewayBasePathConfig />

:::

After you finish this configuration, you can start the TDengine IDMP service.

## 14.3.2.4 Start TDengine IDMP

<Tabs>

<TabItem label="Linux" value="linux">

Run the following command to start TDengine IDMP:

```bash
sudo svc-tdengine-idmp start
```

You can also use other `svc-tdengine-idmp` commands to check status or stop the service:

```bash
sudo svc-tdengine-idmp status # Check service status
sudo svc-tdengine-idmp stop   # Stop service
```

You can also manage services with `systemctl`. After installation, the service names are:

- `tdengine-idmp-h2`
- `tdengine-idmp-backend`
- `tdengine-idmp-ui`
- `tdengine-idmp-chat`
- `tdengine-idmp-cls`

For example:

```bash
sudo systemctl start tdengine-idmp-h2
sudo systemctl start tdengine-idmp-backend
sudo systemctl start tdengine-idmp-ui
sudo systemctl start tdengine-idmp-chat

sudo systemctl status tdengine-idmp-backend
sudo systemctl stop tdengine-idmp-ui
sudo systemctl stop tdengine-idmp-backend
sudo systemctl stop tdengine-idmp-chat
sudo systemctl stop tdengine-idmp-h2
```

:::info

Root permissions are required to run these commands. On non-root accounts, prefix the command with `sudo`.
You can also operate a single component, for example: `sudo svc-tdengine-idmp start backend`.

:::

</TabItem>

<TabItem label="macOS" value="macos">

Run the following command to start TDengine IDMP:

```bash
sudo svc-tdengine-idmp start
```

You can also use other `svc-tdengine-idmp` commands:

```bash
sudo svc-tdengine-idmp status
sudo svc-tdengine-idmp stop
```

To manage services manually with `launchctl`, use these LaunchDaemon names:

- `com.taosdata.tdengine-idmp-h2`
- `com.taosdata.tdengine-idmp-backend`
- `com.taosdata.tdengine-idmp-ui`
- `com.taosdata.tdengine-idmp-chat`

For example:

```bash
sudo launchctl start com.taosdata.tdengine-idmp-h2
sudo launchctl start com.taosdata.tdengine-idmp-backend
sudo launchctl start com.taosdata.tdengine-idmp-ui
sudo launchctl start com.taosdata.tdengine-idmp-chat

sudo launchctl list | grep tdengine-idmp
sudo launchctl print system/com.taosdata.tdengine-idmp-backend
```

:::info

- Root privileges are required to run these commands.
- The first column returned by `sudo launchctl list | grep tdengine-idmp` is the process PID. `-` means the service is not running.
- If the service is unhealthy, check `launchd.log` or logs under `/usr/local/taos/idmp/logs`.

:::

</TabItem>

<TabItem label="Windows" value="windows">

After installation, the TDengine IDMP services are registered as Windows services but do not start automatically. Start them as follows.

**Recommended: batch script**

```batch
C:\TDengine\idmp\bin\start-tdengine-idmp.bat
```

**Windows Services Manager:**

1. Press `Win + R`, type `services.msc`, and press Enter.
2. Start the following services:
   - `tdengine-idmp-h2`
   - `tdengine-idmp-chat`
   - `tdengine-idmp-cls`
   - `tdengine-idmp-backend`
   - `tdengine-idmp-ui`

**sc command:**

```batch
sc.exe start tdengine-idmp-h2
sc.exe start tdengine-idmp-chat
sc.exe start tdengine-idmp-cls
sc.exe start tdengine-idmp-backend
sc.exe start tdengine-idmp-ui
```

**Check status:**

```batch
sc.exe query tdengine-idmp-h2
sc.exe query tdengine-idmp-chat
sc.exe query tdengine-idmp-cls
sc.exe query tdengine-idmp-backend
sc.exe query tdengine-idmp-ui
```

**Stop services:**

```batch
C:\TDengine\idmp\bin\stop-tdengine-idmp.bat
```

Or:

```batch
sc.exe stop tdengine-idmp-ui
sc.exe stop tdengine-idmp-backend
sc.exe stop tdengine-idmp-cls
sc.exe stop tdengine-idmp-chat
sc.exe stop tdengine-idmp-h2
```

:::info

- Run batch scripts as Administrator. If you hit a permission error, right-click the script and choose **Run as administrator**.
- If a service is unhealthy, check logs under `C:\TDengine\log` or use Event Viewer.

:::

</TabItem>
</Tabs>

By default, the TDengine IDMP service listens on:

- HTTP: `http://localhost:6042` or `http://ip:6042`
- HTTPS: `https://localhost:6034` or `https://ip:6034`

## 14.3.2.5 Uninstall TDengine IDMP

<Tabs>

<TabItem label="Linux/macOS" value="unix">

To uninstall and delete the installation directory, data and configuration, first confirm that you no longer need these files.

```bash
rmidmp -e yes
```

To keep data, logs, and configuration:

```bash
rmidmp -e no
```

When you keep data, the script removes only known program files and directories. It preserves custom top-level directories. If a data path, a link along that path or an H2 file is in a directory scheduled for removal, the script exits before stopping services. Follow the TAR upgrade checks below.

If a missing or damaged Java runtime or application package prevents the script from reading YAML, it leaves the installed files in place and removes only services and command links. Verify the data location before cleaning up the remaining files.

If installed with **rpm** (Linux):

```bash
rpm -e tdengine-idmp
```

If installed with **deb** (Linux):

```bash
dpkg -r tdengine-idmp
```

</TabItem>

<TabItem label="Windows" value="windows">

Double-click `C:\TDengine\idmp\unins000.exe` and follow the uninstall wizard.

</TabItem>

</Tabs>

## 14.3.2.6 Upgrade TDengine IDMP

In-place upgrades reuse the existing H2 username and password. The whitespace restriction applies only to new managed passwords. If the original password contains whitespace, keep the credential files unchanged. Do not trim or regenerate the password.

**Native installation settings**

On Linux, macOS and Windows, setup updates default paths, backend ports, the TLS switch and local event URLs by configuration key. If you specify a public URL, setup changes only the default address in `tda.server-url`. Passwords, comments and unrelated fields retain their original text even if they contain the same paths or ports.

**Configuration failures during Windows upgrades**

Keep `_idmp_config_upgrade_backup` under the installation directory. Check permissions, free space and file locks, then rerun setup in the same directory.

- If `ready` exists, setup has yet to finish copying the original configuration back. Setup reuses that copy on retry.
- If only `restored` exists, setup has copied the configuration back. For YAML errors, correct `idmp\config\application.yml` and retry. Setup keeps your edits and uses the saved copy if the live file is missing.
- Do not overwrite the live configuration with files from `copying`.

**macOS PKG upgrades**

Install the new PKG in the same directory to keep your database credentials. Setup saves `config/application.yml` and `service/tdengine-idmp-backend.env` before unpacking and puts them back afterwards. If installation stops, keep `/var/lib/tdengine-idmp/pkg-upgrade`, resolve any permission or file lock issues and rerun the PKG.

**Linux package upgrades**

For the first upgrade from an older DEB such as 2.0.4.5, place the new `.deb` and its matching `.deb.sh` in the same directory and run `sudo bash ./package-name.deb.sh`. The script saves the backend environment and `application.yml` before calling `dpkg`. You do not need to reenter the database password. Running `dpkg -i` directly can let the old removal script delete the environment file containing a custom password. After this upgrade, you can use `dpkg -i` for subsequent upgrades.

If installation fails after the DEB has restored your configuration, check and correct `config/application.yml` and `service/tdengine-idmp-backend.env`, then run `sudo dpkg --configure tdengine-idmp`. The installer discards each configuration snapshot after applying it successfully, so retrying preserves subsequent edits.

DEB and TAR upgrades support absolute and relative symbolic links for both files, including links to `service/site.env`. Check every link before upgrading and maintain the paths, ports and URLs in external files yourself. Prefer a location outside the installation directory.

- If `.deb.sh` or TAR reports a conflict with a program file before upgrading, move the target to a separate directory and update the link before retrying.
- If DEB reports a missing target or a file conflict during configuration, keep the staged files, resolve the conflict or restore the mount and run `sudo dpkg --configure tdengine-idmp`.

For RPM packages, use `sudo rpm -Uvh ./package-name.rpm`. For TAR packages, reuse the original path and installation options. If the initial installation stops because the H2 password file is invalid, correct the file and rerun the installer.

**Data directory checks before a TAR upgrade**

TAR upgrades and uninstalls that keep data use the same checks. The script checks directory settings in the existing `config/application.yml`, path variables in `service/tdengine-idmp-backend.env` and every symbolic link along the data path. Cleanup stops if a data path passes through a directory scheduled for removal or if that directory contains H2 database files or credentials.

If you see `TAR upgrade stopped before cleanup` or `Uninstall stopped before cleanup`, check those settings, symbolic links, mounts and permissions. Use single-line literal values for path variables. The script does not execute commands in the environment file.

If you need to relocate the data, stop the backend and H2. Move the entire data directory outside the program directories, including hidden files, and preserve permissions. Update `tda.data-dir` and related paths, verify access and retry. Do not move database files alone or delete credentials.

Use the official install script to upgrade. The script detects an existing installation and enters upgrade mode so user data and configuration remain safe:

- **Automatic upgrade detection:** The script determines whether the run is an upgrade.
- **Data and configuration protection**. Check the following directories during upgrades. The configuration rules above apply.

<Tabs>
<TabItem label="Linux/macOS" value="unix">

- `data/idmp`: user data
- `idmp/venv`: Python virtual environment
- `idmp/config`: configuration
- `logs`: logs

</TabItem>
<TabItem label="Windows" value="windows">

- `data\idmp`: user data
- `idmp\venv`: Python virtual environment
- `idmp\config`: configuration
- `logs`: logs

</TabItem>
</Tabs>

- **Program updates**. Setup updates program files, dependencies and packaged service settings while preserving user data and database credentials.
- **Fresh install:** On a first install, all directories and files are initialized.

:::info
Always upgrade with the official install script. If you need a manual backup, copy the directories above before upgrading. After the upgrade, check service status and logs to confirm success.
:::
