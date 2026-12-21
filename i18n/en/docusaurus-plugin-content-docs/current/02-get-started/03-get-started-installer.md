---
title: Get Started with Local Install
sidebar_label: Local Install
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 2.3 Get Started with Local Install

You can install TDengine IDMP locally on a Linux, macOS, or Windows machine.

The TDengine Download Center provides an All-in-One installation method that deploys all TDengine modules, including IDMP, with a single command. It supports Docker, Linux, and Windows. For details, see [section 14.1.4](../14-administration/01-deployment-and-installation/04-all-in-one-deploy/index.md).

## 2.3.1 System Requirements

Ensure the following prerequisites are in place before installing:

- TDengine TSDB-Enterprise 3.4.1.7 or later — must be installed and running. See [Deploy from Package](https://docs.tdengine.com/get-started/package/).
- Java 21 or later (installed automatically by the install command)
- glibc 2.28 or later (Linux only)
- Microsoft Visual C++ Redistributable 14.44 or later (installed automatically by the install command; Windows only)
- A stable internet connection
- A correctly configured system timezone. Refer to your operating system's user manual for instructions.

For full hardware and OS requirements, see [Planning Your Deployment](../14-administration/01-deployment-and-installation/02-planning.md).

## 2.3.2 Install TDengine IDMP

Please install by following the installation guide provided on the [TDengine All-in-One](https://tdengine.com/downloads/?product=TDengine+All-in-One) product page in the TDengine Download Center.

:::tip

1. On Windows, please disable antivirus software temporarily.
1. On Linux, run the command as `root`.

:::

## 2.3.3 Configure TDengine TSDB Connection (Optional)

Open the configuration file in a text editor:

- Linux / macOS: `/usr/local/taos/idmp/config/application.yml`
- Windows: `C:\TDengine\idmp\config\application.yml`

Under `tda.default-connection`, set the connection details:

```yaml
tda:
  default-connection:
    enable: true
    auth-type: UserPassword
    url: http://localhost:6041
    username: root
    password: taosdata
    explorer-url: http://localhost:6060
```

| Parameter | Description |
| --- | --- |
| `url` | TDengine REST API address, default port 6041 |
| `username` | TDengine username |
| `password` | TDengine password |
| `explorer-url` | taosExplorer access URL, default port 6060. **For remote access, this must be set to the server's actual IP or domain name** (for example `http://192.168.1.100:6060`); otherwise the browser cannot connect to the Explorer service |

Test the connection to TDengine TSDB-Enterprise:

```bash
curl --request POST \
  --user root:taosdata \
  --url http://localhost:6041/rest/sql \
  --data 'show databases;'
```

If the connection is successful, the list of databases in TDengine TSDB-Enterprise is displayed.

## 2.3.4 Start the IDMP Service

IDMP service will be started automatically after the TDengine All-in-One deployment. It can also be started manually with the command below:

<Tabs>
<TabItem label="Linux/macOS" value="linux">

```bash
sudo svc-tdengine-idmp start
```

</TabItem>
<TabItem label="Windows" value="windows">

```batch
C:\TDengine\idmp\bin\start-tdengine-idmp.bat
```

Or start the `tdengine-idmp-ui`, `tdengine-idmp-backend`, `tdengine-idmp-h2`, `tdengine-idmp-chat`, and `tdengine-idmp-cls` services through Windows Service Manager.

</TabItem>
</Tabs>

By default, the TDengine IDMP service listens on the following host ports:

- HTTP: `http://localhost:6042` or `http://ip:6042`
- HTTPS: `https://localhost:6034` or `https://ip:6034`

Once the service is running, open either address in a browser to access IDMP. The first visit requires license activation and system account creation. Continue to [section 2.4](./04-activation-and-login.md).
