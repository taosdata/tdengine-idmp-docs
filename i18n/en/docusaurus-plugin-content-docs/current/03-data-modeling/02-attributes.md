---
title: Attributes
sidebar_label: Attributes
---

# 3.2 Attributes

Attributes define the measurable characteristics of an element. They are the bridge between the physical behavior of assets and the data stored in TDengine TSDB — turning raw values into engineering quantities with names, types, and units of measure.

## 3.2.1 What is an Attribute

An attribute is a named characteristic of an element that stores or references a value. For a pump element, attributes might include flow rate, outlet pressure, motor temperature, and operating status. For a smart meter, they might include current, voltage, power, and device ID.

Attributes give raw data context. Instead of querying database columns by their technical field names, users and applications can reference data by meaningful attribute names within a clear asset hierarchy.

Each attribute can also have one or more **categories**, which are used to group, filter, and find attributes in the attribute list. The system provides four default categories:

| Category | Meaning |
|------|------|
| **Auto-Imported** | Attributes created automatically from external data sources |
| **KPI** | Key Performance Indicator attributes |
| **Metric** | Attributes that reference a TDengine metric column (time-series measurement) |
| **Static Value** | Attributes that reference a TDengine tag column (static value) |

Users can add attribute categories as needed in Libraries; an attribute can belong to multiple categories at the same time, and categories are used as filter options in the attribute list. For information about maintaining categories, see [13.2 Categories](../13-libraries/02-categories.md).

## 3.2.2 Data Reference Types

**Data Reference Type** determines where an attribute value comes from. You can select **Metric**, **Static Value**, **Formula**, **String Builder**, or **None** (no data reference; the attribute value uses only its default value).

### 3.2.2.1 Metric

References a metric column (a time-series measurement column) in a TDengine TSDB table. The attribute value is updated in real time as new data is written. Use this type for values that change over time, such as temperature, pressure, flow rate, current, and voltage.

The Data Reference Setting format is:

```text
ConnectionName/DatabaseName/TableName/ColumnName
```

Example: `TDengine/idmp_sample_utility/em-12/current`

If data quality is also collected for the metric and is stored in the same table as the attribute value, the Data Reference Setting can also include the name of the data quality column. The format is:

```text
ConnectionName/DatabaseName/TableName/ColumnName:QualityColumnName
```

Example: `TDengine/idmp_sample_utility/em-12/current:quality`

:::note
The data type of the quality column must be INT.
:::

**Referencing external metrics:** Select **Metric** as the data reference type. In **Data Reference Setting**, select an existing MySQL, PostgreSQL, SQL Server, InfluxDB, or Oracle connection, then select the database (service name for Oracle), table, and value column. For PostgreSQL, SQL Server, and Oracle, also select a Schema. Click **Check** to verify the settings before saving. External metrics are read through TDengine virtual tables, so there is no need to copy the metric data to TDengine first.

The TDengine connection bound to the external connection must be the same as the connection that hosts the attribute's virtual table. MySQL and PostgreSQL source tables must contain a unique primary key column of timestamp type; InfluxDB uses the `time` column. External metric references currently do not support filter conditions.

### 3.2.2.2 Static Value

References a tag value in a TDengine TSDB table. Tags are static metadata fields attached to a table (such as device ID, location, or installation floor). Use this type for attributes whose values come from TSDB tags rather than time-series columns.

The format is the same as for Metric:

```text
ConnectionName/DatabaseName/TableName/TagName
```

Example: `TDengine/idmp_sample_utility/em-17/location`

**Referencing external tags:** Select **Static Value** as the data reference type. In **Data Reference Setting**, select a MySQL, PostgreSQL, SQL Server, InfluxDB, or Oracle connection, as well as the database (service name for Oracle), table, and value column. For PostgreSQL, SQL Server, and Oracle, also select a Schema. External tags can read ordinary columns, making them suitable for metadata such as device names and regions.

- **Row selection**: **Unique row** requires the query to return exactly one row. **Latest row by timestamp** also requires a **Timestamp column**; validation fails if multiple rows share the latest timestamp.
- **Filters**: Click **Add condition**, and enter the column name, value type, and condition value. Up to 16 equality conditions are currently supported, joined with AND or OR; AND takes precedence over OR.
- **Automatic synchronization**: Enabled by default. IDMP periodically reads the external value and updates the local tag in TDengine; turning it off stops periodic updates. When a query returns no rows or returns NULL, IDMP first uses the attribute's configured default value to update the local tag; if no default value is configured, it retains the last successful value. If the connection or query execution fails, the last successful value is still retained, without falling back to the default value.

