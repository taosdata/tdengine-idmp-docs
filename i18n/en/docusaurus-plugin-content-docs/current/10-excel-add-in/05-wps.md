---
title: Using the Add-In in WPS Spreadsheets
sidebar_label: Using the Add-In in WPS
---

# 10.5 Using the Add-In in WPS Spreadsheets

The TDengine IDMP Excel Add-In can also run as a WPS add-in in **WPS Spreadsheets on Windows** (Beta). It reuses the same front-end pages and data query capabilities, reading and writing cells through the WPS JSAPI instead of Microsoft Excel.

:::warning
WPS support is in Beta. Before the first deployment, run the [compatibility verification](#1056-compatibility-verification) on the target machine and archive the results.
:::

## 10.5.1 Requirements

| Item             | Requirement                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| Operating system | Windows 10 or later                                                                                    |
| WPS version      | A WPS Spreadsheets build that supports JS add-ins (`wps.CreateTaskPane`); WPS 12.1+ uses `publish.xml` |
| Network          | The client can reach the IDMP front-end HTTPS address (default port 6034)                              |
| Browser engine   | The WPS embedded Chromium engine must support `fetch` and `ReadableStream`                             |

The following are **not supported**:

- WPS on macOS.
- Opening the add-in pages in a regular browser (no `window.wps`, so spreadsheet access is unavailable).
- WPS Writer and WPS Presentation.

## 10.5.2 Online Installation

Open PowerShell on Windows (administrator for WPS 11; a normal user is usually enough for WPS 12) and run:

```powershell
powershell -ExecutionPolicy Bypass -c "& ([scriptblock]::Create((irm https://taosinstallers.blob.core.windows.net/tdengine-wps-add-in/install.ps1))) --url 'https://idmp.tdengine.net:6034'"
```

Replace `https://idmp.tdengine.net:6034` with the actual IDMP front-end address.

| Parameter | Description                                        |
| --------- | -------------------------------------------------- |
| `--url`   | IDMP front-end address used to register the add-in |

The online script downloads and runs the installer, writes the registration manifest, removes stale debug entries, and selects the correct mode for the installed WPS version.

- WPS 12.1+ uses `publish.xml` and usually needs no UAC, so a normal PowerShell window is sufficient.
- WPS 11 and earlier need `oem.ini`; if that file is in a protected directory, run PowerShell as Administrator.
- WPS 12+ still asks for third-party add-in confirmation on first load. Click **Allow** (see the deployment section below).

> The online script only registers the add-in. Add-in pages are still served by the IDMP front end, so `--url` must be reachable from the client.
>
> Online installation depends on the latest `install.ps1` published at that address. If it has not been updated, use the local installation method in 10.5.3.

## 10.5.3 Deploying the Add-In

WPS add-ins use a different deployment package from Excel: Excel uses `manifest.xml`, while WPS uses `ribbon.xml` + `index.html` plus a registration manifest. The manifest depends on the WPS version:

- **WPS 11 and earlier**: `%APPDATA%\kingsoft\wps\jsaddons\jsplugins.xml`, with `JsApiPlugin=true` in `oem.ini`.
- **WPS 12.1.0.16910 and later (including Personal Edition)**: `%APPDATA%\kingsoft\wps\jsaddons\publish.xml`. Personal Edition no longer accepts the old `oem.ini` + `jsplugins.xml` path; `install.ps1` selects this mode automatically.

The `tdengine-idmp-release/packaging/wps-addin/` directory contains only the installation and uninstallation scripts:

| File            | Purpose                                                                     |
| --------------- | --------------------------------------------------------------------------- |
| `install.ps1`   | Registers the add-in for the installed WPS version and cleans stale entries |
| `uninstall.ps1` | Removes registration entries and old offline directories                    |

Add-in pages are served by the IDMP front end from `frontend/public/wps/addin/`; the front end exposes `/wps/addin/` directly, so no extra static files need to be copied.

Deployment steps:

1. Confirm that the client can reach `https://<IDMP host>/wps/addin/` and that `ribbon.xml` is returned.
2. In PowerShell, run `.\install.ps1 --url https://<IDMP host>`. The script stops WPS, selects the registration mode, registers **TDengine EAI**, and removes stale debug entries.
3. Start WPS Spreadsheets. On WPS 12+, the first load shows a third-party add-in confirmation for **TDengine EAI**; click **Allow**. If you click **Reject**, the add-in is not loaded; rerun the installer and restart WPS, or enable it in WPS add-in management.
4. Choose **TDengine EAI → Open DataLink** on the ribbon.

For full commands and the verification checklist, see `tdengine-idmp-release/packaging/wps-addin/README.md`.

## 10.5.4 Feature Parity

| Feature                                     | Excel     | WPS Spreadsheets             |
| ------------------------------------------- | --------- | ---------------------------- |
| Element tree selection                      | Supported | Supported                    |
| Current, historical, and aggregated queries | Supported | Supported                    |
| Writing data to cells                       | Supported | Supported                    |
| Cell format, fill color, alignment, merge   | Supported | Supported                    |
| Output cell picker                          | Supported | Supported (event or polling) |
| Configuration saved to the document         | Supported | Supported (hidden worksheet) |
| Event browsing and attribute/asset filters  | Supported | Supported                    |
| Certificate configuration and connections   | Supported | Supported                    |

## 10.5.5 Differences from Excel

WPS uses its own JSAPI and does not load Office.js, so the following behaviors differ:

### Where Configuration Is Stored

Excel stores configuration in `Office.context.document.settings`. WPS writes a **hidden worksheet** named `__idmp_datalink` and stores the configuration there as chunked JSON.

- Configuration is saved with the workbook and copied together with it.
- Do not delete the hidden worksheet manually, or the configuration will be lost.
- If the worksheet does not exist, it is created automatically on the first save.

### Dialogs

WPS does not support `displayDialogAsync`. Element pickers and attribute forms open as **in-pane dialogs** layered over the task pane. The interaction flow is the same as in Excel.

### Cell Selection

The add-in listens for the WPS `WindowSelectionChange` event when available. If the current WPS version does not provide it, the add-in polls the selection address every 400 milliseconds for a few seconds. Picking a cell may be slightly delayed in polling mode, which is expected.

### Colors and Formats

WPS `Interior.Color` uses a BGR decimal value; the add-in converts colors accordingly. If the fill color of an output cell does not match the panel color, report the actual value.

### Large Selections

Reading text from more than 5000 cells at once falls back to returning the address only. Reduce the selection or read in batches. Numeric and formula reads are not limited.

## 10.5.6 Compatibility Verification

The Beta build does not include a separate diagnostics page. Validate the following in a real WPS spreadsheet and report the WPS version and results:

- The **TDengine EAI** tab appears and the task pane opens;
- The output address is filled after selecting a cell;
- One write, one automatic update, and one update after a manual delete behave correctly;
- Print/PDF export works in light and dark themes.

## 10.5.7 Troubleshooting

| Symptom                               | Likely cause                                                                                                  | Resolution                                                                                                                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No **TDengine EAI** tab on the ribbon | Registration is missing or cleared, the mode does not match the WPS version, or first-load trust was rejected | WPS 11: check `jsaddons\jsplugins.xml` and `JsApiPlugin=true` in `oem.ini`; WPS 12+: check `jsaddons\publish.xml` and `enable="true"`, and confirm **Allow** was clicked; restart WPS |
| Task pane is blank                    | The front-end URL is unreachable or its certificate is untrusted                                              | Open the URL in the WPS embedded browser and fix the certificate                                                                                                                      |
| "Spreadsheet API not available"       | The page is not running inside the add-in container, so `window.wps` is missing                               | Open the task pane from the ribbon button, not from an external browser                                                                                                               |
| Configuration is lost after reopening | The hidden worksheet was deleted, or the workbook was not saved                                               | Save the workbook; do not delete the `__idmp_datalink` worksheet                                                                                                                      |
| Cell picking does not respond         | The WPS version does not support selection events                                                       | Wait for polling; if it still fails, report the WPS version and steps |
| Fill color does not match             | `Interior.Color` does not follow BGR semantics                                                          | Report the actual color value |
| "Selection too large"                 | More than 5000 cells of text are read at once                                                           | Only the address is filled; reduce the selection and retry |
