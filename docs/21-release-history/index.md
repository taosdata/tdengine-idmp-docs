---
title: 发布历史
sidebar_label: 发布历史
---

TDengine IDMP 版本号采用四位版本号，由 `MAJOR.MINOR.PATCH.HOTFIX` 四部分组成，中间由 `.` 分隔，具体定义如下：

- **Major：** 产品有重大重构，不能直接升级，如需升级，请联系 TDengine 客户支持团队
- **Minor：** 有重大新特性，升级后不可回退
- **Patch：** 有新特性或缺陷修复，升级后可以回退
- **Hotfix：** 紧急修复，升级后可以回退

欢迎到[下载中心](https://taosdata.com/downloads)下载安装包。

## 待发布

- 修复：内嵌 H2 数据库允许远程连接的问题。TCP 服务仅监听 `127.0.0.1:6039`，Web 控制台（6038）已关闭。
- 修复：新安装的 H2 数据库不再共用固定密码。安装时可指定用户名（默认 `admin`）并设置密码，留空则自动生成密码。升级保留原有账号和密码。

## 已发布版本

import DocCardList from '@theme/DocCardList';

<DocCardList />
