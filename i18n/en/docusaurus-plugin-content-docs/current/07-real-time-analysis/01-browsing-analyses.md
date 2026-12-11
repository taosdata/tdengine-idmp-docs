---
title: Browsing and Managing RT Analyses
sidebar_label: Browsing RT Analyses
---

# 7.1 Browsing and Managing RT Analyses

RT analyses are managed from the **RT analysis** tab on any element in the Explorer. Locate the target element in the asset tree and switch to the **Analyses** tab to view all analyses configured on that element.

## 7.1.1 The RT Analysis List

The RT analysis list is the core view for managing element RT analyses. It presents all configured analyses and their key information in a tabular format, enabling quick review of each analysis's trigger method, execution status, and last update time.

The RT analysis list includes the following columns:

| Column | Description |
|---|---|
| **Name** | The analysis name — click to open the analysis detail view |
| **Trigger Type** | The trigger type (Sliding Window, Periodic Window, etc.) |
| **Stream Name** | The underlying TDengine stream name for this analysis |
| **Template** | The RT analysis template this RT analysis was created from, if any |
| **Categories** | Category tags |
| **Status** | Current execution status: **Running** or **Paused** |
| **Update Time** | When the RT analysis was last modified |

## 7.1.2 Toolbar

The toolbar is located above the analysis list and provides common operations such as creating, pasting, refreshing, and exporting analyses.

| Control | Description |
|---|---|
| **+** | Create a new RT analysis manually — opens the analysis creation form |
| **Paste** | Paste a previously copied RT analysis onto this element |
| **Batch Pause / Batch Resume / Batch Delete** | Batch-apply the corresponding operation to the selected RT analyses (select rows first; see [7.1.6 Batch Operations](#716-batch-operations)) |
| **Refresh** | Reload the RT analysis list |
| **Auto-refresh interval** | Dropdown to set automatic refresh: Off, 1s, 5s, 10s, 15s, 30s, 1m, 5m |
| **Export Current List as CSV** | Export the RT analysis list as a CSV file |
| **Select Columns** | Show or hide columns in the list |

The filter area above the list provides a **Categories** dropdown to filter by category tag, and an **AI** button to toggle the AI-assisted creation panel.

## 7.1.3 Row Actions

Hover over any RT analysis row and click the **⋮** (more) menu on the right to access these actions:

| Action | Description |
|---|---|
| **View** | Open the read-only detail view for this RT analysis |
| **Edit** | Open the RT analysis in edit mode to modify its configuration |
| **Copy** | Copy this RT analysis so it can be pasted onto another element |
| **Convert to Template** | Save this RT analysis as a reusable RT analysis template in Libraries |
| **Trend Chart Analysis** | Open a trend chart for the element, useful for inspecting RT analysis output |
| **View output table history** | Page through the data in the RT analysis output table; available only for RT analyses that produce an output table, see [7.1.5 Viewing output table history](#715-viewing-output-table-history) |
| **Fill History** | Re-run the RT analysis over historical data to backfill output attributes |
| **Pause** | Pause the RT analysis — stops execution without deleting it (shows **Resume** when paused) |
| **Delete** | Delete the RT analysis and optionally delete the output data it produced |

## 7.1.4 Analysis Statuses

Each RT analysis has a definitive execution status indicating whether it is currently active. The status is displayed in the **Status** column of the RT analysis list.

| Status | Meaning |
|---|---|
| **Running** | The RT analysis stream computation is active and executing continuously as new data arrives |
| **Paused** | The RT analysis has been manually paused — no new computations run until resumed |

When deleting an analysis, a confirmation dialog asks whether to also delete the output data previously written by the analysis.

## 7.1.5 Viewing output table history

Every time an RT analysis fires, the results are written to its output table. The **Output table history** dialog pages through the data in that table and reads every data column, including columns that are not bound to any output attribute. RT analyses configured for event notification only do not produce an output table, so the entry is not offered for them.

The output table history can be opened from:

- The **⋮** menu of a row in the RT analysis list → **View output table history**.
- The history icon button at the top of the RT analysis detail view (tooltip: **View output table history**).

The dialog provides the following controls:

| Control | Description |
|---|---|
| **Time range** | Defaults to the last hour; adjust it to query a different period |
| **Auto refresh** | Re-queries the latest data at the configured interval, or refresh manually |
| **Pagination** | Pages through the data in descending time order; column headers show the column name and data type |
| **Export CSV** | Exports the query result as a CSV file |

:::note
This feature requires the view permission of the RT analysis detail. RT analysis templates under an element template support it as well; the entry is in the RT analysis list of that element template in Libraries.
:::

## 7.1.6 Batch Operations

RT analyses support batch operations by selection — all three operations (pause, resume, delete) are available: select one or more rows, then click **Batch Pause**, **Batch Resume**, or **Batch Delete** in the toolbar.

Batch operations execute row by row in the background. After submission, the page notifies that the operation was submitted for background processing, and an in-progress icon appears in the toolbar. When everything finishes, a result notification pops up (counts of succeeded / skipped / failed items, listing the names of the failed RT analyses when there are failures), and the list refreshes automatically. A single failed item does not affect the others.

| Constraint | Description |
|---|---|
| Selectable rows | Read-only rows (analyses propagated from element templates) and group header rows cannot be selected |
| Operation conditions | Pause requires the current status to be other than **Paused**; resume requires the current status to be **Paused** or **Not Ready** with the stream not failed; delete has no status condition. Rows that do not meet the conditions are counted as skipped |
| Failed stream | RT analyses whose stream has failed are not offered **Resume** — investigate the failure and recreate the analysis first |
| Limit | Up to 500 at a time; items beyond the limit are automatically split into multiple tasks |

The batch delete confirmation dialog offers **Delete output table** and **Delete output attributes** (both checked by default), which apply uniformly to the whole operation. RT analyses that depend on each other within the batch are deleted in dependency order (referencing analyses first). Output attributes kept because they are still referenced outside the batch are reported in the result notification with the retained count.
