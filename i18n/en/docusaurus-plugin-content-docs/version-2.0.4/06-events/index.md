---
title: Events
sidebar_label: Events
---

# 6 Events

An event in TDengine IDMP is a discrete operational occurrence with a defined start time, end time, and duration — the digital record that something happened. A pump tripped, a temperature exceeded its limit, a batch phase completed, a maintenance window began. This concept is equivalent to **event frames** in AVEVA PI System, one of the most powerful ideas in industrial data management.

Raw sensor streams provide a measurement value at a given moment; events record what was happening operationally — and for how long. Instead of searching through millions of data points to find when a compressor ran in surge, querying the structured event record that already captured it is sufficient.

## Events in the AI Era

Events matter even more as AI becomes central to industrial operations. AI and machine learning systems work best when data is structured and contextualized — and that is exactly the capability that events provide. Compared to feeding a model millions of raw sensor readings, providing structured records is far more effective: "Compressor Surge, Start: 10:23:15, Duration: 12 seconds, Severity: High." That context is what turns signal data into something a model can reason about.

Events directly enable the industrial AI use cases that matter most: training predictive maintenance models, powering anomaly detection, performing root cause analysis, and driving AI agents that can reason about what is happening in a plant. All of these require not just measurement values, but an understanding of the operational conditions those values represented — and for how long. Events are the bridge between continuous time-series data and the operational intelligence that AI systems need to be useful.

## Event Lifecycle

Events in TDengine IDMP are always generated automatically by RT analysis rules associated with an element, following a standardized lifecycle from template definition to event creation and notification delivery.

```text
Event Template (defined in Libraries)
        ↓
RT Analysis (configured on an element, references the template)
        ↓
Event (generated automatically when the RT analysis condition is met)
        ↓
Notification (optionally sent to configured contact points)
```

Every event must be based on an **event template**, which defines the naming pattern, severity level, categories, custom attribute schema, and acknowledgment requirements. Event templates are managed under **Libraries → Event Template**.

## Standard Event Fields

Every event carries the following standard fields, which describe the event's time range, associated objects, severity, and current processing status.

| Field | Description |
|---|---|
| **Name** | Display name generated from the naming pattern in the event template |
| **Start Time** | When the event began |
| **End Time** | When the event ended (blank if still active) |
| **Template** | The event template this event was created from |
| **Severity Level** | Severity category (Critical, Major, Minor, Warning, Normal) |
| **Operating Reason** | The operational reason that triggered this event, written by the RT analysis when the event is generated |
| **Current Value** | The value of the key measurement at the event's start time |
| **Reason Code** | Optional code identifying the cause |
| **Categories** | Tags for filtering and grouping |
| **Description** | Free-text description |
| **Associated Element** | The element that generated this event |
| **Associated Analysis** | The RT analysis rule that triggered this event |
| **Parent Event** | For a child event, the parent event it belongs to; blank for ordinary events |
| **Status** | Acknowledgment status of the event (Unacknowledged / Acknowledged) |
| **Acknowledged By** | The user who acknowledged the event (blank if unacknowledged) |

In addition to these standard fields, an event can carry **custom attributes** — named values recorded at the time of the event, such as the peak temperature during an exceedance or the batch ID at the time of a fault. Custom attributes are defined in the event template.

## What's Covered in This Chapter

This chapter covers the complete event management workflow, from template definition to event browsing, detail viewing, alert notifications, acknowledgment, and analysis workbench.

- **[Event Templates](./01-event-templates.md)** — Creating and managing event templates in Libraries
- **[Child Events](./02-child-events.md)** — Modeling "one situation, multiple severities" with parent and child events
- **[Browsing Events](./03-browsing-events.md)** — The global events view, element-level events, and filtering
- **[Event Detail](./04-event-detail.md)** — General information plus five bottom tabs: Attributes, Associated Attributes, Annotations, Notification Record, and Child Events
- **[Alerts and Notifications](./05-alerts-and-notifications.md)** — Contact points, notification rules, and notification behavior
- **[Acknowledgment](./06-acknowledgment.md)** — Acknowledging events and the acknowledgment workflow
- **[Analysis Workbench](./07-trend-analysis.md)** — Analyzing events with the analysis workbench
- **[Root Cause Analysis](./08-root-cause-analysis.md)** — Root cause analysis based on events
- **[Batch Analysis Workbench](./09-batch-analysis.md)** — Configure process recipes, import recipe-based events, and compare process metrics across batches

This chapter covers how events are produced and managed. For the analysis methods — multi-event comparison, start-time alignment, duration normalization, envelopes, and how to use the Batch Analysis Workbench — see [9.6 Event and Batch Analysis](../09-advanced-analytics/06-batch-event-analysis.md).

import DocCardList from '@theme/DocCardList';

<DocCardList />
