---
title: Event and Batch Analysis
sidebar_label: Event and Batch Analysis
---
# 9.6 Event and Batch Analysis

Event and batch analysis is the primary method for analyzing discrete production processes in industrial process data. IDMP treats a time-bounded production, reaction, or processing run as an event, and organizes events into batches by level through **process recipes**. This lets users compare full-cycle data across batches produced under the same conditions and locate where processes differ, providing a data foundation for process optimization and quality control.

IDMP provides two analysis paths. The **Analysis Workbench** works in units of events and overlays them along a time axis for detailed comparison of one event or a few events. The **Batch Analysis Workbench** works in units of batches, placing process stages side by side for stage-level comparison across batches of the same recipe. Both paths share the same data foundation — elements, attributes, time-series data, and event records. They differ in analysis unit, view, and the questions they answer.

Configuration tasks such as building a recipe or importing events are not repeated here; see [6.9 Batch Analysis Workbench](../06-events/09-batch-analysis.md) and [6.3.3 Importing Events](../06-events/03-browsing-events.md#633-importing-events).

## 9.6.1 Three Analysis Objects: Events, Child Events, and Batches

IDMP has three objects relevant to event and batch analysis: events, child events, and batches.

**Event** — a discrete operational record with an explicit start time, end time, and duration, and optionally custom attributes. It is the default unit of analysis: a reaction, a machining run, or a downtime period can each be an event.

**Child Event** — a record graded by severity within a single event window. The parent event acts as the skeleton of the whole run, while child events record each change of level; both share the same time axis. The current version supports only one level of parent-child relationships. For how they are produced, named, and acknowledged, see [6.2 Child Events](../06-events/02-child-events.md).

**Batch** — an object modeled by a **process recipe**, not an event. It has its own levels — order, batch, unit, operation, phase — defined by the recipe, and events are mapped onto those levels by attribute value. The granularity of batch analysis, the number of columns, and how deep you can expand all depend on the recipe. For recipe structure and configuration, see [6.9.3](../06-events/09-batch-analysis.md#693-configuring-a-process-recipe).

The three are not substitutes for one another but different granularities: an event covers a single run, child events cover graded records inside that run, and a batch covers differences between several batches of the same recipe.

## 9.6.2 Two Analysis Paths

| | Analysis Workbench | Batch Analysis Workbench |
| --- | --- | --- |
| Analysis unit | Events (including child events) | Batches |
| View | Time-axis overlay; all events drawn on one chart | Stage columns, batch lines; one set of parameter charts per column |
| Questions answered | Details and differences of one event or a few events | Stage-level differences across batches of the same recipe |
| Entry point | **Add to Analysis Workbench** in the event row menu | Batch row in recipe grouping mode → **Add to Batch Analysis Workbench** |
| Prerequisite | Any event | A process recipe, with events imported by recipe |
| Time handling | Start-time alignment, duration normalization | Aligned at stage start; expandable level by level down to equipment |

The two paths can be used in sequence. After locating a stage in the Batch Analysis Workbench, you can return to the event list and open the event details for that stage — operation records, cause codes, and acknowledgment status all live in the event. Conversely, if the Analysis Workbench reveals an anomaly, you can add that event as a batch to the Batch Analysis Workbench and compare it with other batches of the same recipe.

## 9.6.3 Principles of Event and Batch Analysis

The core idea of event and batch analysis is to **treat each time-bounded run as an independent analysis unit, then compare, aggregate, and trace full-cycle data across units to discover patterns, locate differences, and find anomalies.**

Unlike continuous-process analysis, this kind of analysis focuses on the complete lifecycle of each unit from start to finish: how process parameters trend throughout the batch, statistical summaries of key metrics, and cross-batch comparison.

It usually serves four objectives:

- **Batch comparison:** overlay the current batch with historical batches, a golden batch, or a standard batch to see parameter consistency and where they diverge
- **Quality traceability:** group and compare by quality outcome to identify process parameters related to the result
- **Anomalous batch identification:** screen historical batches for parameters that fall outside the normal range
- **Trend monitoring:** track key batch metrics over time to detect process drift or equipment aging

## 9.6.4 Where It Applies

Event and batch analysis applies to both discrete manufacturing and process industries:

**Pharmaceutical and biopharmaceutical**

- Compare full-cycle data for fermentation, crystallization, and purification batches to identify the parameters that drive yield and purity
- Archive each batch's full process data as an electronic batch record for GMP audits and deviation investigations

**Chemical and fine chemical**

- Summarize parameters and compare batches for synthesis, polymerization, and distillation to optimize reaction conditions and charge ratios
- Track yield and quality metrics across batches to catch raw-material changes or catalyst deactivation

**Iron, steel, and metallurgy**

- A cast sequence, a heat, and a rolling route form a multi-stage batch, where stages are sequential in part and parallel in part
- Compare temperature, pressure, and speed curves by stage after stage-start alignment

**Semiconductor and electronics**

- Compare chamber parameters for etch, deposition, and diffusion batches to identify the variables that affect yield
- Monitor equipment drift through parameter consistency across batches to support preventive maintenance

**Injection molding and forming**

- Summarize injection temperature, hold pressure, and cooling rate per shot or per batch to establish a process window baseline
- Compare defective batches with conforming batches to locate the stage where parameters deviate

## 9.6.5 Event Sources

IDMP has two kinds of events: **ordinary events** attached to an element, and **batch events** mapped onto recipe levels. Their sources are broadly the same; the difference is whether a recipe and batch attributes are involved.

### Generated Automatically

Events can be created automatically by **real-time analysis**. Create an analysis on the element's analysis tab, choose a trigger type (sliding window, anomaly detection, timed window, state window, event window, session window, and others; see [7.3 Trigger Types](../07-real-time-analysis/03-trigger-types.md)), then enable event generation in the event step and select an event template. When the trigger condition fires, the system generates an event from the template and writes it to the event list. Events produced this way are attached to the element; to produce batch events, batch information must also be obtainable from the time-series data, as described next.

For the generated events to be **batch events**, batch information must be available in the time-series data — every row must carry the current batch number. The usual approach is to add a **batch number** attribute to the equipment, written by an upstream system during production; a change of batch number means the previous batch ended and a new one began. Choose the **state window** trigger and set **State** to the batch number attribute (integer, boolean, or string). Each change of value closes a window, and the system aggregates the data in that window and generates one batch event.

Configuration steps (full details in [7.3.5 State Window](../07-real-time-analysis/03-trigger-types.md#735-state-window)): create an analysis on the element's analysis tab, choose the **state window** trigger, and set the state attribute to the batch number; configure the metrics to aggregate in the calculation step; enable event generation in the event step and select an event template.

If the equipment stops reporting data when a batch ends, the batch boundary can also be defined by that data gap; in that case choose the **session window** trigger, see [7.3.7 Session Window](../07-real-time-analysis/03-trigger-types.md#737-session-window).

When an **event window** trigger has more than one sub-expression configured, it produces parent and child events, see [6.2](../06-events/02-child-events.md).

### CSV Import

CSV import supports both kinds of events, distinguished by two options in the import dialog:

- **Select a process recipe:** the file is imported by recipe, events are mapped onto recipe levels by attribute value, and become batch events.
- **Select an event template:** the file is imported with a single template, events are attached to the element, and become ordinary events.

The two options are mutually exclusive; selecting one clears and disables the other. If neither is selected and the template column in the CSV is empty, that row uses the built-in `Imported-Event-Template`.

For the full import reference (template columns, time formats, validation rules), see [6.3.3 Importing Events](../06-events/03-browsing-events.md#633-importing-events); for the recipe-based flow, see [6.9.4](../06-events/09-batch-analysis.md#694-importing-events-based-on-a-process-recipe).

:::note
The import interface interprets time strings without a time zone according to the server's time zone. When importing across time zones, write ISO-8601 timestamps with an offset; otherwise times shift when the deployment environment changes.
:::

### Temporary Events

Temporary events are ordinary events. No template or trigger rule is needed: on the element's event list page, click **+**, combine a time range with attribute conditions in the **Generate Test Event Data** dialog, and create an event on the spot.

![Creating a temporary event](./images/event-batch-03.png)

Temporary events take part in analysis like regular events and can be overlaid with existing events on the same chart. They suit three situations:

- **Exploratory analysis:** before a batch system exists, circle the time ranges you care about and compare them
- **Supplementary comparison:** when a run looks anomalous, pin down that period and place it next to nearby normal batches
- **Hypothesis testing:** after changing process parameters, compare the period after the change with batches before it

### Written Through the API

External systems (MES, batch analysis systems, historians) can write events through the import API. The format matches CSV import, and imported events behave exactly like manually imported ones. The API supports both push and scheduled pull; see [6.3.3.5](../06-events/03-browsing-events.md#6335-importing-through-the-api).

## 9.6.6 Adding Events to the Analysis Workbench

Events must be added to a workbench before they can be compared. The event list offers two add actions, one for the Analysis Workbench and one for the Batch Analysis Workbench; this section covers the event path, and the batch path (**Add to Batch Analysis Workbench**) is covered in 9.6.9.

### Adding from the Event List

Click **Events** in the top navigation, or switch to the **Events** tab on an element detail page. For the event list's search and filter entry points, see [6.3.1](../06-events/03-browsing-events.md#631-the-global-events-view). For groups, see [6.3.4 Groups and Saved Filters](../06-events/03-browsing-events.md#634-groups-and-saved-filters). Only the analysis-related parts are repeated here.

Click the search icon in the toolbar to open the search dialog. You can filter events by name, description, template, severity, acknowledgment status, cause code, creation and update time ranges, maximum number of results, sort order, and element root path.

![Event search](./images/event-batch-01.png)

Once you find the target events, there are three ways to add them to the Analysis Workbench:

- Open the **more actions** menu (⋮) at the end of an event row and choose **Add to Analysis Workbench**
- Select several events and add them in one batch operation
- Open an event's detail page and jump to the workbench from there

### Saved Filters and Groups

To reuse a common set of conditions, click **Save As** in the search result toolbar to store them as a named filter. Saved filters appear under **Event Filters** in the left sidebar; click one to run the same query again.

To keep a set of events together over time, you can add them to groups: choose **Add to Group** in the event row's ⋮ menu to add an event to one or more static groups; you can also create a dynamic group with Event as the object type to collect events automatically by search conditions. Deleting a group does not delete the events themselves.

The difference: a filter stores query conditions and runs again each time you click it, while a static group stores object links and a dynamic group stores a query rule that is re-executed when the group is opened or refreshed. For details, see [6.3.4 Groups and Saved Filters](../06-events/03-browsing-events.md#634-groups-and-saved-filters) and [11.5 Groups and Quick Access](../11-collaboration/05-group-and-quick-access.md).

### The Two Add Actions

The event row menu has two add actions with different effects:

| Menu item | When it appears | What opens | Best for |
| --- | --- | --- | --- |
| **Add to Analysis Workbench** | Any event row | Analysis Workbench, events overlaid on a time axis | Detail comparison of one or a few events |
| **Add to Batch Analysis Workbench** | Only on **batch rows** in recipe grouping mode | Batch Analysis Workbench, stage columns and batch lines | Stage comparison across batches of the same recipe |

If **Add to Batch Analysis Workbench** is missing, the list is not in recipe grouping mode: select a recipe from the **Process Recipe** drop-down in the toolbar first.

### Ad-hoc Window Analysis

The Analysis Workbench includes window analysis. Click the **Window Analysis** icon in the operation bar, choose a window type, and configure the parameters; the system scans the current time range and highlights matching periods on the chart. For principles and usage, see [9.5 Window Analysis](./05-window-analysis.md).

## 9.6.7 Analyzing Events in the Analysis Workbench

After events are added to the workbench, the following capabilities can be combined to look at differences from several angles.

### Event and Attribute List

Click the **event and attribute list** icon in the operation bar to open a summary dialog with the event list, attribute list, and key statistics for the current analysis scope (event count, duration statistics, attribute mean and extremes). Use it to confirm data coverage and scale before starting the analysis.

![Event and attribute list](./images/event-batch-02.png)

### Trend Overlay Comparison

Overlay event time ranges on process parameter curves to see how each parameter changes during that period. With several events selected, their curves are drawn on the same chart, so differences and offsets appear in one coordinate system.

![Overlaying multiple batch curves](./images/event-batch-04.png)

### Event Line Mode

When many events overlap, the default background shading makes charts hard to read. Click **Enable Event Line Mode** in the operation bar; events are drawn as colored lines above the trend chart, and hovering shows key details. This keeps charts legible at high event density.

![Event line mode](./images/event-batch-line.png)

### Start-Time Alignment

Align the start of several events to the same instant (t = 0) to remove differences in when they actually happened and compare the process itself. This suits relative periods such as "the first two hours after start" or "mid-reaction".

![Start-time alignment](./images/event-batch-05.png)

### Duration Normalization

Stretch or compress events of different lengths onto a common 0%–100% progress axis. This suits cases with large duration differences (a 6-hour batch versus an 8-hour batch), where the relative behavior of each stage matters more than absolute time.

![Duration normalization](./images/event-batch-06.png)

### Envelope Analysis

Compute upper and lower bounds (max/min, mean ± standard deviation, and so on) from the historical data of several events to form a channel. Overlay a new event's curve on it and the periods outside the channel are marked.

![Envelope analysis](./images/event-batch-07.png)

The orange band is the range built from the reference batches, and the colored curve is the actual trend of the event being evaluated. The envelope provides a quantitative baseline for quality judgment.

:::note
Start-time alignment and duration normalization answer "how do we compare them together", while the envelope answers "what do we compare against". They can be combined: normalize first, then overlay the envelope.
:::

## 9.6.8 How Child Events Take Part in Analysis

Parent and child events share one time axis: the parent spans the whole run, and child events fill it end to end. This structure determines how they are used in analysis.

**Parent for the whole, children for the levels.** A parent event has a single curve and works as the representative of "this run" when compared with historical batches. Child events are split by severity and suit questions such as "how long did the high-severity state last, and when did it escalate".

**Adding both duplicates the curves.** When a parent and its children are added to the workbench together, the same period is drawn several times — once for the parent and once for each child. To compare severity, add only child events of the same level; to compare the run as a whole, add only the parent.

**Counts accumulate per row.** Parent and child events are separate rows in the event list and all take part in search, filtering, and export, so a run with 3 child events counts as 4 rows. Batch acknowledgment also works row by row, with no cascade between parent and children; see [6.2.4](../06-events/02-child-events.md#624-notifications-and-acknowledgment).

**Acknowledgment status is recorded separately.** Child events are acknowledged one by one and the parent is acknowledged on its own. Unacknowledged events can still be added to the workbench for comparison; when citing "acknowledged" as a conclusion, state whether it refers to the parent or to a specific child event.

## 9.6.9 Analyzing Batches in the Batch Analysis Workbench

A time-axis overlay shows that curve shapes differ, but not which stage the difference falls in — because stages have different lengths in each batch, the same instant often maps to different operations.

The Batch Analysis Workbench organizes the data differently: **stages as columns, batches as lines**. Columns come from the process recipe levels; each column is a stage, holds the parameter charts for that stage, and overlays the curves of each batch.

![Batch Analysis Workbench](./images/event-batch-08.png)

### Layout

The workbench window has two main parts:

- **Stage columns:** columns arranged left to right by recipe level. Each column header labels the level and value it represents (in the figure, `Process_Section` and `Equipment_Unit`). Column width defaults to the duration of that stage and can be adjusted by dragging the column border. Each column holds the parameter charts for the stage, with one curve color per batch in the legend.
- **Data List:** a drawer at the bottom of the window, collapsed by default; click the bottom bar to expand it.

### Top-Right Buttons

The top-right corner of the workbench has four buttons, from left to right:

| Button | Icon | Behavior |
| --- | --- | --- |
| AI Function | Light bulb | Starts an agent analysis task. Click to choose an AI Function from the drop-down list. The button is disabled while data is still loading or conditions are not met, and a tooltip explains why |
| Normalization | Normalization | Turns normalization on or off. When on, each batch's curve is scaled by its own duration to a common horizontal scale, which makes batches of different lengths comparable; the button is highlighted while active |
| Save as template | Template | Saves the current column structure, attribute charts, and batch visibility as a template. Batches added later under the same recipe apply this configuration automatically |
| Save as panel | Save As | Saves the current workbench as a panel that can be restored later. The panel stores the stage expansion, attribute charts, and batch visibility |

### Data List

The Data List has five tabs:

| Tab | Contents |
| --- | --- |
| **Batches** | Color swatch, batch number, time window, duration, and event count; each row can be removed with **Remove Batch**, which deletes that batch's curves from all comparison charts |
| **Events** | All events involved in the workbench: name, batch, stage, event template, start and end time; click a row to open the event details |
| **Attributes** | Attributes used in the workbench: attribute name, element path, current value, last update time, and data reference settings; check or uncheck to show or hide, and delete as needed |
| **Process Recipe** | The level list of the current recipe: level number, bound attribute, and bound event template |
| **Display Configuration** | Display parameters for the curves, such as the extension ratio before and after batch start and end; changes take effect immediately and are stored locally |

### Stage Column Operations

- **Expand and merge:** the **+** at the right of a column header expands the column to the next recipe level (for example, from process stage to equipment) and can be repeated further down; **−** merges the expanded columns back to the parent level.
- **Column width:** defaults to the duration of the stage; drag the column border to adjust.
- **Add More Attribute:** every column has an **Add More Attribute** button at the bottom. Click it to open the attribute picker and add any attribute to that stage's comparison charts.

### Granularity Follows the Recipe

The workbench can expand as many levels as the recipe defines. Columns default to the level below batch (process stage, for example); when you reach the last level defined by the recipe, **+** no longer appears. For recipe level configuration, see [6.9.3.2](../06-events/09-batch-analysis.md#6932-configuring-recipe-levels).

### Alignment

The Batch Analysis Workbench aligns at **stage start**, not at batch start. With stage-start alignment, each batch's curve within a stage begins at the same instant. Aligning at batch start would include waiting time between stages, so the same instant may correspond to different operations.

### Limitations

- One workbench analyzes batches of a single process recipe; switching recipes requires opening a new workbench
- Adding the same batch again does not refresh its curves; remove it on the **Batches** tab and add it again
- Batch comparison charts do not support expression attributes; only regular element attributes can be selected
- Batches with the same name under different work orders cannot be added together

For the full list of limitations, see [6.9.6](../06-events/09-batch-analysis.md#696-using-the-batch-analysis-workbench); for saving and restoring panels, see [6.9.7](../06-events/09-batch-analysis.md#697-saving-and-restoring-a-batch-analysis-panel).

## 9.6.10 Examples

### Example 1: Batch Comparison in an Injection Molding Shop (Event Path)

**Background**

An automotive parts plant runs eight injection molding machines, each producing about 1,000 parts per batch with a 6–8 hour cycle. Injection temperature, hold pressure, and cooling are the key parameters for dimensional accuracy and surface quality.

**Procedure**

1. **Generate batches automatically:** the machine element already has an integer `batch number` attribute that MES writes at the start of each batch. On the element's real-time analysis tab, create "Injection Batch Summary", choose the **state window** trigger, and set the state attribute to `batch number`; configure average injection temperature, average hold pressure, average cooling time, and total batch duration in the calculation step; enable event generation in the event step and select the "Injection Batch" template. After saving, the system generates records for all batches of the past three months.
2. **Compare groups:** in the event view, filter the last 40 batch events, group them by quality outcome, and use trend overlay plus start-time alignment to draw the injection temperature curves of both groups together.
3. **Verify with an envelope:** build an envelope from historical conforming batches, overlay the batch under evaluation, and inspect the periods outside the envelope.

### Example 2: Stage Comparison on a Bearing Steel Line (Batch Path)

**Background**

A steel plant imports events for 10 batches of a bearing steel line by recipe; the recipe has three levels: batch, process stage, and equipment. Batch durations range from 5 hours to 7 hours 45 minutes.

**Procedure**

1. **Group by recipe:** in the event list toolbar, select the bearing steel recipe from the **Process Recipe** drop-down; the list switches to recipe grouping mode and expands by order down to batch rows.
2. **Add batches:** choose **Add to Batch Analysis Workbench** on the batch rows; both batches appear in the same workbench.
3. **Inspect stages:** columns default to the three process stages — steelmaking, continuous casting, and rolling — and each column shows that stage's parameter comparison charts.
4. **Expand to equipment:** click **+** on the rolling column header to expand to the equipment level; heating furnace and roughing columns appear, showing the curve differences for each piece of equipment.
5. **Inspect events and limitations:** expand the **Data List** at the bottom and click a row on the **Events** tab to open the event details and check operation records and cause codes.

(Sample data is used only to illustrate the procedure; actual values depend on the site.)

:::note
Event templates are created and managed under **Library → Event Templates**. For full real-time analysis configuration, see [7.2 Creating an Analysis](../07-real-time-analysis/02-creating-analysis.md). For browsing, importing, and grouping events, see [6. Events](../06-events/index.md). For complete Batch Analysis Workbench operations, see [6.9](../06-events/09-batch-analysis.md).
:::
