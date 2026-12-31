---
title: Trigger Types
sidebar_label: Trigger Types
---

# 7.3 Trigger Types

The trigger defines when an RT analysis fires. TDengine IDMP supports ten trigger types — click the **Trigger Type** card in the Trigger section of the analysis form to select one, and hover over a card to view its description.

Triggers other than Periodic Window depend on an element's attributes having live data flowing through TDengine — specifically, the attributes must be of **TDengine Metric** data reference type. If an element has no such attributes, only Sliding Window and Session Window are available.

## 7.3.1 Sliding Window

Fires on a fixed sliding time interval based on event time — the timestamps of the incoming data.

### 7.3.1.1 When to Use

- You need a metric that is always fresh and continuously updated as new data arrives
- You want rolling aggregations such as moving averages, rolling totals, or sliding-window KPIs
- Operators need a dashboard value that reflects the last N minutes of activity at all times
- You want to detect trends or rate-of-change by comparing successive window results

### 7.3.1.2 Parameters

| Parameter | Description |
|---|---|
| **Sliding** | The time between two consecutive calculations — how often the results refresh. With a window duration set, every trigger recomputes the most recent window. Example: leave the window duration empty and set a 1h sliding duration with a 5m offset — triggers fire hourly at :05 from 1:05 onward, and each trigger computes only the data that arrived between the two trigger points: 1:05 computes data arriving 0:05–1:05, 2:05 computes 1:05–2:05. |
| **Interval** (optional) | How much data each calculation looks back over; once set, it forms an aggregation window of fixed width. Example: a 1h window duration with a 5m sliding duration recomputes the average over the last hour every 5 minutes; another example: window duration 3d with a 1h sliding duration and a 1d offset recomputes the latest 3-day window every hour, with the window bounds shifted one day later — the window covers day 2 0:00 to day 5 0:00 (without the offset it would be day 1 0:00 to day 4 0:00); see the worked example below for concrete trigger times and window ranges. Leave it empty for no window — each trigger then processes only the data that arrived between the two trigger points, row by row (the form described in [7.3.9 Sliding Trigger](#739-sliding-trigger)). |

Both durations accept offsets for aligning the trigger moment or window bounds to business times such as shift changes. The offsets are mutually exclusive with the durations: once a window duration is set, the sliding offset is disabled; once a sliding offset is set, the window duration is disabled.

**Worked example.** With window duration 3d, sliding duration 1h, and a 1d offset, the window covers day 2 0:00 to day 5 0:00 (without the offset it would be day 1 0:00 to day 4 0:00). Every hourly trigger between day 2 0:00 and day 4 23:00 (e.g. 14:00 on day 3) recomputes the data already arrived within day 2 0:00 – day 5 0:00, rolling forward as new data arrives; at day 5 0:00 that window closes and the latest window switches to day 5 0:00 – day 8 0:00, which subsequent hourly triggers recompute.

### 7.3.1.3 Examples

**Rolling energy consumption.** A factory floor dashboard shows average power draw for each motor over the last 10 minutes, recalculated every minute. Operators can spot a motor running hotter than usual before it trips a breaker.

**Production rate tracking.** A packaging line counts units produced in the last 5 minutes, updated every 30 seconds. The line supervisor can see in real time whether the rate is on target for the shift goal.

**Vibration trending.** A rotating equipment monitor computes RMS vibration over a 1-minute sliding window every 15 seconds. A gradual upward trend in the output signals developing bearing wear days before a fault occurs.

---

## 7.3.2 Anomaly Detection

Runs an anomaly detection algorithm against a target attribute on a sliding schedule. The system automatically identifies readings that deviate from expected behavior without requiring manually defined thresholds.

### 7.3.2.1 When to Use

- You want to catch abnormal behavior without knowing in advance what "abnormal" looks like
- Equipment behavior is complex enough that fixed thresholds produce too many false alarms
- You want the system to learn the normal operating pattern and flag deviations automatically
- You need early warning of developing faults that would not yet breach a hard limit

### 7.3.2.2 Parameters

| Parameter | Description |
|---|---|
| **Sliding** | How often to run the anomaly check |
| **Target** (required) | The attributes to analyze for anomalies, configured as **attribute groups**. One group is provided by default; click **Add Attribute Group** to add more. Each group generates an independent anomaly detection sub-analysis. When no additional groups are added (a single group), selecting multiple targets automatically creates an independent sub-analysis for each target attribute. |
| **Algorithm** (required) | The anomaly detection algorithm to apply |
| **White Noise Data Check** | When enabled, skips the anomaly check if the data appears to be white noise (no meaningful signal) |
| **Algorithm Parameters** | Optional algorithm-specific parameters in `a=1,b=2,c=3` format |

**Attribute groups (covariate detection)**: multiple attributes within the same group enter one anomaly detection window (`ANOMALY_WINDOW`) together as covariates, suited for multi-metric joint anomaly scenarios. For example, the group `[Current, Voltage]` jointly detects electrical anomalies, while the group `[Temperature]` independently detects overheating. The delete button is disabled when only one group remains.

### 7.3.2.3 Examples

**Chiller performance degradation.** An anomaly detection analysis runs every 5 minutes on a chiller's coefficient of performance. No threshold is configured — the algorithm learns the normal seasonal pattern. When performance begins drifting outside that pattern, an event fires weeks before the chiller would fail a manual efficiency check.

**Pump flow anomaly.** A water pump's flow rate looks normal to the eye, but an anomaly detection analysis flags a subtle periodic fluctuation that indicates the beginning of impeller cavitation. Maintenance schedules an inspection during the next planned outage.

---

## 7.3.3 Periodic Window

Fires on the system wall clock at a fixed time interval, independent of when data arrives.

### 7.3.3.1 When to Use

- You need periodic reports or summaries that land at predictable times — hourly, daily, per shift
- Downstream systems (ERP, MES, dashboards) expect data on a fixed period
- You want to aggregate an entire shift, day, or week into a single KPI record
- The calculation makes sense only over a complete time period, not a rolling window

### 7.3.3.2 Parameters

| Parameter | Description |
|---|---|
| **Period** | The time interval (e.g., every 1 hour, every 1 day) |
| **Offset** | A delay after the period boundary before firing. For example, a 1-day period with a 6-hour offset fires at 06:00 each day — useful for generating daily reports after late-arriving data has had time to settle. |

### 7.3.3.3 Examples

**Daily production summary.** An analysis fires every day at 06:00 (period: 1 day, offset: 6 hours), aggregating total output, average yield, and downtime for the previous day. Managers can review the summary in their dashboard each morning without manual calculation.

**Hourly OEE snapshot.** An OEE analysis fires at the top of each hour, computing availability, performance, and quality for the preceding hour. The results feed a trend chart that shows how OEE evolves across the shift.

**Shift handover report.** A 12-hour period with an appropriate offset aligns exactly with shift boundaries. Each outgoing shift automatically generates a complete record — total units, faults, and average process temperature — without manual calculation.

---

## 7.3.4 Data Input

Fires whenever new data is written to a specific attribute — or any attribute — on the element.

### 7.3.4.1 When to Use

- You want the RT analysis to react to every new measurement with the minimum possible delay
- The value of the result depends on the very latest reading, not a time-aggregated window
- You are computing derived attributes (unit conversions, calculated tags) that should always reflect current data
- You want to evaluate a condition on every single incoming point

### 7.3.4.2 Parameters

| Parameter | Description |
|---|---|
| **Target** | The attribute whose new data writes trigger the analysis. Leave empty to trigger on any new data from any attribute. |

### 7.3.4.3 Examples

**Real-time unit conversion.** A pressure sensor reports in PSI. A Data Input analysis converts each reading to bar and writes it back as a derived attribute. Every downstream dashboard and RT analysis sees the converted value with no lag.

**Instant limit check.** A temperature attribute triggers an RT analysis on every new reading. If the value exceeds the operating limit, an event fires immediately — not at the next scheduled interval.

---

## 7.3.5 State Window

Fires when the value of one or more states changes, computing over the previous state segment. A state can be an integer, boolean, or string attribute, or an attribute expression.

### 7.3.5.1 When to Use

- Equipment operates in distinct modes — running, idle, faulted, warming up — and you want to analyze each mode separately
- You need to know how long a machine spent in each state to calculate utilization or OEE
- You want to capture a summary of what happened during each operating mode, not just the transitions
- State-based grouping aligns more naturally with your process than time-based grouping
- The window boundary should be determined jointly by multiple states (multiple columns), e.g. "running status" combined with "operating mode"
- Each batch in your process carries a unique batch number attribute, and you want automatic per-batch summaries without manually marking start and end times

### 7.3.5.2 Parameters

| Parameter | Description |
| --- | --- |
| **State** (required) | The set of values used to decide whether the window continues. Supports integer/boolean/string attributes or attribute expressions (e.g. `${attributes['temp']} > 80`, `CASE WHEN ... END`). Multiple states can be added (multi-column state window): the window continues while all states stay unchanged and closes when any state changes. Multiple states are computed in a single analysis (single stream) — they are no longer split into separate sub-analyses. |
| **True For (TRUE_FOR)** | State Window no longer provides a window filter (TRUE_FOR) setting; for analyses configured in earlier releases, the value still takes effect but is no longer shown in the UI. |
| **Extend (EXTEND)** (optional) | Window-boundary extension strategy: 0 = default (window start/end are the timestamps of the first/last rows of the state), 1 = extend backward, 2 = extend forward. Extend must be set whenever zeroth state is configured. |
| **Zeroth State (ZEROTH_STATE)** (optional) | Designates a "zeroth state"; windows whose state value equals the zeroth state are filtered out and not computed or output. One constant value per state; use `NO_ZEROTH` for a state that does not participate in the zeroth-state check. |

> Max Delay (MAX_DELAY) is common to all trigger types — see "7.3.11 Common Trigger Options" below.

### 7.3.5.3 Examples

**Equipment utilization tracking.** A production machine has a status attribute: 0 = idle, 1 = running, 2 = faulted. A State Window analysis captures the duration and average output for every running period. The maintenance team can see exactly how much productive time was lost to each fault.

**OEE availability calculation.** Each time a machine transitions out of its "running" state, the analysis records the run duration. Summing these durations across a shift gives the availability component of OEE without any manual data extraction.

**Mode-specific energy analysis.** A compressor runs in three modes: standby, load, and full load. State Window captures average power consumption for each mode separately, making it easy to compare actual consumption against nameplate specifications per operating mode.

**Batch process summarization.** A reactor carries a batch number attribute that increments with each new batch. Every time the batch number changes — a state transition — the analysis fires, computing average temperature, total reaction time, and yield for the completed batch. Each batch gets its own summary automatically, regardless of how long it ran, with no operator intervention required.

---

## 7.3.6 Event Window

Fires based on a user-defined start condition and stop condition, expressed as expressions evaluated against element attributes. A single event window can produce either a single event or — within its lifetime — multiple **child events** distinguished by which hit condition matched. The latter is used to model "one situation, multiple severities" as a layered event stream. For the concept, production rules, timeline, naming, and notification/acknowledgment behavior of parent and child events, see [6.2 Child Events](../06-events/02-child-events.md).

### 7.3.6.1 When to Use

- You need to detect and characterize a sustained condition — not a momentary spike, but something that develops and resolves over time
- You want to capture everything that happened during an abnormal episode: duration, peak values, averages
- The boundary of the analysis window is defined by process behavior, not the clock
- You need to filter out noise by requiring a condition to persist for a minimum duration before it counts
- Within the same window you need to distinguish severity or acknowledgment requirements by hit condition — for example, generating different child events for "moderate" and "severe" voltage exceedances

### 7.3.6.2 Parameters

An event window consists of two parts: a **Start Trigger** and a **Stop Trigger**.

#### Start Trigger

The Start Trigger defaults to a single row (single-event mode). A **+ Add Sub-expression** button beneath it appends another trigger row; once there are two or more rows, each row becomes a **sub-trigger**, and each match produces an independent **child event** (see [6.2 Child Events](../06-events/02-child-events.md)). The stream computation evaluates rows top to bottom and **stops on the first match** — subsequent rows are not evaluated.

Each row contains the following fields:

| Field | Description |
| --- | --- |
| **Trigger Name** | The row's identifier name. In the multi-row case, it is used as the suffix when generating child event names; see [6.2.5 Naming of Child Events](../06-events/02-child-events.md#625-naming-of-child-events). |
| **Expression** (required) | The condition expression. A positive result counts as a match. |
| **Trigger Reason** (optional) | The trigger reason shown for an event (or child event) produced when this row matches, displayed in the **Trigger Reason** field of the event detail; when left blank, the rendered expression is shown instead. Maximum 512 characters. |
| **Sub-expression** | Checking this converts the row into a group: the original expression automatically becomes the first child condition, and the group can keep adding and nesting child conditions without depth limit; the group itself holds no expression or fields — only leaf conditions are evaluated. Version requirements are described below under "Nested Sub-expressions". |
| **Duration** | The "True For" value — the minimum duration the expression must remain true to count as a match. Used to filter out momentary noise. |
| **Severity Level** | The severity of the event (or child event) produced by a match on this row. |
| **Allow Ack** | Whether the event (or child event) produced by a match on this row requires operator acknowledgment. |

Row order is priority order — **higher-priority (more severe) rules must be placed earlier**. See [6.2.2 Trigger Order Is the Priority](../06-events/02-child-events.md#622-trigger-order-is-the-priority). Added sub-expressions can be removed with the delete icon at the end of each row; the first row cannot be deleted.

**Nested sub-expressions.** Checking **Has Children** on a row converts it into a group: the original expression automatically becomes the first child condition, the **Add Sub-expression** button inside the group appends more child conditions, and a child condition can be converted into a group again — nesting depth is unlimited. When you create a 6th or deeper level, the system prompts you to watch readability and performance. A group row no longer shows the expression, duration, severity, or allow-ack fields — only leaf rows can carry these fields. Ungrouping asks for confirmation; confirming discards the group and all its child conditions and restores the row as an ordinary leaf.

Nested sub-expressions require specific TDengine TSDB versions: a basic one-level child event (a root group containing only leaf conditions) requires TSDB `3.4.2.7` or later; nesting groups inside groups (multi-level nesting) requires TSDB `3.4.3.0` or later. When the version is insufficient, the UI hides the corresponding entry points automatically, and the backend blocks saving with the minimum version requirement.

#### Stop Trigger

The Stop Trigger is a single condition editor that defines when the event window closes.

| Field | Description |
| --- | --- |
| **Expression** (required) | The condition expression. When it evaluates to a positive value, the event window closes and the event is emitted. |
| **Close confirmation (END)** (optional) | The stop condition must hold for the configured duration or count before the event window actually closes, preventing transient recovery from closing the window too early; confirmation rows are not included in the window. Four modes: Duration, Count, Duration AND Count, Duration OR Count; clearable. Requires TDengine TSDB `3.4.3.0` or later. |

#### True For (Window Filter and Open/Close Confirmation)

The event window provides True For settings at three independent layers:

- **Window filter (True For)** — in the trigger settings, on the same row as **Pre-filter**: applies True For filtering to the entire event window — the window is emitted only when its duration or row count meets the configured value. Four modes (Duration, Count, Duration AND Count, Duration OR Count), clearable; leaving it empty disables filtering.
- **Open confirmation (START)** — the **True For** block at the bottom of the Start Trigger table, providing overall open confirmation: the start condition must hold continuously for the configured duration or count before the window opens; an interruption restarts the accumulation, and duration accumulates by data timestamps rather than wall-clock waiting. Enabled by default ("Duration 10s") and clearable to disable confirmation. Shown only when the effective start condition is a single, non-nested condition. Requires TDengine TSDB `3.4.3.0` or later.
- **Close confirmation (END)** — see the **Close confirmation (END)** field of the Stop Trigger above.

The row-level **Duration** (True For) applies only to that row's own condition and is independent of the settings above.

#### Evaluation and Validation

- All expressions can be tested with the **Evaluate** button against current data before saving.
- Start Trigger names must be unique within the same analysis.

### 7.3.6.3 Examples

**Temperature exceedance characterization (single event).** Start Trigger is `temperature > 85`; Stop Trigger is `temperature < 80`. Every time the process runs hot, the analysis captures the duration of the exceedance, the peak temperature, and the average temperature — turning a raw alarm into a structured event with full context.

**Voltage exceedance with severity tiers (child events).** Click **+ Add Sub-expression** beneath the start trigger to add a second row, and configure two rows in highest-priority-first order: `severe` / `voltage > 240` / Critical, and `moderate` / `voltage > 230` / Major. The Stop Trigger is `voltage < 215`. During the window, every time the voltage crosses a higher threshold, a child event of the corresponding severity is produced; when two or more child events accumulate, a parent event is automatically created to summarize the whole exceedance episode. For the complete timeline, see the [6.2.9 example](../06-events/02-child-events.md#629-example-two-tier-severity-for-voltage-exceedance).

**Compressor surge detection (single event).** Start Trigger is `discharge_pressure > surge_limit AND flow < min_flow`; "Duration" is set to 5 seconds to filter out transient noise. When a genuine surge condition is confirmed the window opens, and the Stop Trigger closes it when pressure returns to normal. Each surge event is recorded with its duration and pressure profile.

**Temperature exceedance debouncing (open/close confirmation).** Start Trigger is `temperature > 80`, with the **True For** open confirmation set to "Duration 1m" — the window opens only after the temperature stays above 80 °C for a full minute, so momentary spikes no longer open windows. Stop Trigger is `temperature < 80`, with **Close confirmation (END)** set to "Count 2" — the window closes only after two consecutive readings fall below 80, so single-point jitter cannot close it early. Combined with trigger timing "Open and close", an alert is pushed the moment the window opens, and complete statistics are delivered when it closes.

---

## 7.3.7 Session Window

Fires when there has been no new data on the element for a specified inactivity period. The RT analysis runs once the silence gap is detected, covering the data from the preceding active period.

### 7.3.7.1 When to Use

- Equipment transmits data in natural bursts — a vehicle reporting only while running, a batch machine active only during a job
- You want to treat each burst of activity as a complete, self-contained unit of analysis
- There is no fixed schedule to anchor the analysis; the data itself defines when a session begins and ends
- You need per-trip, per-batch, or per-cycle summaries without manually marking start and end times

### 7.3.7.2 Parameters

| Parameter | Description |
|---|---|
| **No Activity Interval** | When the gap between two adjacent data points exceeds this value, the previous session is considered ended and a calculation is triggered for it. Example: set to 10m — if data stops for more than 10 minutes, everything before the gap is closed and calculated as one session. |

### 7.3.7.3 Examples

**Fleet trip analysis.** A delivery vehicle transmits GPS, speed, and fuel data only while the ignition is on. With a 10-minute no-activity interval, each trip becomes a session. When the driver parks and the data stream stops, the RT analysis fires — computing total distance, average speed, fuel consumed, and idle time for that trip.

**Batch cycle summary.** A reactor sends process data during each batch run and goes silent between runs. Session Window fires at the end of each batch, computing average temperature, total reaction time, and yield — without any operator needing to mark the batch boundaries manually.

**CNC job reporting.** A machining center transmits spindle load and feed rate data only during active jobs. Each job becomes a session, and the RT analysis at the end of each session records actual cutting time, peak load, and any anomalous vibration events detected during the job.

---

## 7.3.8 Count Window

Fires when a specified number of new records have been written to the element's attributes.

### 7.3.8.1 When to Use

- Your process is defined by cycles or samples rather than elapsed time — every 100 parts inspected, every 50 sensor readings
- Data arrives at irregular intervals but you want consistent batch sizes for analysis
- You are working with instruments that report on demand or event-driven rather than on a fixed schedule
- Sample-based quality analysis requires a fixed number of measurements per calculation

### 7.3.8.2 Parameters

| Parameter | Description |
|---|---|
| **Target** | Only writes to the selected attributes count as a valid record; leave empty to count writes on any attribute. Useful when only the pace of a few key metrics matters. Example: select Temperature only — the counter advances only when temperature gets new data; other attributes do not affect it. |
| **Count** | The number of new records that must accumulate before the trigger fires, regardless of time. Example: set to 100 — a calculation runs every 100 rows written. |
| **Sliding** (optional) | How many rows the window advances after each trigger; it decides whether consecutive windows overlap. Set to 0 for no overlap, so each row belongs to only one calculation. Example: count 100 with Sliding 20 recalculates the latest 100 rows every 20 new rows. |

### 7.3.8.3 Examples

**Statistical process control.** A quality sensor on a production line takes a measurement every time a part passes. A Count Window analysis fires every 25 readings, computing the mean and standard deviation for that sample group. Control chart limits are evaluated against each group result, independent of how long the 25 parts took to produce.

**Lab instrument batch.** A gas chromatograph reports one result per sample run. A Count Window fires every 10 results, computing the average concentration and flagging any outlier readings in the batch — matching the natural unit of work for the lab team.

---

## 7.3.9 Sliding Trigger

Periodically triggers a calculation by a fixed sliding step, but without a bounded window interval (no INTERVAL). Each sliding period fires once over the current latest data, suitable for continuous sliding scenarios that need no fixed window length.

### 7.3.9.1 When to Use

- You need to compute continuously at a fixed cadence, but each calculation does not need to be bounded to a fixed-length window
- The calculation depends only on the latest data or a custom range, rather than a fixed look-back window
- Compared with the Sliding Window, the emphasis is on "trigger by period" rather than "aggregate by window"

### 7.3.9.2 Parameters

| Parameter | Description |
| --- | --- |
| **Sliding Step** | The time interval between two triggers (e.g. every 1 minute). At each step a calculation fires over the current data, without a bounded window interval. |

### 7.3.9.3 Examples

**Periodic latest-value calculation.** With a sliding step of 1 minute, the analysis fires once per minute over the latest data and writes the result to a derived attribute, keeping downstream dashboards continuously refreshed without binding to a fixed-length look-back window.

---

## 7.3.10 Statistical Process Control

Monitors a target attribute in real time against Statistical Process Control (SPC) control-chart rules. Based on the attribute's configured center line and control limits, the system automatically detects out-of-control (non-random) patterns without manual thresholds. Each selected anomaly rule runs as one independent stream.

### 7.3.10.1 When to Use

- Manufacturing and quality-control scenarios that monitor critical dimensions or process parameters against standard control-chart rules (Nelson / Western Electric rules)
- You need to detect trends, shifts, and stratification before data exceeds the specification limits
- Statistical baselines such as mean and standard deviation are already configured on the attribute, and you want automatic anomaly detection based on them
- You need to enable multiple anomaly rules for the same metric and raise alarms for each independently

### 7.3.10.2 Prerequisites

SPC can only select attributes whose data reference type is **TDengine Metric** and that have **all four limits — CL, Sigma, USL, LSL — configured**:

| Limit | Meaning |
| --- | --- |
| **CL** | Center line (mean) |
| **Sigma** | Standard deviation |
| **USL** | Upper specification limit |
| **LSL** | Lower specification limit |

> The upper control limit (UCL) and lower control limit (LCL) are derived automatically by the system as `CL ± 3σ` and need not be configured manually. Limits are set in the attribute's Limits configuration; see [3.2.3.2 Limits Configuration](../03-data-modeling/02-attributes.md).

### 7.3.10.3 Parameters

| Parameter | Description |
| --- | --- |
| **Target Attribute** (required) | The metric attribute to monitor. Only TDengine Metric attributes that have all of CL, Sigma, USL, and LSL configured are listed. |
| **Anomaly Rules** (required) | The control-chart rules to apply; multiple can be selected. For each selected rule the system creates one independent stream; when a rule is hit an event / notification is produced. |

The eight selectable anomaly rules:

| Rule | Condition |
| --- | --- |
| **Rule 1** | 1 point beyond UCL/LCL |
| **Rule 2** | 9 points in a row on one side |
| **Rule 3** | 6 points in a row trending up or down |
| **Rule 4** | 14 points in a row alternating |
| **Rule 5** | 2 of 3 points beyond 2σ (same side) |
| **Rule 6** | 4 of 5 points beyond 1σ (same side) |
| **Rule 7** | 15 points in a row within ±1σ |
| **Rule 8** | 8 points in a row beyond ±1σ (both sides) |

> When an SPC analysis is deleted, the system also cleans up the output table of each rule.

### 7.3.10.4 Examples

**Critical-dimension SPC monitoring.** Enable the SPC trigger on a machined critical-dimension attribute (with CL, Sigma, USL, LSL configured) and select rules 1, 2, and 5. When a single point goes out of limits, 9 points fall on one side, or 2 of 3 points land beyond 2σ, the corresponding event is generated — helping detect process drift before the dimension exceeds specification.

**Fill-weight process control.** Enable rules 2, 3, and 6 on a filling-line net-weight attribute to monitor mean drift and trends. When multiple points fall on one side or trend continuously up / down, an early warning is raised to avoid batch out-of-spec.

---

## 7.3.11 Common Trigger Options

The following options are offered uniformly in the trigger settings or the [Basic settings](./04-calculation.md#749-basic-settings) part of the Calculation section. **Max Delay** applies to all trigger types; **Watermark** applies to all trigger types except period windows and forecast; **Force Output** applies to all trigger types except forecast; **Trigger timing** applies only to window-aggregation triggers (Count, State, Event, Session, Sliding); **Ignore no-data triggers** applies only to sliding and period windows; **Recalculate** applies to all trigger types.

### 7.3.11.1 Parameters

| Parameter | Description |
| --- | --- |
| **Max Delay (MAX_DELAY)** (optional) | The maximum delay before a window fires. After a window opens, once this time is reached the window is computed even if it has not yet closed, reducing output latency for long windows. A time value, e.g. `5s`, `1m`. Leave empty to disable. |
| **Force Output (FORCE_OUTPUT)** (optional) | When checked, a trigger that produces no computation result (for example, all data in the window is filtered out by the pre-filter) still emits one output row; all columns except constant columns (including columns treated as constants) are filled with `NULL`, so downstream events and panels can identify empty-window trigger cycles. Shown on the same row as Max Delay in the UI; forecast does not support it and the UI does not show the option for forecast triggers. |
| **Watermark (WATERMARK)** (optional) | Event-time tolerance for out-of-order data, e.g. `5s`. If late data arrives within the watermark after a window closes, the window result is corrected and recomputed. A positive integer duration with a lowercase unit, e.g. `5s`, `1m`; leave empty to disable. Period windows (Period) and forecast do not support watermarks and the UI does not show the option for these trigger types. Note: TDengine evaluates the watermark before max delay; when a window has not truly opened, the computation may not fire even if max delay is configured. |
| **Trigger timing** | Shown only for window-aggregation triggers (Count, State, Event, Session, Sliding); the same setting as **Calculation trigger timing** in the [Calculation](./04-calculation.md#749-basic-settings) section. **On window open** and **On window close** can both be selected, defaulting to **on window close**; checking **Idle** reveals the **Idle timeout** field (1 second to 10 days). Trigger timing only decides when the calculation runs — notification timing is configured separately. **On window open** requires TDengine TSDB `3.4.3.0` or later; when the version is insufficient, the UI hides the option automatically. |
| **Idle timeout** | Takes effect when Idle is selected: if a group receives no new data for this long it triggers an idle calculation, and a recovery calculation fires and closes the idle event when data returns. Range: 1 second to 10 days. Example: `30m` — an idle output after 30 minutes without data. |
| **Ignore no-data triggers (IGNORE_NODATA_TRIGGER)** (optional) | When checked, a trigger is skipped if the trigger table received no new data since the previous trigger, so no empty results are produced. Applies to sliding and period windows only; unchecked by default. For example, with a 1m sliding step computing a 5m average, enable this so no empty result is emitted for every step while the device is offline. |
| **Recalculate** (optional) | Whether late out-of-order data arriving after a window closes recomputes and corrects that window result, working together with the [watermark](#7311-common-trigger-options). Enable for accuracy at the cost of extra computation; disable to save resources when only trends matter. Example: with the watermark set to `5s` and recalculation enabled, a late row arriving within 5 seconds of window close triggers a recomputation of that window. This option lives in the [Basic settings](./04-calculation.md#749-basic-settings) part of the Calculation section. |
