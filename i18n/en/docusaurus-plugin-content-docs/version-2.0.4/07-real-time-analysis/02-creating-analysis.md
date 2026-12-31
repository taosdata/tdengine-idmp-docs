---
title: Creating an RT Analysis
sidebar_label: Creating an RT Analysis
---

# 7.2 Creating an RT Analysis

To create a new RT analysis manually, navigate to an element's **RT analysis** tab and click **+** in the toolbar, or click the **+ Create New Analysis Manually** button in the empty list. This opens the analysis creation form.

The form is divided into numbered sections that you complete in order: **General Information**, **Trigger**, **Event**, **Calculation**, and **Actions**.

## 7.2.1 General Information

The General Information section (section 1 of the analysis form) defines the RT analysis's identification and global behavior options, including naming, categorization, and activation policy.

| Field | Description |
|---|---|
| **Name** (required) | A unique name for this RT analysis. Use concise and descriptive naming — for example, "Hourly Max Voltage" or "Compressor Efficiency". |
| **Categories** | Optional category tags to organize and filter RT analyses. You can create new tags inline. |
| **Enable analysis upon creation** | When checked (default), the RT analysis starts running immediately after it is saved. Uncheck to create the RT analysis in a paused state. |
| **Description** | Optional free-text description of what this RT analysis computes and why. |

:::note
Computation behavior options such as **Recalculate for out-of-order data** have moved to the **Basic settings** part of the [Calculation](./04-calculation.md#749-basic-settings) section. See [7.4.9 Basic Settings](./04-calculation.md#749-basic-settings).
:::

## 7.2.2 Trigger

The Trigger section defines when the RT analysis runs. See [Trigger Types](./03-trigger-types.md) for full details on all eight trigger types and their parameters.

All trigger types share two common optional fields:

- **Pre-filter** — A filter expression applied to the data before trigger evaluation. Only data rows satisfying the filter condition participate in the calculation. Useful for excluding invalid readings (e.g., filtering out zero values before computing averages).
- **Ignore no-data triggers** — When checked, a trigger is skipped if the trigger table received no new data since the previous trigger, so no empty results are produced. Applies to sliding and period windows only. For example, with a 1m sliding step computing a 5m average, enable this so no empty result is emitted for every step while the device is offline. See [7.3.11 Common Trigger Options](./03-trigger-types.md#7311-common-trigger-options).

In addition, some trigger types offer extra window-level options in the trigger settings:

- **Watermark** — shown for all trigger types except period windows and forecast: event-time tolerance for out-of-order data, e.g. `5s`; leave empty to disable. See [7.3.11 Common Trigger Options](./03-trigger-types.md#7311-common-trigger-options).
- **Window filter (True For) and open/close confirmation** — the Event Window provides a True For filter over the entire event window, plus open confirmation (START) and close confirmation (END) for debouncing. See [7.3.6 Event Window](./03-trigger-types.md#736-event-window).

:::note
**Max delay, Force Output, Trigger timing, Recalculate, Expired data, Low-latency calculation, and Fill History** have moved to the **Basic settings** part of the [Calculation](./04-calculation.md#749-basic-settings) section. See [7.4.9 Basic Settings](./04-calculation.md#749-basic-settings).
:::

## 7.2.3 Event

The Event section controls whether the RT analysis generates an event each time it fires, along with the event's structure, severity, and delivery policy. Leaving the **Event Template** field empty means no event is generated; selecting an event template enables event generation. See [Generating Events](./05-generating-events.md) for full details.

## 7.2.4 Calculation

The Calculation section defines what the RT analysis computes and where the results are stored. See [Calculation](./04-calculation.md) for full details.

## 7.2.5 Actions

The Actions section defines actions that run automatically when the RT analysis fires and a specified condition is met. Each action rule consists of a trigger condition and a referenced [action template](../13-libraries/04-action-templates.md). This section is optional; when no action rules are added, the RT analysis behaves as before. See [Configuring Actions](./08-actions.md) for full details.

## 7.2.6 Saving and Discarding

Click **Save** to create the RT analysis. If **Enable analysis upon creation** was checked, the RT analysis starts running immediately and appears in the list with **Running** status.

:::tip
Before saving, click **Trial Run** in the form to validate calculation results and event rules against real data — without saving anything or affecting production. See [7.9 Trial Run](./09-trial-run.md).
:::

Click **Discard** to cancel. If there are unsaved changes, a confirmation dialog will appear.

:::tip
The form includes a collapsible **User Guide** panel on the right side that explains each field as you fill it in.
:::

## 7.2.7 Updating an RT analysis

When editing an existing RT analysis and clicking **Save**, a confirmation dialog appears. Once confirmed, the RT analysis is recreated (the stream is rebuilt and the output table is rebuilt with it). The dialog offers the following options:

| Option | Default | Description |
|---|---|---|
| **Delete original output attributes** | Checked | Determines what happens to the original output attributes that are no longer output after the update. When checked, these attributes are deleted together with the update. When unchecked, the attributes themselves are kept, but the table and column in their data reference setting are cleared, so the attributes still exist but no longer point to any output data |
| **Delete original output table** | Checked | Deletes the old output table generated before the update, together with its data |
| **Keep output table name** | Unchecked | When checked, the output table keeps its name and the old data is deleted after the update; column names and types still change with this update |

:::note
**Delete original output attributes** is shown only when the RT analysis produces an output table. For an RT analysis configured for event notification only, the existing output data cleanup convention applies and the dialog does not offer this option.
:::
