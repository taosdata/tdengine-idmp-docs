---
title: Trial Run
sidebar_label: Trial Run
---

# 7.9 Trial Run

A trial run validates an analysis configuration against real data before the analysis is saved or published. When you click **Trial Run** in the form, the system snapshots the current form content, creates a temporary stream computation and temporary result tables from it, and presents the results together with any trial events in the **trial workbench**.

Trials are fully isolated from production: nothing is saved or published, production output attributes, data references, and search indexes are untouched, no notifications are sent, and no actions run. Trial events are stored separately and never appear in the production event list, notifications, or global event feeds.

Trial runs cover all four analysis scenarios — element self-analysis, child element aggregation, template self-analysis, and cross-element template analysis — support multi-substream analyses, and can run either as live computation or as a history replay over a selected range.

## 7.9.1 Starting a Trial Run

The **Trial Run** button is available in all three form modes: creating a new RT analysis, editing a draft, and editing a running analysis. It uses the form content as of the moment you click; saving first is not required.

1. Click **Trial Run**. The system validates the calculation semantics of the form first (triggers, expressions, output columns, event conditions, and data source access; items only checked at save time — such as name uniqueness and output attribute occupancy — are not verified here). On success, the **Analysis Trial Run** dialog opens.
2. Choose a mode:
   - **Live Trial** (default) — once the temporary stream is created, computation runs continuously on newly arriving data.
   - **History Trial** — a **History Range** is required (start and end time are mandatory). The system replays historical data within the selected range while building the temporary stream. The Periodic Window and Forecast triggers do not support History Trial; the option is disabled and only Live Trial is available.
3. Confirm to open the trial workbench and wait for the temporary streams to be built.

## 7.9.2 Viewing Trial Results

The trial workbench opens as a full-screen dialog; the original form stays mounted, and editing can continue after closing the workbench.

| Area | Description |
|---|---|
| **Status area** | Shows Creating, then Trialing; displays the temporary stream names, stream status, and remaining run time. For a History Trial it also shows the replay progress of each stream |
| **Results area** | When an output table exists, results can be viewed as a **Trend Chart** or a **Table**; for multi-substream analyses, a result selector switches between sub-analyses and their output columns |
| **Events area** | Lists trial events when event generation is configured; notification-only configurations without an output table show events only |
| **Trial stream SQL** | Click **View trial stream SQL** to inspect the stream SQL generated for this trial — structurally identical to what a real save would produce (only stream/table name prefixes differ), useful for troubleshooting |

:::note
Template-based analyses (Apply Calculation On an element template) additionally provide **instance element selection**: the first visible instance is selected by default, and **All visible elements** can also be chosen (up to 100 instances at a time). Multi-element results gain an element column, and columns of the same name from different elements are shown as separate series in the trend chart. Element self-analysis and child element aggregation have a single result table and offer no instance selection.
:::

## 7.9.3 Re-running After Changes

After modifying the form, click **Trial Run** again: the system creates a new trial session with new temporary resources and the workbench switches to the new results. The previous round ends immediately and is cleaned up.

## 7.9.4 Stopping and Ending

| Action | Behavior |
|---|---|
| **Stop computation** | Deletes the temporary streams; no new results or events are produced. Results already produced remain viewable |
| **End trial** (or closing the workbench) | Deletes the temporary streams, temporary result tables, and trial events, releasing all temporary resources |

- **Automatic cleanup on save** — when the configuration in the current form is saved or published successfully, the trials produced by this editing session stop immediately and are cleaned up; the workbench indicates the configuration has been saved, so stale snapshot results are not mistaken for results of the saved configuration.
- **Automatic cleanup on timeout** — when a trial goes idle or reaches its maximum run time, the system stops it automatically and cleans up; the workbench shows the end reason. This also applies when the page was closed unexpectedly.
- To compute again after stopping or ending, start a new trial run.

## 7.9.5 Limits

| Limit | Description |
|---|---|
| Active sessions | Up to 3 concurrent trials per user; end an existing trial first when exceeded |
| Run time | Automatic stop after 30 minutes idle; a single trial runs at most 2 hours |
| Trial events | Up to 10,000 trial events per trial; computation stops at the limit and existing results are kept |
| Temporary result tables | Up to about 1,000,000 rows per temporary result table; computation stops at the limit and existing results are kept |
| Instance selection | **All visible elements** queries at most 100 instances at a time |
| History range | Start time must be earlier than end time; replay duration is unlimited |
