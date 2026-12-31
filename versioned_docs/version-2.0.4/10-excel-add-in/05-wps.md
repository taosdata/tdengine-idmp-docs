---
title: 在 WPS 表格中使用插件
sidebar_label: 在 WPS 中使用插件
---

# 10.5 在 WPS 表格中使用插件

TDengine IDMP Excel 插件支持以加载项形式运行在 **Windows 版 WPS 表格**中（Beta）。插件复用同一套前端页面与数据查询能力，底层通过 WPS JSAPI 读写单元格，不需要安装 Microsoft Excel。

:::warning
WPS 支持目前处于 Beta 阶段。首次部署前，请先按[兼容性验证](#1056-兼容性验证)在目标机器上确认 WPS JSAPI 能力，并归档验证结果。
:::

## 10.5.1 适用范围

| 项目       | 要求                                                                                |
| ---------- | ----------------------------------------------------------------------------------- |
| 操作系统   | Windows 10 及以上                                                                   |
| WPS 版本   | 支持 JS 加载项（`wps.CreateTaskPane`）的 WPS 表格版本；WPS 12.1+ 使用 `publish.xml` |
| 网络       | 客户端可访问 IDMP 前端 HTTPS 地址（默认端口 6034）                                  |
| 浏览器内核 | WPS 内置 Chromium 内核，需支持 `fetch` 与 `ReadableStream`                          |

以下场景**不受支持**：

- macOS 版 WPS。
- 通过浏览器直接访问插件页面（没有 `window.wps`，只能浏览界面，无法读写表格）。
- WPS 文字、演示组件。

## 10.5.2 在线安装

在 Windows 客户端打开 PowerShell（WPS 11 需要管理员权限；WPS 12 通常普通用户即可），执行：

```powershell
powershell -ExecutionPolicy Bypass -c "& ([scriptblock]::Create((irm https://taosinstallers.blob.core.windows.net/tdengine-wps-add-in/install.ps1))) --url 'https://idmp.tdengine.net:6034'"
```

将 `https://idmp.tdengine.net:6034` 替换为您的实际 IDMP 前端地址。

**参数说明：**

| 参数    | 说明                                      |
| ------- | ----------------------------------------- |
| `--url` | IDMP 前端服务地址，安装脚本据此注册加载项 |

安装脚本会从在线地址下载并执行，自动完成注册文件写入、旧调试条目清理和 WPS 版本适配；无需手工修改 `oem.ini` 或 XML 文件。

- WPS 12.1+ 使用 `publish.xml`，通常不需要 UAC，可以普通用户身份运行；
- WPS 11 及更早版本需要写 `oem.ini`，若该文件位于受保护目录，请以管理员身份运行 PowerShell；
- 首次加载 WPS 12+ 时仍会弹出第三方加载项安全确认框，请点击 **允许**（详见下一节）。

> 在线安装脚本只负责注册加载项；加载项页面仍由 IDMP 前端提供，因此 `--url` 必须是客户端可访问的 IDMP 地址。
>
> 在线安装依赖该地址上已发布的最新 `install.ps1`；如果该地址尚未更新，请改用 10.5.3 本地安装方式。

## 10.5.3 部署加载项

WPS 加载项与 Excel 加载项的部署包不同：Excel 使用 `manifest.xml`，WPS 使用 `ribbon.xml` + `index.html` + 注册清单。
注册清单按 WPS 版本区分：

- **WPS 11 及更早**：`%APPDATA%\kingsoft\wps\jsaddons\jsplugins.xml`，并在 `oem.ini` 中启用 `JsApiPlugin=true`。
- **WPS 12.1.0.16910 及更高（含个人版）**：`%APPDATA%\kingsoft\wps\jsaddons\publish.xml`。WPS 个人版已限制旧 `oem.ini` + `jsplugins.xml` 方式，`install.ps1` 会自动选择该模式。

仓库中的 `tdengine-idmp-release/packaging/wps-addin/` 只保留安装/卸载脚本：

| 文件            | 作用                                                      |
| --------------- | --------------------------------------------------------- |
| `install.ps1`   | 一键安装脚本：按 WPS 版本注册、按需提权并清理旧调试加载项 |
| `uninstall.ps1` | 卸载脚本：清理注册清单条目和旧版本离线目录                |

加载项页面由 IDMP 前端 `frontend/public/wps/addin/` 提供，前端服务会直接暴露 `/wps/addin/`，无需复制额外静态文件。

部署步骤：

> 本地开发如果使用 Vite dev server 的 HTTPS 自签名证书，Windows/WPS CEF 不会信任。
> 请改用 WPS HTTP 预览：`pnpm build:wps` + `pnpm preview:wps`，地址为 `http://<前端机器 IP>:9091`；
> 生产环境使用受信任的 HTTPS 证书。

1. 确认客户端可访问 `https://<IDMP 地址>/wps/addin/`，且 `ribbon.xml` 可正常返回。
2. 在 Windows 客户端以普通用户打开 PowerShell，执行
   `.\install.ps1 --url https://<IDMP 地址>`。脚本会尝试关闭 WPS、按版本注册 `TDengine EAI`，
   并清理 `addin` / `127.0.0.1:3889` 旧调试项：
   - WPS 11 及更早：在 `office6\cfgs\oem.ini` 写入 `JsApiPlugin=true`，并写 `jsplugins.xml`；
   - WPS 12.1+：写 `publish.xml`，不再依赖 `oem.ini` 启用加载项，通常无需 UAC。
     无需手工修改任何配置文件。

   > **WPS 12+ 首次加载确认**：WPS 会弹出“确认允许来自 ‘TDengine EAI’ 的加载项 ‘`<IDMP 地址>/wps/addin/`’ 在 WPS 客户端中运行？”对话框。
   > 这是 WPS 对第三方在线加载项的正常安全确认，不是安装失败。确认地址与部署地址一致后点击 **允许**；
   > 如果点击 **拒绝**，加载项不会显示，可重新运行安装器并重启 WPS，或在 WPS 的加载项管理中重新启用。

3. 启动 WPS 表格，点击 **TDengine EAI** 功能区中的按钮。

完整命令与验证清单见 `tdengine-idmp-release/packaging/wps-addin/README.md`。

## 10.5.4 功能对照

| 功能                         | Excel | WPS 表格           |
| ---------------------------- | ----- | ------------------ |
| 元素树选择                   | 支持  | 支持               |
| 实时值、历史值、聚合值查询   | 支持  | 支持               |
| 数据写入指定单元格           | 支持  | 支持               |
| 单元格格式、底色、对齐、合并 | 支持  | 支持               |
| 选区拾取（选择输出单元格）   | 支持  | 支持（事件或轮询） |
| 配置保存到文档               | 支持  | 支持（隐藏工作表） |
| 事件浏览与属性/资产过滤      | 支持  | 支持               |
| 证书配置、连接管理           | 支持  | 支持               |

## 10.5.5 与 Excel 的行为差异

WPS 使用自有 JSAPI，不加载 Office.js，因此以下行为与 Excel 不同：

### 配置持久化位置

Excel 使用 `Office.context.document.settings` 保存配置；WPS 改为在文档中写入一张**隐藏工作表** `__idmp_datalink`，配置以 JSON 分块存放。

- 配置跟随工作簿保存，复制工作簿时一并复制。
- 隐藏工作表请勿手动删除，否则配置会丢失。
- 文档中没有该表时，首次保存会自动创建。

### 弹窗方式

WPS 不支持 Office 的 `displayDialogAsync`，元素选择、属性表单等弹窗改为**页内弹窗**（覆盖在任务窗格之上），交互流程与 Excel 一致。

### 选区拾取

优先监听 WPS 的 `WindowSelectionChange` 事件；若当前 WPS 版本不提供该事件，则每 400 毫秒轮询一次选区地址，最多等待数秒。轮询模式下拾取稍有延迟，属正常现象。

### 颜色与格式

WPS 的 `Interior.Color` 使用 BGR 十进制值，插件已做转换。若发现输出单元格底色与面板配色不一致，请反馈实际颜色值。

### 大选区读取

一次读取超过 5000 个单元格的文本时，插件只回填地址，不再逐格读取内容。请缩小选区或分批读取。数值与公式读取不受此限制。

## 10.5.6 兼容性验证

当前 Beta 版本不提供独立诊断页。请在真实 WPS 表格中验证以下项目，并反馈 WPS 版本与结果：

- 功能区出现「TDengine EAI」，点击后任务窗格能打开；
- 选择单元格后输出地址能正确回填；
- 执行一次写入、自动更新，以及手动删除后的更新行为；
- 深色/浅色主题下打印导出正常。

## 10.5.7 故障排查

| 现象                           | 可能原因                                                               | 处理方式                                                                                                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 功能区没有「TDengine EAI」     | 注册文件未生效、被清理，WPS 版本与注册模式不匹配，或首次安全确认被拒绝 | WPS 11：检查 `jsaddons\jsplugins.xml` 与 `oem.ini` 的 `JsApiPlugin=true`；WPS 12+：检查 `jsaddons\publish.xml` 及 `enable="true"`，并确认首次弹窗点击了「允许」；重启 WPS |
| 任务窗格空白                   | 前端地址不可访问或证书不受信任                                         | 用 WPS 内置浏览器直接访问该地址，处理证书后重试                                                                                                                           |
| 提示「当前环境不支持表格 API」 | 页面不在加载项容器中，缺少 `window.wps`                                | 从功能区按钮打开任务窗格，不要用外部浏览器                                                                                                                                |
| 配置保存后重新打开丢失         | 隐藏工作表被删除或文档未保存                                           | 保存工作簿；不要删除 `__idmp_datalink` 工作表                                                                                                                             |
| 拾取单元格无响应               | WPS 版本不支持选区事件                                                     | 等待轮询结果；仍失败请反馈 WPS 版本与操作步骤 |
| 底色与预期不一致               | `Interior.Color` 非 BGR 语义                                               | 反馈实际颜色值 |
| 选区过大                       | 一次读取超过 5000 个单元格文本                                             | 插件只回填地址；缩小选区后重试 |
