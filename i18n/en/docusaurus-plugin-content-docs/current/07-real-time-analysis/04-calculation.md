---
title: Calculation
sidebar_label: Calculation
---

# 7.4 Calculation

The Calculation section (section 4 of the analysis form) defines what the RT analysis computes and where it stores the results. It contains five parts: **Basic settings**, **Apply Calculation On**, **Rollup On Window**, **Output Timestamp** and **Output Attributes**. Two configuration modes are available: the default **Visual configuration** fills in an expression for each output attribute, while **Advanced SQL** lets you write the stream computation's SELECT statement directly.

## 7.4.1 Apply Calculation On

**Apply Calculation On** determines the data scope for the calculation — whether the calculation runs on the current element's own attributes or aggregates data across its child elements.

| Option | Description |
|---|---|
| **Element Self** | The calculation runs on the element's own attributes. Suitable for calculations on individual devices or measurement points. |
| **Child Elements Aggregation** | The calculation aggregates data across the element's child elements that share a common template. Suitable for cross-element summary metrics such as "compute the average power output across all turbines under this wind farm". |

When **Child Elements Aggregation** is selected, two additional fields appear:

| Field | Description |
|---|---|
| **Child Element Template** | The template that the child elements must match. Only children with this template participate in the aggregation. Automatically pre-populated if all children share the same template. |
| **Subtable Filter** | An optional filter expression to narrow which child elements are included in the aggregation. For example, filter to only children in a specific operating state. |

:::note
**Child Elements Aggregation** is only available when the element contains child elements. On leaf elements, this option is disabled and only **Element Self** is available.
:::

## 7.4.2 Rollup On Window

**Rollup On Window** reuses the trigger window concept: when checked, data is aggregated within a calculation range (start/end time); when unchecked, no calculation range filter is generated and rows are processed one by one.

When enabled, the **Interval** field (shown for period windows only) specifies the length of the aggregation window (number + time unit). For example, an interval of 1 hour means each trigger firing computes the aggregate over the past 1 hour of data. For sliding windows, the window duration and offset are configured in the trigger area and do not appear here.

When enabled, the start and end anchors of the **calculation range** can also be configured:

| Field | Description |
|---|---|
| **Start Time** | Where the calculation range starts fetching data, anchored to Window Start Time or Window End Time, fine-tunable with an offset. Example: Window Start Time with offset `-5m` extends the range 5 minutes before the window start so context data is included. |
| **End Time** | Where the calculation range stops fetching data; anchor options as above. Example: Window End Time with offset `1m` extends the range 1 minute past the window end to include data arriving right after close. |

In row-sliding form (sliding window / anomaly detection without a configured window duration) there is no trigger window; Start Time and End Time then correspond to the previous trigger time and the current trigger time.

## 7.4.3 Output Timestamp

The **Output Timestamp** dropdown specifies which timestamp is written to the output attribute for each result row:

