---
title: Get Started with Docker
sidebar_label: Docker
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 2.2 Get Started with Docker

TDengine IDMP provides a one-click Docker Compose deployment that simplifies local setup. This installs TDengine TSDB-Enterprise together with TDengine IDMP and automatically establishes the connection between them.

The TDengine Download Center provides an All-in-One installation method that deploys all TDengine modules, including IDMP, with a single command. For details, see [section 14.1.4](../14-administration/01-deployment-and-installation/04-all-in-one-deploy/index.md).

## 2.2.1 Environment Requirements

- Docker Engine 20.10 or later. See [Install Docker Engine](https://docs.docker.com/engine/install/).
- Docker Compose 1.29.2 or later. See [Install Docker Compose](https://docs.docker.com/compose/install/).
- A stable internet connection

## 2.2.2 Installation

Please follow the guide provided on the [TDengine All-in-One](https://tdengine.com/downloads/?product=TDengine+All-in-One&platform=Docker) product page in the TDengine Download Center.

## 2.2.3 Start TDengine IDMP with Docker

After All-in-One installation completes, IDMP and related services are started automatically. You can also start them manually.

<Tabs>
<TabItem label="Linux/macOS" value="linux">

```bash
cd ~/.apex/docker
./tdengine.sh start
```

</TabItem>
<TabItem label="Windows" value="windows">

```batch
cd C:\ProgramData\TDengine\Apex\docker
.\tdengine.ps1 start
```

</TabItem>
</Tabs>

This command prompts you to select a deployment mode:

- **Standard** — TDengine TSDB Enterprise + IDMP
- **Full** — TDengine TSDB Enterprise + IDMP + TDgpt (time-series forecasting and anomaly detection)

The AI service is deployed as the independent image `tdengine/idmp-ai-ee` and is included automatically in the Docker Compose configuration.

Required images are pulled automatically if they are not present locally.

By default, the TDengine IDMP service listens on the following host ports:

- HTTP: `http://localhost:6042` or `http://ip:6042`
- HTTPS: `https://localhost:6034` or `https://ip:6034`

Once the service is running, open either address in a browser to access IDMP. The first visit requires license activation and system account creation. Continue to [section 2.4](./04-activation-and-login.md).
