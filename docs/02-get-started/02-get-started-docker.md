---
title: Docker 快速上手
sidebar_label: Docker
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 2.2 Docker 快速上手

TDengine IDMP 提供基于 Docker Compose 的一键部署方式，可简化本地部署流程。该方式将同时安装 TDengine TSDB-Enterprise 与 TDengine IDMP，并自动建立两者之间的连接。

TDengine 官网下载中心提供了 All-in-one 安装方式，可以一行命令完成 TDengine 所有模块包含 IDMP 的安装部署，支持 Docker、Linux 和 Windows 等部署环境，详细过程请阅读[第 14.1.4 节](../14-administration/01-deployment-and-installation/04-all-in-one-deploy/index.md)

## 2.2.1 环境要求

- Docker Engine 20.10 或更高版本。参见 [Install Docker Engine](https://docs.docker.com/engine/install/)。
- Docker Compose 1.29.2 或更高版本。参见 [Install Docker Compose](https://docs.docker.com/compose/install/)。
- 稳定连接互联网

## 2.2.2 安装

请参考 TDengine 下载中心 [TDengine All-in-One](https://taosdata.com/downloads?product=TDengine+All-in-One&platform=Docker) 产品页面提供的安装指南，进行安装。

:::tip

使用 All-in-One 一键部署 TDengine IDMP 将自动切换至 [TDengine 镜像源](https://tdengine-registry.cn-beijing.cr.aliyuncs.com) 拉取镜像，大幅提升拉取镜像的速度。

:::

## 2.2.3 通过 Docker 启动 TDengine IDMP

通过 All-in-One 一键部署安装完成后，将自动启动 IDMP 及相关服务。手动启动的命令，如下所示：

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

该命令将提示您选择部署模式：

- **标准部署** — TDengine TSDB Enterprise + IDMP
- **完整部署** — TDengine TSDB Enterprise + IDMP + TDgpt（支持时序数据预测和异常检测功能）

AI 服务已作为独立镜像 `tdengine/idmp-ai-ee` 部署，Docker Compose 配置中将自动包含该服务。

默认情况下，TDengine IDMP 服务监听主机的以下端口：

- HTTP 访问：`http://localhost:6042` 或 `http://ip:6042`
- HTTPS 访问：`https://localhost:6034` 或 `https://ip:6034`

服务启动后，在浏览器中访问上述地址即可打开 IDMP。首次访问需要完成许可激活与系统账号创建，请继续阅读[第 2.4 节](./04-activation-and-login.md)。
