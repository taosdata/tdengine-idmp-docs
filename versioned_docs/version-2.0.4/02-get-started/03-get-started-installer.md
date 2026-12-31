---
title: 安装包快速上手
sidebar_label: 安装包
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 2.3 安装包快速上手

TDengine 下载中心 [TDengine All-in-One](https://taosdata.com/downloads?product=TDengine+All-in-One) 产品页面，提供了安装命令，可以快速完成包含 IDMP 在内的所有模块的安装部署，支持 Windows、Linux 等操作系统，详细过程请阅读[第 14.1.4 节](../14-administration/01-deployment-and-installation/04-all-in-one-deploy/index.md)

## 2.3.1 系统要求

安装前，请确保以下前置条件已满足：

- TDengine TSDB-Enterprise 3.4.1.7 或更高版本——必须已安装并运行。参见 [使用安装包部署](https://docs.taosdata.com/get-started/package/)。
- Java 21 或更高版本 (安装命令将自动安装)
- glibc 2.28 或更高版本（仅针对 Linux）
- Microsoft Visual C++ Redistributable 14.44 或更高版本 (安装命令将自动安装, 仅针对 Windows)
- 稳定连接互联网
- 已正确配置的系统时区。请参考操作系统的用户手册进行设置。

如需了解完整的硬件和操作系统要求，请参见[部署规划](../14-administration/01-deployment-and-installation/02-planning.md)。

## 2.3.2 安装 TDengine IDMP

请参照 TDengine 下载中心 [TDengine All-in-One](https://taosdata.com/downloads?product=TDengine+All-in-One) 产品页面，提供的安装指南进行安装。

:::tip

1. 在 Windows 系统中，请临时关闭安全防护，再启动 TDengine 安装器；
1. 在 Linux 系统中，需以 `root` 身份执行命令行；

:::

## 2.3.3 配置与 TDengine TSDB 的连接

用文本编辑器打开配置文件：

- Linux / macOS：`/usr/local/taos/idmp/config/application.yml`
- Windows：`C:\TDengine\idmp\config\application.yml`

在 `tda.default-connection` 下，配置连接信息：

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

| 参数             | 说明                                                                                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `url`          | TDengine REST 接口地址，默认端口 6041                                                                                                                                                     |
| `username`     | TDengine 用户名                                                                                                                                                                           |
| `password`     | TDengine 密码                                                                                                                                                                             |
| `explorer-url` | taosExplorer 的访问地址，默认端口 6060。**如需远程访问 IDMP，必须将此地址配置为服务器的实际 IP 或域名**（例如 `http://192.168.1.100:6060`），否则浏览器将无法连接到 Explorer 服务 |

（可选）执行以下命令测试与 TDengine TSDB-Enterprise 的连接：

```bash
curl --request POST \
  --user root:taosdata \
  --url http://localhost:6041/rest/sql \
  --data 'show databases;'
```

连接成功时，将返回 TDengine TSDB-Enterprise 的数据库列表。

## 2.3.4 启动 IDMP 服务

TDengine 安装器安装完成后，IDMP 服务会自动启动；手动启动的命令，如下所示：

<Tabs>
<TabItem label="Linux/macOS" value="linux">

```bash
sudo svc-tdengine-idmp start
```

</TabItem>
<TabItem label="Windows 安装" value="windows">

```batch
C:\TDengine\idmp\bin\start-tdengine-idmp.bat
```

或通过 Windows 服务管理器启动 `tdengine-idmp-ui` 、 `tdengine-idmp-backend` 、 `tdengine-idmp-h2` 、 `tdengine-idmp-chat` 和 `tdengine-idmp-cls` 五个服务。

</TabItem>
</Tabs>

默认情况下，TDengine IDMP 服务监听主机的以下端口：

- HTTP 访问：`http://localhost:6042` 或 `http://ip:6042`
- HTTPS 访问：`https://localhost:6034` 或 `https://ip:6034`

服务启动后，在浏览器中访问上述地址即可打开 IDMP。首次访问需要完成许可激活与系统账号创建，请继续阅读[第 2.4 节](./04-activation-and-login.md)。