Click **Check** to confirm that the value is valid before saving. For connection configuration, see [External Data Source Connections](../12-data-ingestion/01-connections.md#1212-external-data-source-connections).

:::note
In the external tag's Data Reference Setting, select the **SQL** query mode to edit a read-only query. Common expressions such as `IN`, `BETWEEN`, `CASE`, and `EXISTS` are supported. The query result must be a single row and a single column with a non-NULL value; if there is no result or the result is NULL, a configured default value can be used as a fallback. The default value must conform to the attribute's data type and value constraints; otherwise, validation or synchronization fails. WHERE conditions can reference static attributes of the same element; for details, see the attribute template example below.
:::

### 3.2.2.3 Formula

A calculated attribute whose value is derived from an expression that references other attributes of the same element. The expression is converted to a TDengine SQL expression and executed against TDengine TSDB. The output must be numeric.

Example expression:

```text
log(current) * voltage + 10
```

The special substitution parameter `TIME` is available; it is replaced with the current local time in milliseconds. You can click **Evaluate** in the expression editor to test and validate the formula before saving. For complete instructions on the Expression Editor, see [Section 3.2.10](#3210-expression-editor).

:::note
A formula can reference attributes of the same element. To use a child element's attribute, reference it directly in the expression editor — the system creates the hidden reference attribute for you (see [Section 3.2.10.5](#32105-referencing-child-element-attributes)). Intermediate results used repeatedly in the expression can also be defined as variables (see [Section 3.2.10.6](#32106-variables)).
:::

:::warning Use FILL_FORWARD when referenced attributes are not timestamp-aligned
If the timestamps of multiple attributes referenced by a formula are not aligned (their data points are not written at the same moment), then at each timestamp only some of the attributes have values and the rest are NULL, and any operation involving NULL turns the entire formula result into NULL. In this case, you must wrap the referenced attributes with the `FILL_FORWARD()` function to fill each null value with the previous non-null value of that column, for example: `fill_forward(current) * fill_forward(voltage) + 10`.

For details about the `FILL_FORWARD` function, see the [official TDengine documentation](https://docs.taosdata.com/tdengine-sql/data-query/function/#fill_forward).
:::

### 3.2.2.4 String Builder

Similar to Formula, but the output is a string. The input can be any attribute of the current element (not limited to numeric types). Commonly used functions include:

- `CONCAT(...)` — concatenate multiple strings
- `SUBSTR(str, start, length)` — extract a substring
- `CAST(value AS varchar)` — convert a non-string value to a string

In addition to `TIME`, String Builder supports other substitution parameters, such as the current element name, current attribute name, and template name. String Builder expressions likewise support referencing child element attributes, using variables, and viewing trends in place (see Sections 3.2.10.5 through 3.2.10.7).

Example expression:

```text
CONCAT('voltage of device ', ${attributes['Device ID']}, ' is ', CAST(${attributes['Voltage']} AS varchar), 'V')
```

:::note
The plus sign cannot be used to concatenate strings; use the `CONCAT()` function instead. Every argument to `CONCAT()` must be of a string type. Use `CAST()` first to convert numeric attributes to strings before passing them to `CONCAT()`.
:::

## 3.2.3 Attribute Properties

Every attribute has the following configurable properties:

### 3.2.3.1 Basic fields

| Property | Description |
|---|---|
| **Name** | A unique name for the attribute within its element |
| **Identifier** | A business identifier, such as a point name in an external system (optional) |
| **Description** | A human-readable explanation of what the attribute measures or represents |
| **Categories** | One or more labels used to group and filter attributes in the Attributes tab |
| **Value Type** | The data type of the value, divided into five groups. **Basic Types**: `BigInt`, `BigInt Unsigned`, `Binary`, `Boolean`, `Decimal`, `Double`, `Float`, `Geometry`, `Int`, `Int Unsigned`, `Json`, `Nchar`, `SmallInt`, `SmallInt Unsigned`, `Timestamp`, `TinyInt`, `TinyInt Unsigned`, `Varbinary`, `Varchar` (`Decimal` requires TDengine TSDB version 3.4.1.1 or later, and the data reference type must be Metric). **Enumeration**: Select from an enumeration set defined in the system; the attribute value is restricted to the predefined options of that enumeration set. **Array Types**: `Boolean Array`, `Double Array`, `GUID Array`, `Int8 Array`, `Int16 Array`, `Int32 Array`, `Int64 Array`, `Object Array`, `String Array`, `Timestamp Array`. **Object Types**: `File` (file), `Video` (video), `URL` (web page), `Attribute` (attribute reference), `Element` (element reference). **KPI Types**: For details, see [3.2.12 KPI Attributes](#3212-kpi-attributes). |
| **Value Length** | Required only for the `Nchar` and `Varchar` value types; specifies the maximum length of the string |
| **Precision / Scale** | Available only for the `Decimal` value type: precision is the total number of digits (1–38), and scale is the maximum number of digits after the decimal point (0–precision) |
| **Display Digits** | Positive values indicate the number of digits after the decimal point; negative values indicate the number of significant digits |
| **Relationship Type** | Shown only when the value type is `Element` (element reference); specifies the relation enumeration set to which this reference attribute belongs (see [3.3 Object Relations](./03-object-relations.md)) |
| **Default Value** | The value returned when no data is available from the data source |
| **UOM Class** | The physical quantity category (e.g., Electric Current, Temperature, Pressure). Selecting a UOM Class filters the available unit options for Default UOM and Display UOM. |
| **Default UOM** | The unit in which the attribute value is stored (e.g., ampere, °C, bar) |
| **Display UOM** | The unit used when displaying the value in panels and dashboards. Can differ from Default UOM — IDMP applies the conversion automatically. |
| **Data Reference Type** | The source of the attribute value: Metric, Static Value, Formula, String Builder, or None (see [3.2.2](#322-data-reference-types)) |
| **Data Reference Setting** | Select the source connection, database, table, and column. For a native TDengine reference, the format is `ConnectionName/DatabaseName/TableName/ColumnName`, with `:QualityColumnName` optionally appended to the column name. External connections can also configure a Schema, tag row selection, and filter conditions (see [3.2.2](#322-data-reference-types)). |
| **Path** | The full path of the attribute in the asset model (read-only, automatically generated) |

:::note Naming rules
Attribute names must satisfy the following rules (the same rules apply to attribute templates):

- The name cannot be empty and cannot exceed 255 characters.
- The name cannot contain the special characters `$`, `{`, or `}` (these conflict with the `${...}` substitution parameter syntax).
- The name must be unique within the same element (or the same element template); the names of child attributes and traits under the same parent attribute must also be unique.

If any rule is not satisfied, the attribute cannot be saved, and the system displays an appropriate error. In addition, the description cannot exceed 2048 characters.
:::

### 3.2.3.2 Limits Configuration

Define operating thresholds for the attribute. Limits are configured in a table, and the system provides the following preset limits:

| Limit | Meaning |
|---|---|
| **Minimum** | The lowest physically possible or acceptable value |
| **LoLo** | Low-Low limit — critical low-value threshold |
| **Lo** | Low limit — warning low-value threshold |
| **Target** | Target value — the desired setpoint or normal operating value |
| **Hi** | High limit — warning high-value threshold |
| **HiHi** | High-High limit — critical high-value threshold |
| **Maximum** | The highest physically possible or acceptable value |
| **USL / LSL / CL / Sigma** | Upper specification limit, lower specification limit, center line, and standard deviation used for statistical process control (SPC) |

Each row can be configured as follows:

| Column | Description |
|---|---|
| **Enabled** | If checked, the limit is saved with the attribute; limits that are not checked are not saved. |
| **Trait** | The limit type (Minimum, LoLo, etc.) |
| **Attribute** | The name of the limit |
| **Color** | The color used to represent the limit on panels |
| **Default Value** | A fixed numeric value |
| **Data Reference Setting** | Optional. Click to associate this limit with another attribute and use that attribute's real-time value as a dynamic limit. |

![Limits configuration](../images/03-limits-configuration.png)

### 3.2.3.3 Forecast Configuration

Configure forecasting for this attribute. Only attributes whose data reference type is **Metric** can have forecasting configured; this area is unavailable for other attribute types. The available options are:

| Option | Description |
|---|---|
| **External** | Use an external forecasting service to make predictions. The table below lists three forecast traits, Low, Mean, and High; for each one, you can configure an attribute name, a default value, and a data reference setting |
| **None** | Forecasting is disabled (default) |

### 3.2.3.4 Additional Properties

Free-form key-value pairs for storing custom metadata about the attribute (e.g., instrument tag, calibration date, sensor model). Click **+** to add a new entry.

### 3.2.3.5 Configuration flags

| Flag | Description |
|---|---|
| **Constant Item** | Marks this attribute as a constant — its value does not change over time |
| **Hidden** | Hides the attribute from the default attribute list. Hidden attributes are only visible when the **Show Hidden Attributes** toggle is enabled. |
| **Excluded** | Excludes the attribute from analyses and AI-generated insights |

## 3.2.4 Browsing Attributes

To view the attributes of an element:

1. Select the element in the asset tree.
2. Click the **Attributes** tab in the element detail pane.

The attributes list includes these columns: Name, Identifier, Description, Current Value, Value Type, Data Reference Type, Last Update Time, Categories, Default UOM, Display UOM, Data Reference Setting, and Path. When **Include Children** is enabled in the toolbar, the list also includes attributes of descendant elements and adds an **Element Name** column; individual columns can be shown or hidden in **Column Settings** at the far right of the toolbar.

Click the **Filter** button above the list. By default, the filter dialog contains one preset condition row, "Category equals All"; modify this condition to filter by category. Enable **Show Hidden Attributes** to view attributes marked as hidden.

Click any attribute name to open its detail view.

## 3.2.5 Creating Attributes

To add a new attribute to an element:

1. Select the element and click the **Attributes** tab.
2. Click the **+** icon in the toolbar (top right of the Attributes tab).
3. Fill in the attribute form:
   - Enter **Name** and **Description**.
   - Select **Value Type** and set a **Default Value** if needed.
   - Select **UOM Class**, then choose **Default UOM** and **Display UOM**.
   - Set **Display Digits**.
   - Select **Data Reference Type** and enter the **Data Reference Setting** path.
   - Optionally expand and configure **Limits Configuration**, **Forecast Configuration**, and **Additional Properties**.
   - Set **Configuration** flags (Hidden, Excluded) as needed.
4. Click **Save**.

## 3.2.6 Editing Attributes

There are two ways to edit an attribute:

### 3.2.6.1 Method 1: From the attribute detail view

1. Click the attribute name in the list to open its detail view.
2. Click the **Edit** icon (pencil) in the toolbar.
3. Modify the desired fields and click **Save**.

### 3.2.6.2 Method 2: From the attributes list ⋮ menu

1. In the Attributes list, click the **⋮** menu on the attribute row.
2. Select **Edit**.
3. Modify the desired fields and click **Save**.

## 3.2.7 Deleting Attributes

There are two ways to delete an attribute:

### 3.2.7.1 Method 1: From the attribute detail view

1. Open the attribute detail view by clicking the attribute name.
2. Click the **Delete** icon (trash) in the top-right toolbar.
3. Confirm the deletion.

### 3.2.7.2 Method 2: From the attributes list ⋮ menu

1. In the Attributes list, click the **⋮** menu on the attribute row.
2. Select **Delete** and confirm.

:::warning
Deleting an attribute removes its configuration and all associated metadata from TDengine IDMP. The underlying time-series data in TDengine TSDB is not affected. Dashboards, analyses, or event rules that reference the deleted attribute may stop working and will need to be updated.
:::

## 3.2.8 Other Attribute Operations

The **⋮** menu in the attributes list also provides the following operations:

| Action | Description |
|---|---|
| **View** | Open the attribute detail view |
| **Edit** | Edit the attribute configuration (see [3.2.6](#326-editing-attributes)) |
| **Copy** | Copy the attribute configuration. The copied attribute can be pasted as a new attribute on the same element or on another element |
| **Move to Top / Move Up / Move Down** | Adjust the attribute order in the list; unavailable when **Include Children** is enabled |
| **Convert to Template** | Save the current attribute as an attribute template; unavailable when the attribute comes from a template or the element was created from a template, and KPI attributes cannot be converted |
| **Add Entry** | An operation specific to Metric attributes. Manually enter a data point; the entered data is inserted into the TSDB table referenced by the attribute |
| **Add to Analysis Workbench** | Add this attribute to the Analysis Workbench; available for Metric and Formula attributes |
| **History Value** | View the historical time-series data for this attribute |
| **Rebuild** | An operation specific to KPI attributes: rebuild the KPI |
| **Delete** | Delete the attribute (see [3.2.7](#327-deleting-attributes)) |
| **Add to Group** | Add this attribute to one or more static groups |
| **Associated RT Analysis** | When this attribute is an output attribute of one or more real-time analyses, each of them is listed here by name (with a link icon); click one to jump directly to its real-time analysis detail view |

The **Associated RT Analysis** row in the attribute detail view serves the same purpose as the menu item in the table above: it lists every real-time analysis that uses this attribute as an output, and clicking a name jumps to the corresponding real-time analysis detail view. For an element attribute, it lists the real-time analyses on the element; for an attribute template, it lists the RT Analysis Templates in Libraries.

## 3.2.9 Child Attributes

An attribute can have **child attributes** — subordinate attributes attached to a parent attribute, used to manage a set of related information together under the same parent attribute. Child attributes come in two kinds:

| Kind | Description |
|---|---|
| **General child attribute** | A child attribute with no data reference configured. The system automatically materializes it as a tag column on the element's virtual table (created automatically, with no manual data reference configuration required), so a general child attribute can be referenced in expressions and panels just like a regular attribute. |
| **Data-reference child attribute** | A child attribute with a data reference configured, such as a Formula reference. Available only on custom attributes of template-free elements and on attribute templates. |

The child attributes of a KPI attribute are generated and maintained automatically by the system according to the KPI definition (see [3.2.12 KPI Attributes](#3212-kpi-attributes)); they do not need to be added manually.

### 3.2.9.1 Managing Child Attributes

Child attributes are managed in the **Child Attributes** collapsible panel of the attribute create/edit form:

1. Open the attribute create or edit form.
2. Expand the **Child Attributes** panel. The table lists each existing child attribute's name, description, data reference type, data reference setting, value type, and display value.
3. Click **+** at the bottom of the panel to open the child attribute form, fill in the fields, and save — the child attribute is added to the list.
4. Click the ⋮ menu on a child attribute row to edit or delete it.
5. Click **Save** on the attribute form; child attributes are saved together with the parent attribute.

### 3.2.9.2 Child Attribute Constraints

| Constraint | Description |
|---|---|
| No nesting | A child attribute cannot have child attributes of its own. |
| No traits | Child attributes cannot configure limits, forecast, or other traits. |
| Value type restriction | The KPI value type is not available for child attributes. |
| Unique naming | Child attribute names must be unique under the same parent attribute (naming rules in [Section 3.2.3.1](#3231-basic-fields)). |
| Template-derived attributes are read-only | The child attributes of an attribute delivered by an attribute template are managed by the template and cannot be added or removed on the element; only custom attributes (created directly on the element) allow adding, editing, and deleting child attributes. |
| No data references on template elements | On an element created from an element template, custom attributes and their child attributes cannot configure TDengine data references; to reference TSDB data, add the corresponding attribute on the element template instead. |

## 3.2.10 Expression Editor

The Expression Editor is a shared UI component used wherever expressions are configured in IDMP — including Formula and String Builder attribute definitions, panel attribute and window expressions, and real-time analysis output attributes and trigger conditions (pre-filter, event window expressions, and others). It opens as a dialog when you click an expression input field.

### 3.2.10.1 Where Expressions Are Used

| Location | Purpose |
|---|---|
| **Formula attribute** — Data Reference Setting | Defines a calculated attribute value derived from other attributes of the same element |
| **String Builder attribute** — Data Reference Setting | Builds a string value by combining attribute values with string functions |
| **Panels** — metric/dimension expressions, filter conditions | Combine attribute values and child attributes (including KPI sub-attributes) into displayed series and filter conditions |
| **Real-Time Analysis** — Output Attributes, Expression column | Computes a result to write to an element or event attribute each time the analysis triggers |
| **Real-Time Analysis** — Trigger conditions, Pre-filter | Filters data rows before the trigger condition is evaluated |
| **Real-Time Analysis** — Event Window trigger, Start/Stop conditions | Defines when the event window opens and closes |

All four entry points share three capabilities: **referencing child element attributes** ([Section 3.2.10.5](#32105-referencing-child-element-attributes)), **variables** ([Section 3.2.10.6](#32106-variables)), and **viewing trends in place** ([Section 3.2.10.7](#32107-viewing-trends)). Of these, referencing child element attributes is available for formulas, String Builder, and real-time analysis; panels do not support it yet.

### 3.2.10.2 Expression Editor Layout

The dialog has three panels:

![Expression editor](../images/03-expression-editor.png)

**Attributes (left)** — The left panel is titled **Attributes**. By default, it lists the attributes of the current element, or the attribute templates of the current element template. Attributes are displayed directly in a flat list under the following categories, with **Substitution Parameters** also provided as an expandable node:

| Group | Contents |
|---|---|
| **Metric** | Attributes that reference metric columns. If the attribute has limits configured, it can be expanded to view and insert the limits it contains. |
| **Static Value** | Attributes that reference tag values, including tags synchronized from external data sources. |
| **Formula** | Formula-type attributes. |
| **String Builder** | String Builder attributes. |
| **Regular Attributes** | Any other attributes that do not belong to the above types. |
| **Substitution Parameters** | System-level substitution values shown as an expandable node, such as `TIME` (current local time in milliseconds), current element name, attribute name, and template name |

A **Filter** field at the top lets you search by name. Click an attribute or parameter to insert it at the cursor position in the expression. The left panel may also show a **Child Elements** group (for referencing child element attributes, see [Section 3.2.10.5](#32105-referencing-child-element-attributes)) and a **Variables** group (see [Section 3.2.10.6](#32106-variables)).

**Stream pseudo column nodes** — In the Formula Editor for **Real-Time Analysis** output attributes (and the output timestamp expression), the attribute tree additionally displays a **Stream Pseudo Columns** category above **Substitution Parameters** (13 entries in total, including `_twstart`/`_twend`/`_twduration`/`_twrownum`). The list is filtered automatically by trigger type and trigger timing, and entries are inserted in the same way as attributes. For details, see [Section 7.4.5](../07-real-time-analysis/04-calculation.md#745-stream-pseudo-columns).

**Enumeration set nodes** — In the Formula Editor for Formula attributes and the calculated columns of a KPI report, as well as for the output attributes (including the output timestamp expression), the output source filter, the start/stop conditions of an event window, and the state expressions of a state window in an analysis, the tree additionally shows an **Enumeration Set** category after **Substitution Parameters**, listing all [enumeration sets](../13-libraries/01-enumeration-sets.md) in the current workspace. Click a member node to insert a reference of the form `enumSet['SetName']|enum['MemberName']`. Sub-values are nested under their parent member, and nodes whose member name contains a dot (`.`) are shown grayed out and cannot be inserted. See [Section 3.2.10.8](#32108-referencing-enumeration-set-values) for the syntax and restrictions.

**Child attribute and KPI nodes** — Attributes that carry child attributes can be expanded in the tree: regular child attributes (both general and data-reference child attributes) appear as leaves under their parent attribute node, while a KPI attribute acts purely as a group node that expands to show its sub-attributes. Clicking a child attribute node inserts a reference of the form `${attributes['ParentName']|childAttributes['ChildName']}`. Two restrictions apply:

- **KPI attributes cannot be referenced directly** — a KPI attribute holds no value itself; you must expand it and select one of its sub-attributes.
- **Not-ready KPI sub-attributes cannot be inserted** — sub-attributes of a KPI that has not finished building, and derived monthly/quarterly sub-attributes, are shown grayed out in the tree with a tooltip explaining why.

**Quality nodes** — For an attribute whose Data Reference Setting includes a quality column, an additional **Quality** child node appears under the attribute. Clicking it inserts `${attributes['AttributeName']#quality}`, which references the quality code corresponding to the attribute value.

**Expression editor (center)** — A code editor for writing expressions. The operator shortcut bar at the top provides one-click insertion of common operators:

```text
+  -  *  /  =  <  >  >=  <=  !=  <>  AND  OR
```

**Function panel (right)** — Browse and insert functions by category. In addition to the built-in function categories, the panel also includes a **User Defined Functions** category. A **Filter** field lets you search by function name. Click a function name to insert it at the cursor position in the expression.

**Action bar (top)** — The bar at the top of the dialog is right-aligned: **Trend** and **Full Screen** icon buttons, plus text buttons such as **Evaluate**, **New Variable**, and **Save as Variable**. The buttons visible differ slightly by entry point; clicking **Trend** switches to the trend page inside the same dialog (see [Section 3.2.10.7](#32107-viewing-trends)).

### 3.2.10.3 Function Categories

| Category | Example functions |
|---|---|
| **Mathematical Functions** | ABS, CEIL, FLOOR, ROUND, SQRT, LOG, POW, SIN, COS, ... |
| **String Functions** | CONCAT, LENGTH, LOWER, UPPER, SUBSTR, TRIM, LTRIM, RTRIM, ... |
| **Conversion Functions** | CAST, TO\_ISO8601, TO\_TIMESTAMP, ... |
| **Time and Date Functions** | NOW, TODAY, TIMEZONE, TIMETRUNCATE, ... |
| **Aggregate Functions** | AVG, COUNT, SUM, STDDEV, STDDEV\_POP, PERCENTILE, SPREAD, ELAPSED, HISTOGRAM, ... |
| **Selection Functions** | MAX, MIN, FIRST, LAST, LAST\_ROW, TOP, BOTTOM, UNIQUE, MODE, SAMPLE, ... |
| **Time-Series Specific Functions** | MAVG, DERIVATIVE, DIFF, IRATE, CSUM, INTERP, TWA, STATECOUNT, STATEDURATION, ... |
| **Comparison Functions** | IF, IFNULL, NVL, NULLIF, NVL2 |
| **User Defined Functions** | User-defined functions registered in TDengine TSDB. |

### 3.2.10.4 Evaluating an Expression

Where evaluation is supported (Formula and String Builder attribute definitions), the bottom of the editor's center panel displays an **Evaluate** button and an **Evaluate Result** area. Click **Evaluate** to run the expression against the element's current data and verify the result before saving.

The **Evaluate** button has a duration dropdown on its right, with options of 5 seconds, 1 minute, 15 minutes, 1 hour, and 1 week. Selecting any duration starts evaluation immediately: the system evaluates the expression over a time window that extends back from the current time by that duration. Clicking the main **Evaluate** button directly performs an evaluation with no time limit. In scenarios where evaluation runs over a specified time range (for example, when viewing data for a historical interval), evaluation runs over the given range, and no duration dropdown is provided.

When you save the attribute, the system validates the expression again before saving. If you have previously run a manual evaluation, validation reuses the duration you last selected (an evaluation with no time limit also remains unrestricted). If you have never manually evaluated the expression, validation defaults to a time window of the most recent 1 hour to avoid an unbounded scan of the data table. Error messages from evaluation or validation are displayed in the **Evaluate Result** area.

Click **Save** in the dialog to apply the expression, or **Cancel** to discard changes.

### 3.2.10.5 Referencing Child Element Attributes

Sometimes an expression needs data from another element. For example, a workshop element has Pump 1 and Pump 2 underneath it, and you want a formula on the workshop that computes Pump 1's outlet pressure minus the workshop inlet pressure — Pump 1's attributes are not in the workshop's own attribute list.

Here is how it works now. In the expression editor's left panel, type a keyword in the search box: the current element's own attributes filter immediately, and matching attributes from child elements appear shortly under the **Child Elements** group (matched by name, business identifier, or description, shown as full paths like "Element name|Attribute name"; click **Load more** to page through long result lists). If you prefer browsing, expand the **Child Elements** group and drill down level by level. Click an available attribute and its reference is inserted at the cursor.

The reference first appears gray, then returns to normal color a moment later — during that time the system is automatically creating a hidden reference attribute on the current element, named "Child name_Attribute name" (a numeric suffix is added if the name already exists), pointing at the child element attribute you clicked. When a formula or analysis reads the current element's data, it reaches the child element's data through this hidden attribute.

Each child element attribute gets exactly one hidden attribute: clicking it again later in expressions or variables reuses it, marked **Referenced**. After an edit is saved, if nothing in the formula or analysis references it anymore, the hidden attribute is deleted automatically, so they do not pile up. The **Include child elements** checkbox to the right of the Attributes title is on by default; uncheck it to search only the current element's own attributes. To narrow results by value type, category, and similar criteria, click the advanced search icon next to the search box, set conditions in the search drawer, and click **Search**.

:::note

- Formula attributes, String Builder attributes, and real-time analysis expressions support referencing child element attributes; panels do not yet.
- The element template that the owning element is created from must have **Allow extension** enabled, otherwise creating the hidden reference attribute fails.
- A real-time analysis that references child element attributes cannot be saved as an analysis template.

:::

### 3.2.10.6 Variables

A variable gives a name to an expression. When the same intermediate result appears in several expressions, define it once as a variable and reference it everywhere — expressions stay readable, and later adjustments only need one change.

Using "temperature rise" as an example:

- Click **New Variable** under the **Variables** group in the left panel and fill in a name and a value — the value is itself an expression, such as `${attributes['OilTemp']} - ${attributes['AmbientTemp']}`. After saving, `${var['TemperatureRise']}` is inserted at the cursor.
- You can also select a piece of text in the expression first and click **Save as Variable** in the action bar: the selection becomes the new variable's value, and the selection is replaced by `${var['VariableName']}`.
- Variable values are always numeric.

Variables are shared within the same **edit unit** — the group of expression fields that share one set of variables: the start and stop conditions of an event window live in the same dialog, so a variable defined once works in both; all output attribute rows of an analysis share one set; a formula attribute's variables belong to that formula alone. Variables are saved together with the analysis, panel, or attribute — the next time you open it, the **Variables** group in the left panel still shows them, and you can view, rename, delete, or keep referencing them. Renaming updates every expression that references the variable; before deleting, the system warns if anything still references it.

:::note Where variables are supported

- Data reference expressions of Formula attributes and String Builder attributes
- Real-time analysis: output attribute row expressions, event window start/stop conditions (including nested layers), state window state key expressions
- Panels: attribute expressions, and the expressions of state windows, event windows, and anomaly detection windows

Pre-filters, event filters, action rule conditions, and Advanced SQL do not support variables yet.
:::

### 3.2.10.7 Viewing Trends

Before writing an expression you often want to see what the attribute curves look like. Click the **Trend** icon in the top action bar and the same dialog switches to the trend page: pick attributes and view their historical curves right there, without leaving the dialog and re-picking attributes on the trend page. When you are done, click Back to return to the expression editor with everything you wrote intact.

The embedded trend page is a slimmed-down version for checking expressions: it leaves out entries like "Save as panel" and focuses on the data. All four entry points — formulas, String Builder, real-time analysis, and panels — support viewing trends this way.

### 3.2.10.8 Referencing Enumeration Set Values

When an attribute is bound to an [enumeration set](../13-libraries/01-enumeration-sets.md), an expression can reference an enumeration value by its member name instead of writing the underlying value. The reference is written as `enumSet['SetName']|enum['MemberName']` and is resolved to the member's underlying value when the expression is saved.

Take an enumeration set `DeviceState` whose members `Stopped`, `Running`, and `Fault` have the underlying values `0`, `1`, and `2`:

- `enumSet['DeviceState']|enum['Running']` resolves to `1`. The default form takes the underlying value.
- Append `.value` to take the underlying value explicitly (the same result as the default form), or `.label` to take the member's display name as a string.
- Reference a sub-value as `ParentName.MemberName`, for example `enumSet['DeviceState']|enum['Abnormal.Overload']`.

For example, the following start condition of an event window opens the window when the attribute `state` enters the running state:

```text
${attributes['state']} = enumSet['DeviceState']|enum['Running']
```

On save, the reference is replaced with the underlying value, which is equivalent to `${attributes['state']} = 1`. Compared with writing a numeric or string literal, referencing by member name lets typos be caught at save time: if the enumeration set does not exist, the member does not exist, or the field after the member is invalid, IDMP reports an error and rejects the save. With a string literal, TDengine TSDB compares an unrecognizable string as `0`, so the mistake goes unnoticed.

Enumeration set references can be used in Formula attribute expressions; the output attribute expressions, output timestamp expression, and output source filter of an analysis; the start/stop conditions of an event window; the state expressions of a state window; and the calculated columns of a KPI report. The calculated columns of a KPI report are evaluated as numbers, so only the default form and `.value` of a member with a numeric or `Boolean` underlying value are supported there; `.label` and references to members with a string underlying value yield no number in calculated columns, and the cells of that column are left blank. They are not supported in the following locations, where saving fails with an error: the trigger pre-filter, the event filter, the output result filter, the conditions of action rules, advanced SQL, and panel expressions, filter conditions, and window expressions.

:::note Notes on enumeration set references

- After the underlying value of a member is changed, saved expressions keep using the old value until they are saved again.
- `.label` is intended for output. When `.label` is compared with a numeric attribute, TDengine TSDB also evaluates it as `0`, and the result is not what is expected.
- After an enumeration set or member is renamed or deleted, expressions that reference it fail the next time they are resolved.
- `enumset` and `enum` are reserved words and can no longer be used as column names in expressions.

:::

## 3.2.11 Attribute Templates {#attribute-templates}

An **attribute template** defines a standard attribute — including its name, data type, unit of measure, and data reference binding — as part of an [element template](./01-elements.md#315-element-templates). When an element is created from the template, all of its attribute templates are instantiated automatically, with substitution strings resolved to the actual values for that element.

### 3.2.11.1 Creating an Attribute Template

1. In **Libraries**, open the element template you want to add attributes to.
2. Click the **Attribute Template** tab at the top of the template detail page.
3. Click **+** to open the attribute template creation form.
4. Fill in the attribute fields and configure the data reference binding (see below).

### 3.2.11.2 Attribute Template Fields

| Field | Description |
|---|---|
| **Name** | Attribute name; the same naming rules as attributes apply (see the naming rules in [Section 3.2.3.1](#3231-basic-fields)) |
| **Description** | Optional description |
| **Configuration** | Additional configuration flags (e.g., hidden, constant item) |
| **Categories** | Category labels |
| **Value Type** | Data type: Float, Int, Varchar, Bool, etc. |
| **Default Value** | Optional default value |
| **Default UOM** | The unit of measure used for storage |
| **Display UOM** | The unit of measure shown in the UI (may differ from the storage unit) |
| **Display Digits** | Number of decimal places shown in the UI |
| **Data Reference Type** | How the attribute is bound to TDengine TSDB data (see below) |
| **Data Reference Setting** | The resolved binding path, e.g., `TDengine/idmp_sample_utility/${KEYWORD1}/current` |
| **Limits Configuration** | Optional high/low alarm limit thresholds |
| **Forecast Configuration** | Optional forecast configuration |

### 3.2.11.3 Data Reference Binding

**Data Reference Type** determines how the attribute is connected to time-series data in TDengine TSDB:

| Data Reference Type | Use |
|---|---|
| **None** | No TSDB binding — the attribute stores only static or calculated values. |
| **Metric** | Binds the attribute to a time-series metric column in TDengine or an external data source. |
| **Static Value** | References a TDengine tag value or a metadata value from an external data source. |
| **Formula** | Calculates numeric values from other attributes of the same element using an expression. |
| **String Builder** | Combines strings from other attributes using string functions. |

After you select **Metric** or **Static Value**, configure the binding by specifying the source connection, database, table name (using substitution strings such as `${KEYWORD1}` so that each element binds to its own table), and column name. After you select **Formula** or **String Builder**, write an expression in the Expression Editor; attribute references in the expression are resolved after the element is instantiated. Using a TDengine connection as an example, the Data Reference Setting has the following form:

```text
TDengine/<database>/${KEYWORD1}/<column>
```

Click **Check** to verify that the binding resolves correctly.

Attribute templates also support MySQL, PostgreSQL, SQL Server, InfluxDB, and Oracle connections, with the same value selection options as regular attributes. Table and column names in a template can use substitution strings, which resolve to the specific element's reference after instantiation.

**Referencing attribute values in external TAG SQL**

For example, an element template has two attributes: `deviceCode` is a static string attribute with no data reference, and `region` is a tag read from an external database. Save `deviceCode` and its default value (for example, `PUMP-001`) first, then select the external connection and the **SQL** query mode for `region`:

1. In the SQL editor, enter `WHERE device_code =`, then add a space and leave the cursor after it.
2. Open the **Insert attribute** list in the editor toolbar, search for `deviceCode`, and select it.
3. The editor automatically inserts `${attributes['deviceCode']#value}`. If SQL text is selected, the placeholder replaces that selection. You can use the editor's undo command to restore the previous text.
4. Complete the ordering and row limit, then click **Check**. The complete example is:

```sql
SELECT region
FROM device_history
WHERE device_code = ${attributes['deviceCode']#value}
ORDER BY updated_at DESC, id DESC
LIMIT 1
```

The **Insert attribute** list is available in external TAG SQL editors for both elements and element templates, and it reads the saved attributes each time it is opened. You can reference string, numeric, and boolean attributes in the same element or template, including top-level attributes and their immediate child attributes. The list excludes the attribute being edited and shows reasons why some options are unavailable, such as a static attribute having no value or duplicate names at the same level. If the list is empty, save an eligible attribute first, then reopen the list.

For SQL Server, use `SELECT TOP (1) region ... ORDER BY updated_at DESC, id DESC` to return the latest record. Choose a timestamp column and a unique tie-breaking column from your source table so that the latest record is selected deterministically and only one value is returned. For Oracle TAG SQL, omit `LIMIT` and `FETCH`; for example, filter by a unique key to return one row.

Attribute names must match the saved names exactly. Static attributes and tags use `#value`, and metrics use `#last`. To reference an immediate child attribute, specify both the parent and child attribute names, for example `${attributes['device']|childAttributes['code']#value}`. IDMP binds these references as value parameters before executing the SQL.

- Use unquoted placeholders in `SELECT` projections or `WHERE` value expressions, including when referencing strings. IDMP binds each value using its attribute type. Parameters are unsupported in table names, column names, aliases, `JOIN ON`, `GROUP BY`, `HAVING`, `ORDER BY`, and `LIMIT`.
- **Static attributes** use saved default values during template checks. Element checks, initial reads, and subsequent automatic synchronization use the element's current values, including overrides of template defaults. After you save a change, the next automatic synchronization reads the parameters again. When automatic synchronization is disabled, parameters are not refreshed periodically.
- **Native TDengine TAGs** use the element's published TAG values when available. Both Tag-Ref and literal TAGs are supported. Tag-Ref follows its source TAG, while a literal TAG uses its own saved value. Template checks and initial publication can read from the bound source table. Substitution strings in source table names must resolve to concrete names. A locally auto-generated TAG with no usable source can use its configured default value.
- **External TAGs** use the published TAG value when available. During template checks or when an element has no published value, the referenced TAG's default value is used. To insert a TAG that uses the SQL query mode, the element must have a usable published binding or usable default value, and the template must have a usable default value. When a check uses a TAG default value, the page indicates that the actual value was not verified in this check. IDMP only reads the dependency value and does not recursively execute the referenced TAG SQL.
- **Metrics** use `#last` to read the latest non-null value on the timeline, for example `${attributes['currentTemperature']#last}`. Native metrics read from the bound source table. External metrics read the published virtual column when a usable one is available; during template checks or before publication, they read through TDengine using the source binding.
- The SQL template itself retains its placeholders. For example, two elements have `deviceCode` values of `PUMP-001` and `PUMP-002`; they share the same SQL configuration, and each filters data for the corresponding device when the SQL runs.
- References are limited to the same element or template. The attribute being edited, formulas, traits, lists, and objects cannot be referenced. If an attribute is renamed, update its name in the SQL reference.
- A check or initial read fails if a referenced attribute does not exist, its value cannot be obtained using the rules above, its type is unsupported, or a TDengine read fails. If periodic synchronization fails, the last successful value is retained.

These placeholders are value parameters in **SQL query mode**. They serve a different purpose from table-name substitution strings in "Table / column" mode. After changing the SQL or a static attribute, click **Check** again.

### 3.2.11.4 Child Attribute Templates

Attribute templates also support **child attribute templates**, which are managed in the **Child Attributes** collapsible panel of the attribute template create/edit form. The operations are the same as for element attributes (see [Section 3.2.9.1](#3291-managing-child-attributes)). Two kinds are supported:

- **General child attribute templates** — no data reference. When an element is instantiated, general child attributes are automatically materialized as tag columns on the element's virtual table.
- **Data-reference child attribute templates** — data references such as Formula can be configured, and the binding path may use substitution strings such as `${KEYWORD1}`.

Adding, editing, or removing child attributes on a template is synchronized to all elements using that template: newly added child attributes are automatically delivered and materialized on each element's virtual table, and removed ones are deleted from each element. On the element side, template-delivered child attributes are managed by the template (read-only); users can only add child attributes on custom attributes of the element.

## 3.2.12 KPI Attributes

A **KPI attribute** is a special aggregating attribute that continuously computes a source attribute (such as a Metric or Formula attribute) into a Key Performance Indicator (KPI) by an aggregation function and a statistical period. Unlike a regular attribute that holds a single measurement, one KPI attribute can contain multiple **sub-attributes**, each corresponding to one "aggregation function × statistical period" combination (e.g. "average / hourly", "sum / daily"). The system automatically creates the stream computation and the corresponding output table for the KPI attribute and maintains each sub-attribute's value in real time.

### 3.2.12.1 Scope

When creating a KPI attribute, first choose the source scope to aggregate from:

| Scope | Description |
| --- | --- |
| **Child Elements** | Aggregate from the source attributes of all child elements of this element (unavailable when the element has no children) |
| **This Element Only** | Compute only from this element's own source attributes |

### 3.2.12.2 Source Attribute

- When the scope is **Child Elements**, first select the child element's **attribute template**, then select the **source attribute** from that template.
- When the scope is **This Element Only**, select the **source attribute** directly from this element's attributes.

The source attribute's data reference type must be **Metric** or **Formula**; value types such as file, video, element reference, and KPI cannot be used as a KPI source.

### 3.2.12.3 KPI Definition

In the KPI Definition table, add one or more sub-attribute definitions, each containing:

| Field | Description |
| --- | --- |
| **Name** | The logical name of the sub-attribute (e.g. `avg_power`) |
| **Aggregation Function** | Aggregation method: AVG, MAX, MIN, SUM, COUNT, LAST, FIRST, HYPERLOGLOG, SPREAD, STDDEV, STDDEV_POP, VAR_POP, etc. |
| **Period** | Statistical period, multi-select: hourly, daily, weekly, monthly, quarterly. Each selected period produces one sub-attribute (e.g. an hourly and a daily sub-attribute for `avg_power`) |

### 3.2.12.4 Calculation Level

How the aggregation unfolds across the asset hierarchy:

| Level | Description |
| --- | --- |
| **From This Level** | Aggregate downward from the current element's level |
| **Top Level** | Aggregate downward from the top of the asset tree |
| **Only This Level** | This level only, without recursing into children |

### 3.2.12.5 Other Options

| Option | Description |
| --- | --- |
| **Prefill From** | Optional. When a start time is set, the system backfills historical data from that time to now; leave empty to skip backfill |
| **Display Value** | Optional. Which sub-attribute's value to show by default in panels and elsewhere |

### 3.2.12.6 Build State

After saving, the system creates the stream computation and output table, and the KPI attribute enters the build flow with the following states:

| State | Description |
| --- | --- |
| **Building** | Creating the stream and output table |
| **Active** | Build complete, computing normally |
| **Build Failed** | Build error; the rebuild can be retried |

> KPI attributes are the data source for the [KPI Report](../04-visualization/02-chart-types/19-kpi-report.md) panel. Select KPI sub-attributes as columns in a KPI Report to display each asset's KPI values by statistical period and compare them (MoM / YoY).
>
> A KPI attribute itself cannot be referenced directly in expressions, but its sub-attributes can be referenced in Formula attributes, String Builder attributes, panels, and [real-time analysis](../07-real-time-analysis/04-calculation.md#744-output-attributes) expressions, using the syntax `${attributes['ParentName']|childAttributes['ChildName']}` (click the sub-attribute node in the expression editor's attribute tree to insert it). Formula and panel scenarios require the KPI to have finished building; when combining a KPI sub-attribute reference with real-time attributes in a calculation, watch out for timestamp misalignment (see the FILL_FORWARD notes in [Section 3.2.2.3](#3223-formula)).

---

Attributes are the data plane of elements. At this point, it is clear what "exists" in the industrial ontology: elements provide the skeleton and attributes provide the data. Three things come next — how these values are interpreted, how conventions are aligned across devices, and how objects are connected:

- How units, upper and lower limits, and categories express business meaning: see [3.6.2 Data Contextualization](./06-information-services/02-data-contextualization.md);
- How to unify naming and measurement across devices and factories: see [3.6.3 Data Standardization](./06-information-services/03-data-standardization.md);
- How to establish links between attributes and between elements: see [3.3 Object Relations](./03-object-relations.md).
