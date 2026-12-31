---
title: Browsing Events
sidebar_label: Browsing Events
---

# 6.3 Browsing Events

Events can be browsed from two places: the **global Events view** in the main navigation, which shows all events across the entire system, and the **Events tab** on each individual element, which shows only the events for that element and optionally its descendants. Both views share the same layout, controls, and filtering options.

## 6.3.1 The Global Events View

The global events view provides a system-level event management interface with search, filtering, and export capabilities for centralized monitoring and management of events across all elements. Click **Events** in the top navigation bar to open the system-wide events list. This view shows all events across all elements that the current user has permission to access.

### 6.3.1.1 Toolbar

The toolbar provides search, filtering, and data export functions for the event list.

| Control                       | Description                                                                                                                                                                              |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Filter**                    | Add multiple filter conditions and combine them with AND/OR logic to filter the event list                                                                                               |
| **Group**                     | Add event attributes as grouping conditions to display the event list in groups                                                                                                          |
| **Search**                    | Search events by name or other text                                                                                                                                                      |
| **AI Function**               | Open the AI function panel to run AI functions based on the current event list                                                                                                           |
| **Batch Ack**                 | Appears when the selection contains unacknowledged events; acknowledge all selected events at once                                                                                       |
| **Add to Analysis Workbench** | Available after selecting events; add the selected events to the analysis workbench                                                                                                      |
| **Column selector**           | Show or hide optional columns, and **add attribute columns** — event attributes added to the table as dynamic columns. The **Path** column (element hierarchy path) is hidden by default |
| **Refresh**                   | Reload the events list                                                                                                                                                                   |
| **Import Events**             | Import events from a CSV file; see [Importing Events](#633-importing-events) for the controls and CSV rules                                                        |
| **Export CSV**                | Export the current filtered event list as a CSV file                                                                                                                                     |
| **Batch Delete**              | Available after selecting events; batch-delete the selected events                                                                                                                       |
| **Save as Panel**             | Save the current event list as a panel so it can be added to a dashboard                                                                                                                 |

### 6.3.1.2 Filters

The following filter controls support narrowing the event list by acknowledgment status, category, and template.

- **Show Unacknowledged only:** Toggle to show only events that have not been acknowledged
- **Categories:** Filter by event category tag
- **Template:** Filter by event template. After selecting a specific template, its attributes become available as fields when adding filter conditions (no attributes are added when "All" is selected). If you switch templates, conditions on the previous template's attributes are marked as invalid and removed when you click **Confirm**

### 6.3.1.3 Left Sidebar

In addition to the global event list, the left sidebar provides access to groups and saved event filters.

- **Groups:** The group tree shared by all pages. Add events to static groups or collect them automatically with a dynamic rule. See [11.5 Groups and Quick Access](../11-collaboration/05-group-and-quick-access.md) and [6.3.4.1 Events and Groups](#6341-events-and-groups).
- **Event Filters:** Saved filter configurations (see [Saved Event Filters](#6342-saved-event-filters) below).

### 6.3.1.4 Event List Columns

The event list displays key information for each event in a table format. The columns are described below.

| Column             | Description                                              |
| ------------------ | -------------------------------------------------------- |
| **S**              | Severity level indicator icon                            |
| **A**              | Acknowledgment status icon                               |
| **Name**           | Event name — click to open the event detail page         |
| **Duration**       | Elapsed time from start to end                           |
| **Start Time**     | Event start timestamp                                    |
| **End Time**       | Event end timestamp (blank if the event is still active) |
| **Categories**     | Category tags                                            |
| **Template**       | Event template name                                      |
| **Severity Level** | Severity label                                           |
| **Reason Code**    | Reason code if set                                       |
| **Description**    | Description text                                         |

### 6.3.1.5 Row Actions

Each event row provides a context menu with actions for viewing details, sending notifications, acknowledging events, trend analysis, and deletion. Hover over any event row to reveal the **⋮** (more) menu on the right. Click it to expand the following options:

| Action                   | Description                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **View**                 | Open the event detail page                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Send Notification**    | Manually re-dispatch notifications for this event (resent using each notification instance's content snapshot); ended events can be resent too, events that never sent a notification are force-dispatched with content freshly rendered from the currently effective rules, and an explicit error is shown when the event has been acknowledged, has been marked invalid, or no resendable content can be produced at all |
| **Ack**                  | Acknowledge the event                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Trend Chart Analysis** | Open a trend chart for the event's time range on its associated element                                                                                                                                                                                                                                                                                                                                                    |
| **Delete**               | Delete the event record                                                                                                                                                                                                                                                                                                                                                                                                    |

## 6.3.2 Element-Level Events

The element-level events view focuses on events for a single element and its descendants, suitable for monitoring events on specific equipment or production lines. Each element has its own **Events** tab showing only the events associated with that element. Navigate to any element in the asset tree and click the **Events** tab.

A scope toggle controls which events are shown:

- **This element only:** Shows events generated by analyses configured on this element
- **Include child elements:** Expands the list to include events from all descendant elements in the hierarchy

The include-child-elements option makes it convenient to review all operational events for an entire production line or site — simply navigate to the appropriate level in the asset tree.

The element-level events tab has the same filters, columns, and row actions as the global events view. Its toolbar includes all the same controls plus three additional ones specific to this context:

| Control                      | Description                                                                                                                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Include Child Elements**   | Toggle, located to the right of **Show Unacknowledged only**. When enabled, the event list expands to include events from all descendant child elements of the current element, making it convenient to comprehensively review events across an entire production line or site |
| **Generate test event data** | Create a test event on this element for development and validation purposes                                                                                                                                                                                                    |
| **Notification Rule**        | Open this element's notification rule panel on the right side of the page to manage the element's multiple notification rules — see [Alerts and Notifications](./05-alerts-and-notifications.md)                                                                               |

## 6.3.3 Importing Events

Events enter the system in one of two ways: analyses generate them automatically when a condition is met, or they are imported from outside. Import supports two routes — uploading a CSV file on the page, or having an external system call the import API. Both use the same template structure and validation rules, and an imported event behaves exactly like any other event once it is in the system.

The account performing the import needs the event import permission.

### 6.3.3.1 Opening the Import Dialog

1. Open the **Events** list, or open it from an element's **Events** tab. In the latter case the current element becomes the default associated element for this import.
2. Click the **Import Events** icon in the toolbar to open the **Import Events** dialog.

The dialog contains the following fields.

| Field                         | Description                                                                                                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Associated Element**        | Optional. When set, it is the default element for this import: rows with an empty **Element** cell in the CSV are attached to it. When not set, every row must specify an element |
| **Process Recipe (Optional)** | Imports along a recipe structure. Selecting one clears and disables **Event Template**; the **Event Template** column in the CSV becomes required and must name a template bound to that recipe |
| **Event Template (Optional)** | Imports against a single template. Selecting one clears and disables **Process Recipe**; the **Event Template** column in the CSV may be left empty, and empty cells use this template |
| **Template**                  | Downloads the CSV template for the current selection, named `EventImportTemplate.csv`                                                                                    |
| **File**                      | Select one `.csv` file. One file per import                                                                                                                              |
| **File Encoding**             | **Auto Detect** by default. Select the actual encoding when detection is wrong. UTF-32 files are not supported                                                          |

**Process Recipe** and **Event Template** are mutually exclusive: selecting one clears and disables the other, so clear the current selection before switching.

For the full recipe-driven flow — how a recipe is configured, how imported events are grouped, and how they reach the workbench — see [Batch Analysis Workbench](./09-batch-analysis.md).

### 6.3.3.2 Downloading the Reference Template

The columns are determined by the current selection, in this order: Element, Event Template, fixed fields, then attribute columns.

| Selection                   | Template content                                                                                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Neither selected            | Element and Event Template columns plus the fixed fields; no attribute columns                                                                                                              |
| Event Template selected     | All attributes of that template are appended                                                                                                                                               |
| Process Recipe selected     | The union of attributes from the recipe's base template and its bound level templates, with duplicate names collapsed into one column; line 3 of the instructions lists the permitted templates |

The template is written in UTF-8 with a BOM. It starts with several `#` comment lines; the first line after them is the header. **Download the template again after changing the selection** — do not reuse a file downloaded for another recipe or template.

### 6.3.3.3 Completing the CSV

Column headers follow the language of the system the template was downloaded from; the English header names are listed below.

| Field            | Required   | Description                                                                                                                                                                          |
| ---------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Element          | Conditional | Required on every row when **Associated Element** is not set in the dialog, for example `/Bearing Steel Line/Steelmaking Workshop/EAF-1`. A path that cannot be resolved fails the row; it does not fall back to the dialog element |
| Event Template   | Conditional | Required in recipe mode and must be a template bound to the recipe. Optional in single-template mode. When neither is set and the cell is empty, the built-in `Imported-Event-Template` is used |
| Event Name       | Yes        | Display name of the event                                                                                                                                                            |
| Start Time       | Yes        | See the time formats below                                                                                                                                                           |
| End Time         | Yes        | Must not be earlier than Start Time                                                                                                                                                  |
| Description      | No         | Free text                                                                                                                                                                            |
| Severity Level   | No         | `Default`, `Information`, `Warning`, `Minor`, `Major`, or `Critical`. When empty, the template default applies                                                                        |
| Event Time       | No         | When empty, a random value between Start Time and End Time is used. A supplied value must fall inside that range                                                                     |
| Reason           | No         | Free text                                                                                                                                                                            |
| Categories       | No         | Separate multiple category names with commas and enclose the whole field in double quotes. Every name must already exist in the system, otherwise the row fails. When empty, the event is filed under `Imported-Event` |
| Event Status     | No         | `Ack` or `Unack`. When empty, the template's acknowledgment setting decides: templates that allow acknowledgment import as acknowledged, others as unacknowledged. `Ack` on a template that does not allow acknowledgment is still imported as `Unack` |

Attribute columns follow the fixed fields and are named after the attributes. An attribute column only carries meaning for rows that use a template defining it; empty attributes are not stored.

The time fields accept the following forms:

| Form                      | Example                     |
| ------------------------- | --------------------------- |
| Millisecond timestamp     | `1794093000000`             |
| `yyyy-MM-dd HH:mm:ss`     | `2026-11-20 07:10:00`       |
| `yyyy-MM-dd HH:mm:ss.SSS` | `2026-11-20 07:10:00.000`   |
| `yyyy/MM/dd HH:mm:ss`     | `2026/11/20 07:10:00`       |
| `yyyy/MM/dd HH:mm:ss.SSS` | `2026/11/20 07:10:00.000`   |
| ISO-8601                  | `2026-11-20T07:10:00+08:00` |

The first five forms carry no time zone and are interpreted in the time zone of the IDMP server. When the data comes from a system in another time zone, write ISO-8601 with an explicit offset so the times do not shift when the deployment moves.

Lines beginning with `#` are comments and are ignored; the first non-comment line must be the header.

### 6.3.3.4 Uploading and Importing

1. Return to the **Import Events** dialog and confirm that **Associated Element**, **Process Recipe**, and **Event Template** match the selections used to download the template.
2. Select or drag the completed `.csv` file into the file area.
3. Check **File Encoding**. If the file's actual encoding differs from the selection, choose the actual encoding first.
4. Click **Confirm**.

Every data row is validated before anything is written:

- If any row fails validation, **none of the events in the file are written** and the errors are returned grouped by row number. Common causes are a missing required field, a malformed time, an end time earlier than the start time, an unknown category name, an unresolvable element path, and a missing recipe level attribute.
- Fix the file and import it again; there is no need to clean up previously imported data.

After a successful import the system reports how many events were written and refreshes the event list.

### 6.3.3.5 Importing Through the API

Beyond manual upload, the same import capability is available as an API. Event Frame data from batch analysis systems, MES, or historians — batch start and end, process stages, operation records — can be brought into IDMP through the API, and the resulting events are indistinguishable from manually imported ones. There are two ways to wire it up:

- **External system pushes:** the source system generates a CSV in the template structure and calls the import API.
- **Scheduled pull:** a job queries the MES or batch analysis system for Event Frame intervals, converts them to the template format, and writes them in. Use this when the source system cannot push but the data still needs to stay in sync.

Typical integrations:

- Backfill historical batch events from an MES or batch analysis system into IDMP for cross-batch correlation.
- Migrate alarms, downtime, and maintenance records from a historian in bulk.
- Write the previous shift's events on a schedule.

Two things to watch: column names must match the language and configuration of the target system, so download the template through the API before filling it in; authentication uses an API key shared with the MCP interface and the CLI. For endpoints and calling conventions, see [Integrating with Other Systems](../15-integrating-with-other-systems/index.md).

## 6.3.4 Groups and Saved Filters

The **Groups** node and the **Event Filters** node in the left sidebar serve different purposes: **Groups** are quick-access entry points for team sharing, where events can be added manually to static groups or collected automatically by a dynamic group's search conditions; **Saved Filters** store a set of query conditions that is re-executed on every click.

Note that the **Group** control in the events list toolbar is a different feature: it groups the list by event attribute for display and does not create a collection.

### 6.3.4.1 Events and Groups

Events can span elements and templates and be added to one or more static groups, regardless of event time and status. Group creation, hierarchy, and permission sharing use the same mechanism as for other objects. For complete operations, see [11.5 Groups and Quick Access](../11-collaboration/05-group-and-quick-access.md).

**Add events to a group:**

1. Open the **⋮** menu on an event row in the events list, on the event detail page, or on an event node in the left tree.
2. Choose **Add to Group**.
3. Select one or more static groups in the dialog. If the target group does not exist yet, click **+ New group** to create it inline.
4. Click **Add**.

Members of a static group are not added or removed automatically, and changes in event status do not change their membership. To collect events automatically when conditions are met, create a dynamic group with **Event** as the object type and configure search conditions; dynamic group results are queried in real time when opened or refreshed.

To remove an event from a group, choose **Remove from group** from the **⋮** menu on the object node or member page row. This removes only the link; the event is not deleted. Deleting a group does not delete its events either. Events in a group are listed uniformly on the member page; click an event name to open its details.

### 6.3.4.2 Saved Event Filters

Saved event filters persist frequently used search criteria so the same query can be run again quickly.

To create one, run an event search with any combination of filter controls and save the current result as a named filter. The filter then appears in the **Event Filters** section of the left sidebar.

To use one, click the filter name to re-run the same search and restore its result. The **⋮** menu on a filter node supports renaming and deletion.