| Option | Description |
|---|---|
| **Window Start** | The timestamp of the beginning of the window |
| **Window End** | The timestamp of the end of the window (default) |
| **Timestamp** | The raw timestamp (`_c0`), i.e. the data ingestion time. Suited to row-wise streaming output scenarios such as period triggers and anomaly detection, preserving the true ingestion time of each result row |
| **Expression** | The output timestamp is computed by an expression. When selected, an expression input appears on the right; click it to open the Formula Editor. The expression can reference source attributes, `${attributes[...]}` placeholders and [stream pseudo columns](#745-stream-pseudo-columns), and must evaluate to TIMESTAMP — e.g. `_twstart`, `_c0 + 1s` or `cast(_tlocaltime / 1000000 timestamp)`. The offset does not apply in expression mode. Anomaly detection and forecast provide no timestamp configuration |

When **Timestamp** (`_c0`) is selected, the system automatically decides the output form based on the trigger type: data-window aggregations (sliding window with interval, count window, session window, etc.) output the aggregated moment `last(_c0)`; row-wise streaming calculations (period triggers, anomaly detection, sliding without interval, etc.) output the raw `_c0` directly.

The **Offset** field adds a time offset (number + unit, default 0 seconds) to the selected window boundary; it does not apply in expression mode. This can be useful to shift the output timestamp for display alignment.

## 7.4.4 Output Attributes

The **Output Attributes** table maps calculation expressions to element attributes (and optionally event attributes when event generation is enabled).

Each row in the table has the following columns:

| Column | Description |
|---|---|
| **Expression** | A calculation expression. Click the cell to open the Expression Editor (see [Section 3.2.10](../03-data-modeling/02-attributes.md#3210-expression-editor)). |
| **Target Element** | The element where this row's result is saved. Defaults to the current element and can be switched to another element — the result is written to the target element's attribute, useful for persisting aggregation/statistics results onto summary elements. Analysis templates do not support cross-element saving (the column is hidden). |
| **Element Attribute** | The element attribute where the computed result is stored as a new time-series value (following the row's selected target element) |
| **Event Attribute** | *(Visible only when event generation is enabled in section 3)* An event attribute to capture the computed value at the moment the event fires |

Use the **+** button at the bottom of the table to add additional output rows. Each row corresponds to an independent expression, supporting the computation of multiple metrics in a single RT analysis with results written to different attributes (each row may target a different element).

:::note Referencing child attributes and KPI sub-attributes
Expressions throughout the analysis (output attribute expressions, trigger pre-filters, event window conditions, etc.) can reference attribute **child attributes** and the **sub-attributes of KPI attributes**. In the expression editor's attribute tree, expand the parent attribute (or the KPI attribute) and click a sub-attribute node to insert a reference of the form `${attributes['ParentName']|childAttributes['ChildName']}`. A KPI attribute holds no value itself and cannot be referenced directly — you must select one of its sub-attributes.

When a KPI sub-attribute that has finished building is referenced, the computation follows the KPI data in real time; when a building-state or derived monthly/quarterly KPI sub-attribute is referenced, the stream reads the tag snapshot value (not the precise derived aggregate) — for precise derived aggregation values, use a KPI panel or query the sub-attribute directly. When an expression references a KPI sub-attribute, the UI shows a data-access semantics hint next to the expression. When a **formula-type child attribute** is referenced, its formula is inlined into the generated SQL (same behavior as panels) — no materialized column is required. Beyond the element's own attributes, expressions can also reference child element attributes directly — see [7.4.10 Referencing Child Element Attributes](#7410-referencing-child-element-attributes). Expressions also support **variables** and **viewing trends in place**: define intermediate results as variables and reference them across the same edit unit, and click **Trend** in the action bar to switch to the trend page inside the dialog. See [Section 3.2.10.6](../03-data-modeling/02-attributes.md#32106-variables) and [Section 3.2.10.7](../03-data-modeling/02-attributes.md#32107-viewing-trends).
:::

The output attribute expressions, the output timestamp expression, and the output source filter can also reference members of an [enumeration set](../13-libraries/01-enumeration-sets.md) by name, written as `enumSet['SetName']|enum['MemberName']` and resolved to the underlying value on save. See [Section 3.2.10.8](../03-data-modeling/02-attributes.md#32108-referencing-enumeration-set-values) for the available locations and restrictions.

## 7.4.5 Stream Pseudo Columns

Stream pseudo columns are only effective during stream computation. They are not evaluated during expression evaluation and return empty values. Both the output attribute expressions and the output timestamp expression may reference them; at save time they are validated against the trigger type and trigger timing, and referencing an unavailable pseudo column returns a 400 error:

| Pseudo Column | Type | Applicable Triggers | Close-Only | Meaning |
|---|---|---|---|---|
| `_twstart` | TIMESTAMP | Window-aggregation triggers | No | Start time of the trigger window |
| `_twend` | TIMESTAMP | Window-aggregation triggers | Yes | End time of the trigger window |
| `_twduration` | BIGINT | Window-aggregation triggers | Yes | Duration of the trigger window (ms) |
| `_twrownum` | BIGINT | Window-aggregation triggers | Yes | Number of rows within the trigger window |
| `_tprev_ts` | TIMESTAMP | Row-by-row sliding | No | Timestamp of the previous row |
| `_tcurrent_ts` | TIMESTAMP | Row-by-row sliding | No | Timestamp of the current row |
| `_tnext_ts` | TIMESTAMP | Row-by-row sliding | No | Timestamp of the next row |
| `_tprev_localtime` | BIGINT | Period, Forecast | No | Local time of the previous period (ns) |
| `_tnext_localtime` | BIGINT | Period, Forecast | No | Local time of the next period (ns) |
| `_tgrpid` | BIGINT | All | No | Group ID; 0 when unpartitioned |
| `_tlocaltime` | BIGINT | All | No | Current local time (ns; cast recommended) |
| `tbname` | VARCHAR | All | No | Name of the source child table |

"Window-aggregation triggers" covers Count, State, Event, Session, DataInput, SPC and a sliding window trigger configured with a window interval; "row-by-row sliding" covers a sliding window trigger without an interval window and anomaly detection.

**Close-only restriction**: pseudo columns marked "Yes" only output final values at window close. An analysis with an explicit on-window-open-only trigger timing is rejected at save time. In addition, `_tlocaltime` and `_tprev_localtime`/`_tnext_localtime` are nanosecond values; for timestamp output use `cast(_tlocaltime / 1000000 timestamp)` to convert them.

In the Formula Editor for **Output Attributes**, the left tree provides a **Stream Pseudo Columns** category (above **Substitution Parameters**). The list is filtered automatically by trigger type and trigger timing and shows only the pseudo columns available for the current trigger; typing in the expression input also shows matching completion suggestions. System-reserved pseudo columns (e.g. `_event_condition_path`) and query-phase pseudo columns (`_qstart`/`_qend`/`_qduration`) do not appear in the editor list; hand-written references are rejected at save time.

## 7.4.6 Output Filter

The **Output Filter** is an optional condition expression that is evaluated after the RT analysis completes its calculation and before the result is written to the output attributes. The calculated result is written to the configured element attributes only when the filter evaluates to true.

Use this when you want to persist only results that satisfy a business condition, such as windows with valid samples, values outside an acceptable range, or outputs produced under a specific state. If the filter condition is not met, the trigger is still considered processed, but no value is written to the output attributes.

## 7.4.7 Notification-Only (No Output Table)

The **Do not generate output table** option appears above the output attributes configuration. When selected, the RT analysis no longer creates an output table and does not write calculation results to any element attribute; results enter the event, alert and action pipeline only as event attributes.

The following validations apply at save time when this option is selected:

- All output columns must be mapped to event attributes; element attribute binding is not allowed.
- Event generation must be enabled in the Event section with a valid event template selected.
- The event attribute mapping of each calculation row must be valid and unique; output aliases must not duplicate each other or conflict with the output timestamp.

:::info
This option is available only when the TSDB version is 3.4.3.0 or later; Forecast and SPC analyses do not support it. When the version is not supported, existing analyses that already enable this mode still show the switch so it can be turned off and re-saved with regular outputs.
:::

## 7.4.8 Advanced SQL

The **configuration mode** switch at the top of the Calculation section chooses between two ways of defining the computation: **Visual configuration** and **Advanced SQL**. After you select **Advanced SQL**, the expression editing area above the output attributes table is replaced by a SQL editor where you write the `SELECT` statement that follows `AS` in the stream computation. Use this mode to bring a complex query that has already been tuned in TDengine (multi-level subqueries, JOIN, CASE, aggregation) into IDMP.

When you switch to **Advanced SQL** while the editor is still empty, IDMP generates a SQL draft from the current visual configuration, with the source table written as the placeholder `${Element#fullVirtualTable}`; window triggers carry the calculation-range condition `ts >= _twstart AND ts <= _twend` by default. If no computation columns have been configured yet, the draft only contains the timestamp column, `FROM` and that condition; you fill in the rest. In Advanced SQL mode the time window aggregation and calculation apply-target options are hidden, and writing to an existing table is not offered (the configuration from before the switch is kept and restored when you switch back to visual mode); the calculation range is written in the SQL directly. The draft is not validated automatically — click the **Validate** icon next to the **Advanced SQL** option once you finish writing (see section 7.4.8.4). If you switch back to **Visual configuration** and then select **Advanced SQL** again, the existing SQL is kept as is and not regenerated.

IDMP and the user split the work as follows. IDMP generates the shell of the stream statement — the stream name, trigger window, trigger source, partition, stream options, notification and output target — while the user supplies only the `SELECT` after `AS`. You therefore neither need to nor may write the stream name, `INTO`, `NOTIFY` or the other shell clauses in the advanced SQL.

The table below lists which settings still take effect after switching to Advanced SQL:

| Setting | Takes effect in Advanced SQL mode | Notes |
|---|---|---|
| Trigger, window interval, partition tags | Yes | Same as visual configuration |
| Output table (auto-created) | Yes | Writing to an existing table is not offered in Advanced SQL mode; switching from visual configuration falls back to auto-create, and the original setting is restored when you switch back |
| Calculation apply target | Hidden | The option is hidden in Advanced SQL mode; the apply target from before the switch is kept |
| Output Result Filter | Yes | Wrapped as one extra layer around the advanced SQL; may reference only bound output column aliases |
| Event, actions | Yes | Same as visual configuration |
| Output Timestamp | No | The timestamp comes from the first column of the advanced SQL |
| Source filter | No | Row-level conditions must be written in the advanced SQL |
| Per-attribute expressions | No | The computation is defined entirely by the advanced SQL |
| Time window aggregation (enable checkbox, start/end time and offsets, interval) | Hidden | The options are hidden in Advanced SQL mode; the calculation range must be written in the advanced SQL |

Settings that do not take effect are kept in the analysis definition and apply again once you switch back to visual configuration.

When switching back to **Visual configuration**, the system restores the configuration captured before the switch. If output attribute rows were changed in Advanced SQL mode, an SQL output column was re-selected manually, or the output table or output result filter was changed, a confirmation dialog appears first and states that these changes will be discarded; choosing Cancel keeps you in Advanced SQL mode with the changes intact. SQL output columns filled in automatically by attribute name after validation do not count as changes and do not trigger the dialog.

### 7.4.8.1 Syntax rules

The advanced SQL must follow the rules below. Validation and saving fail and point to the offending position when one of them is not met:

- It must be a single complete `SELECT` statement. `WITH` (CTE) is not supported, and multiple statements are rejected.
- The first column must be a timestamp aliased `output_timestamp`.
- Every column other than the first must have an alias, and the aliases must be distinct. No other column may use `output_timestamp` or `output_start_timestamp` as its alias.
- The outermost query may use neither `SELECT *` nor `UNION`, `INTERSECT` or `EXCEPT`; subqueries are not subject to these two restrictions.
- Stream-level `INTO`, `NOTIFY` and `STREAM_OPTIONS` clauses are not allowed.
- Size and count limits (defaults; an administrator can change them): the SQL may be at most 64 KB, parentheses may nest at most 32 levels, there may be at most 128 output columns and at most 256 placeholders.

### 7.4.8.2 Placeholders

The advanced SQL references the source table and attributes through placeholders, so physical table names are not needed. The same SQL can be copied to another element or saved as an analysis template without changes.

| Placeholder | Stands for | Notes |
|---|---|---|
| `${Element#fullVirtualTable}` | Source table | The trigger source table of the current analysis; it is replaced with the same table as the `FROM` of the visual configuration |
| `${attributes['name']}` | Attribute | A metric or tag attribute of the element |
| `'${Element#name}'` | Element name | Must be written as a complete single-quoted string |

:::note
`${Element#name}` must appear on its own as a complete single-quoted string; it cannot be concatenated into a longer string and cannot use double quotes. Other `${...}` forms, including `${FROM_TIME}` and `${TO_TIME}` used in panels, are not supported in advanced SQL.
:::

### 7.4.8.3 Binding output columns

Each output column of the advanced SQL must map to exactly one row of the output attributes table. After you switch to Advanced SQL, the **Expression** column of the table is replaced by an **SQL output column** dropdown, and each row selects the SQL output column it maps to.

Binding must meet the following requirements:

- Every bindable output column must be selected by exactly one row. A row is marked with an error when its column is unselected, selected by several rows, or no longer exists.
- Once an output column is selected, other rows can no longer select the same column.
- The vertical order of the output attribute rows does not affect the result.
- When writing into an existing table, **SQL output column** is the alias in the SQL while **Target Column** is the physical column of the existing table; choose the two separately.

### 7.4.8.4 Validation and saving

Click the **Validate** icon next to the **Advanced SQL** option to ask TDengine to preview the query without creating the stream and return the real output columns with their types. The result is one of four outcomes:

| Result | Meaning |
|---|---|
| **Validation passed** | The preview succeeded and every output column is bound correctly |
| **Output columns retrieved; bindings need attention** | The preview succeeded, but some output column is unbound or bound incorrectly; the output columns are still available in the dropdown |
| **Validation failed** | The statement is malformed, the preview reported an error, or the real output columns differ from the expected ones; the specific reason is shown |
| **Not validated** | The connected TDengine version does not support stream preview, or only an approximate check was performed |

The validation result is shown by the status icon to the right of the **Advanced SQL** option: **Validation failed** shows an error icon with the reason displayed right after it; **Not validated** (version not supported, or only an approximate check was performed) shows a warning icon with the reason on hover; a passed preview (including bindings pending and approximate validation) shows a check icon.

Changing the SQL, trigger, time alignment switch, owner, partition tags or output table invalidates the previous result and requires validating again; changing only the output bindings, output result filter, name, description or actions does not. **Format** changes the SQL text, so validate again after formatting.

:::warning Saving requires stream preview support in TDengine
Before the stream of an Advanced SQL analysis is created, TDengine must preview the query and confirm its output columns. When the connected TDengine version does not support stream preview, the result is **Not validated**: the analysis can be edited and validated but cannot be saved.
:::

### 7.4.8.5 Limitations

- **Permission**: using Advanced SQL requires the Advanced SQL permission (permission group **Edit analysis with advanced SQL**), which is granted to the Super Admin only by default. Users without it can still view existing Advanced SQL analyses but cannot modify them or switch the configuration mode.
- **Trigger types**: SPC, Forecast and Anomaly Detection do not support Advanced SQL. Switching the trigger to one of these types while in Advanced SQL mode shows a notice and switches back to visual configuration; if the output configuration was changed, a confirmation dialog appears first.
- **Data access**: a physical table written directly must be qualified with its database, and only databases you are allowed to access on the current analysis connection can be referenced. System databases cannot be accessed and table functions are not supported.
- **Data scope**: analysis scenarios that require filtering data by element scope (for example, child element aggregation with a filter configured) do not support Advanced SQL yet.
- **Other**: `WITH` (CTE) is not supported, and cross-connection queries are not supported.

### 7.4.8.6 Example

The following Advanced SQL example contains two levels of subqueries and references two attributes:

```sql
SELECT
  _twstart AS output_timestamp,
  AVG(temp) AS `avg_temp`,
  SUM(CASE WHEN temp > threshold THEN 1 ELSE 0 END) AS `over_limit_count`
FROM (
  SELECT
    ts,
    ${attributes['temperature']} AS temp,
    ${attributes['threshold']} AS threshold
  FROM ${Element#fullVirtualTable}
  WHERE ts >= _twstart AND ts <= _twend
) AS src
```

After saving, IDMP prepends the shell generated from the trigger, partition, event and output table settings to this `SELECT`, producing the complete stream statement. Open **View Stream SQL** in the analysis details to see the full statement that is actually executed.

## 7.4.9 Basic Settings

**Basic settings** sits at the top of the Calculation section and is shown for all trigger types, collecting the computation behavior options. The full details of **Max Delay** and **Force Output** are covered in [7.3.11 Common Trigger Options](./03-trigger-types.md#7311-common-trigger-options); the watermark remains in the trigger step (7.3.11) and is not part of Basic settings. This section describes the options unique to the Calculation section:

| Option | Description |
|---|---|
| **Calculation trigger timing** | Shown only for window-aggregation triggers; the same setting as [7.3.11 Trigger timing](./03-trigger-types.md#7311-common-trigger-options). Window open and window close can both be selected; checking **Idle** reveals the **Idle timeout** field. |
| **Idle timeout** | Takes effect when Idle is selected: if a group receives no new data for this long it triggers an idle calculation, and a recovery calculation fires and closes the idle event when data returns. Range: 1 second to 10 days. Example: `30m` — an idle output after 30 minutes without data. |
| **Recalculate** | When checked, late out-of-order data arriving after a window closes recomputes and corrects that window result, working together with the [watermark](./03-trigger-types.md#7311-common-trigger-options). Enable for accuracy at the cost of extra computation; disable to save resources when only trends matter. |
| **Expired data** | Data arriving later than this duration is discarded and no longer participates in triggering or calculation; leave empty to keep everything. Example: `1h` — historical backfill arriving more than 1 hour late is ignored to avoid polluting current results. |
| **Low-latency calculation** | When checked, every trigger computes immediately for fresher results at the cost of more resources; enable only for strict latency needs, keep off for routine statistics. |
| **Fill History** | When checked, the RT analysis runs over historical data to backfill the output attributes, with additional options: **Fill History First** (process all historical data before real-time data) and **Start Time** (where the backfill begins), plus **Generate history events** to emit events for historical triggers. |

:::note
Forecast does not support expired data or low-latency calculation — the UI hides both for forecast triggers; Fill History is not shown for period windows and forecast.
:::

## 7.4.10 Referencing Child Element Attributes

When **Apply Calculation On** is the element itself, expressions can only reference the element's own attributes by default. The attribute search and **Child Elements** group in the expression editor let you insert child element attributes directly, enabling cross-device calculations — for example, an analysis on a workshop element comparing pump 1's outlet pressure against the workshop inlet pressure.

The capability applies to every expression entry in the analysis (output attribute expressions, pre-filters, event window conditions, etc.), and the variable value editor supports it identically:

1. Click an expression input to open the expression editor, then type a keyword in the search box on the left: the current element's attributes filter immediately by name, while matching attributes from child elements appear shortly under the **Child Elements** group (matched by name, business identifier, or description). Leaves show the full path as `Element name|Attribute name`; click **Load more** to page through long result lists.
2. Alternatively, browse without searching: expand the **Child Elements** group to list the current element's direct children, then expand a child to see its attributes and its own child elements. Attributes that cannot be referenced are grayed out, with the reason shown on hover.
3. Click a child element attribute to insert its reference at the cursor, shown first in a gray loading state — the system is automatically creating a hidden reference attribute on the current element (named `Child name_Attribute name`, with a numeric suffix if the name already exists) pointing at that child element attribute. Once created, the reference returns to normal color and is marked as **Referenced**. When the stream reads the current element's virtual table, it reaches the child element's data through this hidden attribute.
4. The **Include child elements** checkbox to the right of the Attributes title is enabled by default; unchecking it restricts search to the current element's own attributes and hides the **Child Elements** group.
5. To narrow the scope by value type, category, and similar criteria, click the advanced search icon to the right of the search box to open the global search drawer: the resource type is fixed to **Attributes** and the root element is fixed to the current element. Set conditions, click **Search**, and the attribute tree filters accordingly.

:::note
Each child element attribute gets exactly one hidden reference attribute: references in expressions and variables all reuse it, and previously referenced attributes carry a **Referenced** marker so clicking again reuses them. Hidden reference attributes do not appear in the attribute list (enable **Show hidden attributes** to see them); after an analysis is edited and saved, any hidden reference attribute no longer referenced by any expression or variable of the analysis is deleted automatically.
:::

Constraints:

- The element template that the owning element is created from must have **Allow extension** enabled, because automatically creating reference attributes requires adding attributes to the element.
- An analysis that references child element attributes **cannot be saved as an analysis template** — template analyses reference attribute templates by name, which cannot map to attributes on concrete elements. Clicking **Convert to template** raises a warning explaining the reason; the original analysis is left unchanged.
- When Apply Calculation On is a child element template, or while editing an analysis template, the attribute area offers neither child element search nor the **Child Elements** group — it remains a plain filter box.
- Even when the current element itself has no metric attributes, the data source can resolve to child element attributes through the child element attribute references, and trigger types can be selected and the analysis saved as usual.
