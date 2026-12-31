---
title: Sample Data
sidebar_label: Sample Data
---

# 14.8.1 Sample Data

Sample Data lets you build a demonstration environment without connecting to physical equipment. TDengine IDMP creates elements, attributes, and panels from a scenario's JSON configuration and writes simulated or CSV-based time-series data to TDengine TSDB. A scenario can also include element relationships, process recipes, and batch analysis panels.

Open **Admin Console → Sample Data** to manage scenarios. Before loading a scenario, make sure IDMP has a working TDengine connection.

## 14.8.1.1 Usage Instructions

Load a built-in scenario or download a running scenario, edit its configuration, and upload a copy. Installation packages and Docker images no longer include the standalone `tda-generator-command.jar` CLI.

### 14.8.1.1.1 Load and download a scenario

1. Under **Select a scenario**, open the menu on a scenario card, select **Load**, and confirm. Wait for the task to finish, then check the elements, attributes, and panels in Explorer.
2. If the scenario includes process recipes, open **Libraries → Process Recipes** and check each recipe's name, base event template, and batch level. For detailed steps, see [Batch Analysis Workbench](../../06-events/09-batch-analysis.md).
3. Under **Sample Scenarios Loaded**, open the scenario menu and select **Download**. Extract the ZIP file and check the JSON file, cover image, and any CSV files the scenario uses. To verify that a recipe was included, find its name in `processRecipes`.

Download the scenario before unloading it. For a loaded scenario, IDMP captures the current elements, panels, analyses, and related configuration. After unloading, IDMP uses the saved scenario configuration and can no longer retrieve edits from removed elements. Use a database backup if you need to preserve the database itself. Review connection details and business data before sharing the package.

### 14.8.1.1.2 Rename and upload a copy

To reuse the original element tree and database in the same environment, verify the download and unload the original scenario first. Changing the scenario name leaves the root element and database names unchanged. To run both copies at once, assign distinct root element and database names to the copy and update their references.

1. Change `info.name` in the extracted JSON to a unique name, such as `Reactor Batch Analysis Copy`. Keep `info.file` unchanged if the filename stays the same.
2. Click **Add New Sample Data** and select the files described below. Selecting another JSON file or image replaces the previous selection, even when the filenames match.
3. Check **File Encoding** and click **Save**. Under **Select a scenario**, find the new scenario, select **Load**, and confirm.
4. When loading finishes, verify the base event template, level order, batch marker, and attributes of each recipe. Open the batch panel and check its events, chart data, and stage windows.

| Upload field | Requirements |
| --- | --- |
| JSON File | Select one `.json` file. Its filename must exactly match `info.file`. |
| Image File | Select one cover image in PNG, JPG, JPEG, GIF, or WebP format. |
| CSV File(s) | Select the files referenced by the configuration. This field accepts `.csv`, `.csv.gz`, `.gz`, and `.zip` archives containing CSV files. Extract the complete scenario ZIP first and select each part separately. |

IDMP detects the file encoding by default. An explicit encoding applies to both the JSON file and all uncompressed CSV files in the upload. CSV files inside archives must use UTF-8.

### 14.8.1.1.3 Unload a scenario and check retained recipes

Select **Unload** from the scenario card menu and confirm. IDMP removes the elements created by the scenario and their associated data, then drops the sample databases. Use dedicated databases for sample scenarios and keep production data separate.

| Recipe origin | After unloading the original scenario | When loading the downloaded copy |
| --- | --- | --- |
| Created by the original scenario, never edited or reused by another scenario | Removed | IDMP recreates the recipe with a new ID. |
| Created manually or already present before loading | Retained | IDMP reuses the recipe if its name and definition match. |
| Edited, renamed, or reused by another scenario after loading | Retained | IDMP looks up the packaged name. It creates a missing recipe and rejects a conflicting definition under the same name. |

Record which recipes remain after unloading. Compare that list with the list after reloading to distinguish a newly created recipe from one that IDMP reused.

## 14.8.1.2 Configuration Guide (JSON)

Use the JSON file from a downloaded scenario as a starting point. Keep the templates, analyses, and data files that the scenario references.

### 14.8.1.2.1 Overall Structure

```json
{
  "info": {},
  "datasource": {},
  "databases": [],
  "enumerations": [],
  "templates": [],
  "trees": {},
  "relationships": [],
  "eventTemplates": [],
  "processRecipes": [],
  "events": []
}
```

This outline shows the top-level fields. Use `templates` and `trees` to define element templates and the element tree. Optional fields include `relationships` for links between elements, `eventTemplates` and `processRecipes` for event templates and process recipes, and `events` for events referenced by panels. A download can also include `timeEncoding` for relative timestamps.

### 14.8.1.2.2 info - Sample Data Scenario Information

The `info` object identifies the scenario and specifies its configuration file and cover image.

```json
{
  "id": "smart_meters",
  "name": "Smart Meters",
  "description": "Smart meter sample scenario",
  "file": "init.json",
  "image": "smart_meters.jpg"
}
```

- `id` is the required scenario identifier. A copy can keep the original value.
- `name` is required and must be unique in the sample data list.
- `description` is an optional description of the scenario.
- `file` is the required JSON filename, including its extension.
- `image` specifies the cover image filename. If omitted, IDMP uses the uploaded image filename.

### 14.8.1.2.3 datasource — TDengine Connection

When uploading a scenario in the Admin Console, you can omit `datasource` entirely. Before loading the scenario, check that the first TDengine connection configured in the target environment is available. IDMP uses that connection and excludes its password and token from scenario downloads.

```json
{
  "db": {
    "host": "127.0.0.1",
    "port": 6041,
    "user": "root",
    "password": "taosdata"
  },
  "max_active": 20,
  "min_idle": 3,
  "max_lifetime": 1800000,
  "idle_timeout": 600000,
  "keep_alive_time": 30000,
  "connection_timeout": 30000,
  "validation_timeout": 5000,
  "validation_query": "SELECT 1"
}
```

- `db` holds the TDengine connection details. The Admin Console fills in the local connection settings at load time.
- max_active: Maximum active connections in pool
- min_idle: Minimum idle connections in pool
- Other parameters refer to TDengine JDBC connection pool documentation

### 14.8.1.2.4 databases — Database Definition

```json
{
  "name": "idmp_sample_utility",
  "drop": "yes",
  "vgroups": 1,
  "precision": "ms",
  "replica": 1,
  "duration": "10d",
  "keep": 3650
}
```

- name: Database name
- drop: Whether to drop existing database (recommended for testing only)
- vgroups: Initial number of vgroups
- precision: Timestamp precision (default: ms)
- replica: Replication factor (default: 1)
- duration: Data file storage duration (default: 10d)
- keep: Data retention days (default: 3650)
- Other parameters refer to TDengine database creation documentation

### 14.8.1.2.5 enumerations - Enumeration Type Definition

Enumeration types are used for attributes whose values come from a finite set. Enumeration types declared in the `enumerations` section are automatically imported into the system before element templates and element attributes are created. If an enumeration type with the same name already exists but is missing some values, the missing values are automatically added during loading.

```json
[
  {
    "name": "Device Status",
    "code": "device_status",
    "description": "Device operating status",
    "valueType": "Varchar",
    "valueLength": 64,
    "values": [
      {
        "name": "Running",
        "value": "1",
        "description": "Device is running"
      },
      {
        "name": "Stopped",
        "value": "2",
        "description": "Device is stopped"
      },
      {
        "name": "Fault",
        "value": "3",
        "description": "Device fault",
        "subValues": [
          {
            "name": "Hardware Fault",
            "value": "3.1",
            "description": "Hardware-related fault"
          },
          {
            "name": "Software Fault",
            "value": "3.2",
            "description": "Software-related fault"
          }
        ]
      }
    ]
  }
]
```

- name: Enumeration type name (must be unique)
- code: Enumeration type code (defaults to `enum`)
- description: Enumeration type description
- valueType: Data type of enumeration values, such as `Varchar`, `Int`, etc. (defaults to `Varchar`)
- valueLength: Length of enumeration values (defaults to 64)
- values: List of enumeration values
  - name: Enumeration value name
  - value: Actual enumeration value
  - description: Enumeration value description
  - subValues: Sub-value list, supports multi-level nesting for hierarchical relationships

#### Referencing Enumeration Types in Attributes

When an element template attribute or element attribute needs to use an enumeration type, set `type` to `Enumeration` and reference the enumeration value via `defaultValue` using the name path format:

```json
{
  "name": "Status",
  "type": "Enumeration",
  "defaultValue": "Device Status.Running"
}
```

- `defaultValue` format is `EnumerationTypeName.EnumerationValueNamePath`
- For hierarchical enumeration values, the name path is joined with dots, e.g., `Device Status.Fault.Hardware Fault`
- During loading, the system automatically resolves the name path to internal IDs — no manual ID specification is needed
- If an enumeration type with the same name already exists but is missing the referenced value, the value is automatically added during loading

### 14.8.1.2.6 templates - Element Template Configuration

Template configuration includes two parts: 1. general information such as the name, naming rule, and location; 2. the property list defined in `super_tables`, including generated data settings, CSV data source settings, and the definitions of `metric` and `tag`. Metrics can also define data generation functions.

```json
{
  "name": "Smart Meter",
  "leaf": true,
  "namingPattern": "${KEYWORD1}",
  "keywordsDesc": {
    "KEYWORD1": "child table name"
  },
  "location": {
    "altitude": {
      "min": -10985,
      "max": 10000
    },
    "latitude": {
      "min": -90,
      "max": 90
    },
    "longitude": {
      "min": -180,
      "max": 180
    }
  },
  "super_tables": [
    {
      "name": "electricity_meters",
      "start_timestamp": "2026-07-11 08:00:00+08:00",
      "time_step": 600000,
      "non_stop_mode": false,
      "insert_rows": 1440,
      "batch_insert_num": 500,
      "insert_interval": 0,
      "history_window": {
        "start_timestamp": "2026-07-05 08:00:00+08:00",
        "duration": "2d"
      },
      "metrics": [
        {
          "name": "current",
          "title": "Current",
          "description": "Current information",
          "type": "Float",
          "tdType": "metric",
          "uomClass": "Current",
          "uom": "A",
          "displayDigits": 2,
          "fun": "4*sin(x)+random(2)+4"
        }
      ],
      "tags": [
        {
          "name": "location",
          "title": "Address",
          "description": "Address information",
          "namingPattern": "${KEYWORD1}",
          "type": "Varchar",
          "length": 50,
          "location": {
            "altitude": {
              "min": -10985,
              "max": 10000
            },
            "latitude": {
              "min": -90,
              "max": 90
            },
            "longitude": {
              "min": -180,
              "max": 180
            }
          },
          "tdType": "tag",
          "tree": true
        }
      ]
    }
  ]
}
```

- name: Template name (must be unique)
- leaf: Whether this is a leaf node template (true for leaf, false for path)
- namingPattern: Naming rule
- keywordsDesc: Keyword description for naming
- location: Location attribute range (altitude, latitude, longitude)
- super_tables: Super table configuration list
  - name: Super table name
  - start_timestamp: Data start timestamp (string; null = 4 days ago). Supports timezone offsets (e.g. `2025-06-10 20:00:00.000+08:00`, `2025-06-10T20:00:00.000Z`); parses as system default timezone if no offset is present.
  - time_step: Time step in milliseconds
  - non_stop_mode: false = fixed rows; true = continuous real-time simulation; combined with a `csv` block it enables CSV historical data replay, see [14.8.1.2.7 CSV Data Source Configuration](#148127-csv---csv-data-source-configuration)
  - insert_rows: Total rows to insert
  - batch_insert_num: Rows per batch
  - insert_interval: Interval between batches (ms; 0 = no delay)
  - history_window: Optional; backfills a historical time range before the main write phase. See [history_window - Historical Data Window](#history_window---historical-data-window).
  - metrics: List of metric attributes
    - name: Metric name
    - title: Metric title
    - description: Metric description
    - type: Data type (Float, Double, Int, BigInt, Varchar, and other TDengine supported types)
    - tdType: Field role — metric for measurements, tag for tags
    - uomClass: Unit category
    - uom: Unit name
    - displayDigits: Decimal places displayed
    - fun: Data generation function; supports basic math and random(); x represents the time variable
  - tags: List of tag attributes (same structure as metrics)

### 14.8.1.2.7 csv - CSV Data Source Configuration

When data for a super table should be loaded from an existing CSV file instead of generated by formulas, add a `csv` block under that `super_tables` entry. CSV mode only changes the data source; `metrics`, `tags`, and `trees` are still defined in the same way.

```json
{
  "name": "vehicles",
  "csv": {
    "file": "csv/vehicles.csv",
    "timestamp_column": "ts",
    "sub_table_column": "sub_table_name"
  },
  "metrics": [
    {
      "name": "speed",
      "title": "Speed",
      "description": "Speed information",
      "type": "SmallInt",
      "tdType": "metric"
    }
  ]
}
```

- file: CSV file path. Absolute and relative paths are supported. If omitted, the default path is `<super_table_name>.csv`.
- timestamp_column: Timestamp column name. The default value is `ts`. Values in this column are written directly as row timestamps. Not required in historical data replay mode, where this column is ignored.
- sub_table_column: Required. This column provides the target sub-table name, and it must exist in the CSV header.
- The CSV header must contain `timestamp_column` (optional in replay mode), `sub_table_column`, and one column for each `metrics.name`. Extra columns are allowed, but the current import pipeline does not use them.
- In one-shot import mode (`non_stop_mode` omitted or `false`), `start_timestamp`, `time_step`, `insert_rows`, `batch_insert_num`, and `insert_interval` are no longer required. Imported timestamps and row counts come directly from the CSV content.
- Setting `non_stop_mode` to `true` enables CSV historical data replay mode, which continuously simulates real-time data based on the CSV content. See below.

#### CSV Historical Data Replay

By default, a CSV data source is imported once: each row is written with its original timestamp from the `timestamp_column`, and no new data is produced after the import completes. To continuously simulate real-time data based on the historical values in a CSV file, set `non_stop_mode` to `true` on the super table to enable historical data replay mode:

```json
{
  "name": "meters",
  "time_step": 60000,
  "non_stop_mode": true,
  "csv": {
    "file": "csv/meters.csv",
    "sub_table_column": "sub_table_name"
  },
  "metrics": [
    {
      "name": "current",
      "title": "Current",
      "description": "Current information",
      "type": "Float",
      "tdType": "metric"
    }
  ]
}
```

How replay mode differs from one-shot import:

- Metric values are read in a loop: the system reads the CSV row by row and starts over from the beginning after reaching the end, without ever stopping.
- Timestamps are generated by the system: instead of reading the CSV timestamp column, row timestamps start from `start_timestamp` (defaults to 4 days ago) and advance by `time_step` (in milliseconds, defaults to 1000) per row, so the CSV file does not need a timestamp column.
- Historical backfill plus real-time writes: rows whose timestamps lag behind the current time are backfilled quickly; once the replay catches up with the current time, it keeps writing at the pace of `time_step`, simulating data produced in real time.

Constraints and runtime behavior:

- All replay-enabled CSV super tables must belong to the same database.
- Replay super tables can be mixed with one-shot import CSV super tables in the same configuration. The system finishes all one-shot imports first, then starts the replay.
- While the replay is running, the sample stays in the data generation state and can be paused and resumed on the Sample Data page. On resume, the system reads the timestamp of the last replayed row from the database and continues the replay from that point, without duplicates or gaps.
- Unloading the sample scenario automatically terminates the replay process.
- To quickly backfill a recent historical range before the main replay starts, configure `history_window` on the same super table. See the next section.

#### history_window - Historical Data Window

`history_window` is an optional block under `super_tables`. It backfills a slice of historical time-series data (Phase 0) before the main write phase (Phase 1). Rows written during the history phase **do not** count toward `insert_rows`.

```json
{
  "name": "public_point",
  "start_timestamp": "2026-07-11 08:00:00+08:00",
  "time_step": 60000,
  "non_stop_mode": true,
  "history_window": {
    "start_timestamp": "2026-07-05 08:00:00+08:00",
    "duration": "2d"
  },
  "csv": {
    "file": "csv/public_point.csv",
    "sub_table_column": "sub_table_name"
  },
  "metrics": []
}
```

#### Fields

- `start_timestamp`: Start of the history backfill window. Same format as the super-table-level `start_timestamp` (timezone offsets supported; omitted or `null` defaults to four days before the current time).
- `duration`: **Required.** Length of the history window. Compact forms are supported: `30m`, `24h`, `6d`, `2w`, and so on.

The window is left-closed and right-open: `[start_timestamp, start_timestamp + duration)`. In the example above, history covers six days from 2026-07-05 08:00:00; the instant 2026-07-11 08:00:00 is excluded.

#### Execution order and row count

1. **Phase 0 (history)**: Runs first when the window is valid and overlap short-circuit does not apply (see below).
2. **Phase 1 (main)**: Then runs using the super-table `start_timestamp`, `insert_rows`, `non_stop_mode`, and other existing settings.

History row count is `duration ÷ time_step` (integer division). It is independent of `insert_rows`.

#### Overlap handling

Let `history_end = history_window.start_timestamp + duration`. If `history_end >` the super-table `start_timestamp`, the windows overlap:

- The separate history phase is **not** run, and no standalone history taosgen config is generated.
- The main write / CSV replay start becomes `min(history_window.start_timestamp, start_timestamp)`, so writing continues from the earlier of the two.

When `history_end == start_timestamp`, there is no overlap and the history phase still runs on its own.

#### Behavior by data source

| Data source | `non_stop_mode` | History phase behavior |
| ----------- | --------------- | ---------------------- |
| Formula generation (no `csv`) | Any | Generate metric values from `history_window.start_timestamp`, advancing by `time_step` |
| CSV one-shot import | `false` | Import CSV rows whose `timestamp_column` falls in the history window, **using the original CSV timestamps** |
| CSV replay | `true` | **Loop** metric values from the CSV; timestamps start at `history_window.start_timestamp` and advance by `time_step` (same as main replay; the CSV time column is not used) |

:::tip
For CSV replay super tables (`non_stop_mode: true`), `history_window.start_timestamp` sets where historical backfill begins on the timeline, not the timestamps stored in the source CSV. This is useful when the CSV contains older timestamps but the demo should align with a recent time range.
:::

#### Resume behavior

When a sample resumes from a checkpoint or after pause, the `history_window` phase is **not** run again. Only the main phase continues (including CSV replay), consistent with current production behavior.

#### Runtime order (with CSV)

When history windows and CSV replay coexist in one configuration, the system runs all history imports first (including each table's `history_window`), then all one-shot CSV imports, and finally starts CSV replay processes.

### 14.8.1.2.8 trees - Element Tree and Child Table Generation

```json
{
  "value": "Public Utility",
  "visible": "true",
  "children": [
    {
      "template": "location-1-smart_meters",
      "values": "Beijing",
      "children": [
        {
          "template": "location-2-smart_meters",
          "values": "Haidian",
          "children": [
            {
              "template": "Smart Meter",
              "values": "em[1,5]"
            }
          ]
        }
      ]
    }
  ]
}
```

- visible: Whether the root node is visible
- template: Template name (must match one defined in templates)
- values: Assigns values to naming keywords; supports ranges like em[1,5] → em1 to em5
- children: Child node list

This section:

- Builds the element tree
- Automatically creates sub-tables
- Automatically binds TAG values

#### Element relationships

Define links between elements in the top-level `relationships` array. Each endpoint, `from` or `to`, is an array of literal element names relative to the scenario root. Omit the root name. An empty array `[]` refers to a visible root. If the root is hidden, start with the first actual element and supply at least one name.

This example assumes that both North and South contain a pump named Pump. The `type` field names a relationship enumeration and `value` names an entry in it. Define outgoing and incoming values as an adjacent pair and specify the outgoing link once.

```json
{
  "enumerations": [
    {
      "name": "Water Supply",
      "code": "water_supply",
      "valueType": "Relationship",
      "values": [
        { "name": "Supplies", "value": "1", "relationshipDirection": "OUTGOING" },
        { "name": "Supplied by", "value": "2", "relationshipDirection": "INCOMING" }
      ]
    }
  ],
  "relationships": [
    { "from": ["North", "Pump"], "to": ["South", "Pump"], "type": "Water Supply", "value": "Supplies" }
  ]
}
```

### 14.8.1.2.9 panels / analyses - Element Name References in Panels and Analyses

Beyond the data model, sample data can also preload panels, dashboards, and analyses, defined with the `panels`, `dashboards`, and `analyses` fields under a template entry in `templates` or under a tree node in `trees`.

During loading, IDMP resolves element and template references to IDs in the target environment. Use a short element name if it is unique in the scenario. For duplicate names, use a full path starting with `/`.

- Use an element name or path in `rootElementId` and `elementTemplate.rootElement`. Use a template name in `elementTemplate.id` and `otherElementTemplateId`.
- In `attributeExpression`, `expression`, and `filter`, use `<element name>|attributes['<attribute name>']` to reference an attribute of another element.
- IDMP replaces `#ELEMENT_NAME` in `name` and `fileName` with the owning element's name.

```json
{
  "analyses": [
    {
      "name": "Vehicle statistics",
      "elementTemplate": {
        "id": "Vehicle",
        "rootElement": "Vehicle Scenario"
      },
      "rootElementId": "Vehicle Scenario"
    }
  ]
}
```

Include a visible scenario root in a full path and omit a hidden root. Encode each name separately. Use `%20` for a space, `%2F` for a slash within a name, and `%25` for a percent sign. Keep the `/` separators between names. When editing a download, preserve the generated paths and escaping.

#### Panel events and batch references

The top-level `events` array stores events referenced by panels. This excerpt shows how an event refers to elements, an analysis, and a template under the visible root Plant. Keep the other event fields in the downloaded file, including timestamps and results.

```json
{
  "events": [
    {
      "id": 101,
      "name": "North pump running",
      "elementId": "/Plant/North/Pump",
      "relatedElementIds": ["/Plant/South/Pump"],
      "analysisId": "Run Monitor",
      "templateId": "Run Event"
    }
  ]
}
```

| Field | Value |
| --- | --- |
| `events[].id` | An integer unique within the package. Panel `eventIds` and batch `analysisState.batches[].events[].eventId` refer to this number. |
| `elementId`, `relatedElementIds` | The owning element's name or full path and an array of related element names or paths, respectively. Use these fields directly. |
| `analysisId`, `templateId` | The name of the analysis on the owning element and the event template name, respectively. |

For batch events imported from CSV, keep `"analysisId": "analysis-manu-demo"` and the event template name in `templateId`. IDMP binds the events to an internal analysis on the target element and restores the batch number, stage, and other attributes by template attribute name. You do not need to create a real-time analysis with that name.

For example, a panel with `"eventIds": [101]` and a batch entry with `"eventId": 101` both refer to the event above. IDMP assigns a new event ID at load time and updates the references. Keep the number when renaming an event. If the number changes, update every reference. Adding an unreferenced entry to `events` alone does not import that event.

A scenario download retains only events and relationships that IDMP can resolve within the scenario. When exporting elements as a ZIP file through **Admin Console → Import/Export**, an error can indicate that an event belongs to an element outside the selection. Include that element or remove the panel's reference to the event and export again.

#### Relative Encoding of Time Fields

To allow a downloaded sample to be loaded at a different time while preserving the original intervals between time-series data, events, and panel windows, fixed absolute times in the downloaded configuration are converted to relative-time objects and a `timeEncoding` marker is added at the root. Before any generator starts, the load operation resolves and persists the time anchor, then restores the relative values to the absolute runtime representation.

```json
{
  "timeEncoding": {
    "version": 2
  },
  "events": [
    {
      "eventTime": {
        "offsetMs": 547738350,
        "anchorTable": "db_chemical_demo.stb_reactor"
      },
      "startTime": {
        "offsetMs": 79980000,
        "anchorTable": "db_chemical_demo.stb_reactor"
      },
      "endTime": {
        "durationMs": 10800000
      }
    }
  ],
  "panels": [
    {
      "profileWindows": [
        {
          "window": {
            "startOffsetMs": 3600000,
            "durationMs": 1800000,
            "anchorTable": "db_chemical_demo.stb_reactor"
          }
        }
      ]
    }
  ]
}
```

- `offsetMs`: Millisecond offset from the time anchor. On reload, the absolute time is the current load anchor plus `offsetMs`.
- `durationMs`: Duration of a time range. For example, when both `startTime` and `endTime` are present, `endTime.durationMs` is the interval between them.
- `startOffsetMs`: Start offset for an array-based time range. An original `[start, end]` value is represented by `startOffsetMs` and `durationMs`.
- `anchorTable`: Super-table identity used by version 2, in `database.super_table` format. The time value moves with that super table's `start_timestamp`.
- `timeEncoding.version`: Version 1 uses one shared sample-data anchor for all encoded times. Version 2 uses table-relative offsets and associates each encoded time with a super table through `anchorTable`. The unit is milliseconds when omitted.
- `timeEncoding.anchorTables`: Optional for version 1. It records the super tables whose data actually participated in calculating the shared T₀ anchor. On reload, only the frozen start times of these tables are used to restore T₀, so an empty or newly added table does not change the time base.

For example, the shared-anchor form can include the tables that participated in calculating the anchor:

```json
{
  "timeEncoding": {
    "version": 1,
    "anchorTables": [
      "db_chemical_demo.stb_reactor",
      "db_chemical_demo.stb_power"
    ]
  }
}
```

Version 2 uses table-relative offsets. `timeEncoding` declares the encoding mode, while each time object's `anchorTable` together with `offsetMs` (or `startOffsetMs`) carries the actual offset. Events and panel times can therefore be restored against their own super tables even when those tables have different start times. The internal offsets of table start times from the common base are persisted in the load task's time checkpoint and do not need to be included in the downloaded configuration.

Relative encoding applies to `eventTime`, paired `startTime` / `endTime`, `fromText` / `toText`, `fillHistoryStartTime`, `window`, `initialWindow`, `windows`, and `window` values nested under `profileWindows`. Dynamic expressions such as `now` remain unchanged. Each load may produce different absolute times, but the intervals between encoded fields remain unchanged.

For backward compatibility, numeric timestamps in configurations without `timeEncoding` are still interpreted as absolute times. A legacy `history_window` can still be loaded. During download, the system first converts the related times to relative encoding and then removes `history_window` from the downloaded configuration, so that historical backfill phase is not run after the configuration is loaded again.

For each batch, IDMP determines the time origin from the supertables of the elements that own its events. Version 2 uses `batchKey` to match the batch to its `stageWindows` in top-level and nested columns. If multiple tables have the same time anchor and main write start time, their windows can move together. If the batch is empty, an event owner cannot be resolved, or the origins disagree, the batch and stage windows retain their absolute timestamps. IDMP does not substitute the panel owner's time origin. Individual events with a known origin still follow their own tables.

### 14.8.1.2.10 Event templates, process recipes, and batch charts

Merge the following fields into the top level of a scenario file. The example defines an event template and a two-level recipe. Batch ID identifies the batch, and Unit groups events within it.

```json
{
  "eventTemplates": [
    {
      "name": "Production Batch",
      "allowExtension": true,
      "attributes": [
        { "name": "Batch ID", "valueType": "Varchar", "valueLength": 64 },
        { "name": "Unit", "valueType": "Varchar", "valueLength": 64 }
      ]
    }
  ],
  "processRecipes": [
    {
      "name": "Production Recipe",
      "baseTemplate": "Production Batch",
      "levels": [
        { "attributeId": "Batch ID", "levelType": "BATCH" },
        { "attributeId": "Unit", "levelType": "UNIT" }
      ]
    }
  ]
}
```

- Use `eventTemplates` to define event templates and attributes. Enable **Allow Extension** to make a custom base template selectable in the recipe editor. For inheritance, define parents first and list their names in the child's `baseTemplates`. IDMP does not add missing attributes to an existing template with the same name. Check its parents, attribute names, and types before loading.
- Set `baseTemplate` to the base event template name. Each `levels[].attributeId` names an attribute of that template. If a level has a specific event template, set `template` to its name.
- List `levels` from top to bottom. Exactly one `BATCH` must appear in the first or second row. An optional `ORDER` can precede it. A `UNIT` must follow it. Additional levels can be `OPERATION` and then `PHASE`, in order. Only rows after `PHASE` can omit the level type.

When you download a loaded scenario, IDMP uses the load record to determine which recipes the scenario owns. It exports the current definitions of those recipes. For recipes that the scenario reused or that a user later edited, the package keeps the original scenario definitions and omits subsequent user edits. Recipes you create manually are not included automatically, even if they use the same event template. To include one, add its definition to `processRecipes` in the downloaded JSON and include the required event templates as shown above.

For older scenarios whose load records lack ownership information, IDMP also matches recipes through batch panels, workbench charts, and event templates. Review the recipes and workbench settings in `processRecipes` before sharing the package. The package omits recipe event filters (`filters` and `filterTree`). Reusing an existing recipe preserves its filters.

#### Elements and attributes in batch charts

Set `analysisState.recipe` on a batch panel to the recipe name. A recipe can include its workbench configuration in `workbenchTemplate`. In either configuration, each entry in `columns[].charts[]` uses `elementId` to identify a scenario element and `attributeId` to identify an attribute on that element.

This excerpt shows the reference fields of one chart. If the pump in North has a Temperature attribute under both Process and Environment, use an attribute path to select the process temperature.

```json
{
  "elementId": "/Plant/North/Pump",
  "attributeId": "/Process/Temperature"
}
```

Start the attribute path at the top of the attribute tree. Omit the element path. A short attribute name is sufficient if it is unique on that element. The same element reference rules apply to nested columns and `binding.anchorElementId`.

If loading reports a conflicting recipe, compare the base template, description, categories, level order, level types, attributes, and bound templates. To keep both definitions, rename the recipe in the package and update its references in the batch panels.

### 14.8.1.2.11 Full Example

<details>
<summary>Expand to view the complete JSON example</summary>

```json
{
  "info": {
    "id": "smart_meters",
    "name": "Utilities",
    "description": "A smart metering monitoring system that collects real-time data from electricity and water meters to enable precise energy management and anomaly detection.",
    "file": "smart_meters-en.json",
    "image": "smart_meters.png"
  },
  "datasource": {
    "db": {
      "host": "127.0.0.1",
      "port": 6041,
      "user": "root",
      "password": "taosdata",
      "version": "3.3.6.0",
      "useTokenForAuth": false,
      "enableSsl": false
    },
    "max_active": 10,
    "min_idle": 3,
    "max_lifetime": 1800000,
    "idle_timeout": 600000,
    "keep_alive_time": 30000,
    "connection_timeout": 30000,
    "validation_timeout": 5000,
    "validation_query": "SELECT 1"
  },
  "databases": [
    {
      "name": "idmp_sample_utility",
      "drop": "yes",
      "buffer": 10,
      "cachesize": "",
      "cachemodel": "'none'",
      "comp": null,
      "duration": "10d",
      "wal_fsync_period": 3000,
      "maxrows": 4096,
      "minrows": 100,
      "stt_trigger": 2,
      "keep": "3650d,3650d,3650d",
      "pages": 256,
      "pagesize": 4,
      "precision": "ms",
      "replica": 1,
      "vgroups": 1,
      "single_stable": 0,
      "table_prefix": 0,
      "table_suffix": 0,
      "tsdb_pagesize": 4,
      "wal_retention_period": 3600,
      "wal_retention_size": 0,
      "keep_time_offset": 0,
      "compact_interval": "0d",
      "compact_time_range": "0d,0d",
      "compact_time_offset": "0h",
      "dnodes": ""
    }
  ],
  "enumerations": [
    {
      "name": "Meter Status",
      "code": "meter_status",
      "description": "Meter operating status",
      "valueType": "Varchar",
      "valueLength": 64,
      "values": [
        {
          "name": "Normal",
          "value": "0",
          "description": "Normal operation"
        },
        {
          "name": "Abnormal",
          "value": "1",
          "description": "Operating abnormally"
        }
      ]
    }
  ],
  "templates": [
    {
      "name": "Electricity meter",
      "description": "This is electricity meter information",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "child table name"
      },
      "location": {
        "altitude": {
          "min": -10985,
          "max": 10000
        },
        "latitude": {
          "min": -90,
          "max": 90
        },
        "longitude": {
          "min": -180,
          "max": 180
        }
      },
      "leaf": true,
      "super_tables": [
        {
          "name": "electricity_meters",
          "start_timestamp": null,
          "time_step": 600000,
          "non_stop_mode": false,
          "slice_size": 10,
          "insert_rows": 1440,
          "batch_insert_num": 500,
          "insert_interval": 0,
          "metrics": [
            {
              "name": "current",
              "title": "Current",
              "description": "current info",
              "type": "Float",
              "tdType": "metric",
              "uomClass": "Electric Current",
              "uom": "A",
              "displayDigits": 2,
              "fun": "4*sin(x)+random(2)+4"
            },
            {
              "name": "voltage",
              "title": "Voltage",
              "description": "voltage info",
              "type": "Int",
              "tdType": "metric",
              "uomClass": "Electric Potential",
              "uom": "V",
              "fun": "10*sin(x)+10*random(4)+200"
            },
            {
              "name": "power",
              "title": "Power",
              "description": "power info",
              "type": "Float",
              "tdType": "metric",
              "uomClass": "Power",
              "uom": "W",
              "defaultValue": 100
            },
            {
              "name": "phase",
              "title": "Phase",
              "description": "phase info",
              "type": "Float",
              "tdType": "metric",
              "displayDigits": 2,
              "traits": [
                {
                  "traitType": "Limits",
                  "traitLimitsType": "Minimum",
                  "defaultValue": "0"
                },
                {
                  "traitType": "Limits",
                  "traitLimitsType": "Maximum",
                  "defaultValue": "1"
                }
              ]
            },
            {
              "name": "status",
              "title": "Status",
              "description": "Meter operating status",
              "type": "Enumeration",
              "tdType": "metric",
              "defaultValue": "Meter Status.Normal"
            }
          ],
          "tags": [
            {
              "name": "location",
              "title": "Location",
              "description": "location info",
              "namingPattern": "${KEYWORD1}",
              "type": "Varchar",
              "length": 50,
              "location": {
                "altitude": {
                  "min": -10985,
                  "max": 10000
                },
                "latitude": {
                  "min": -90,
                  "max": 90
                },
                "longitude": {
                  "min": -180,
                  "max": 180
                }
              },
              "tdType": "tag",
              "tree": true
            },
            {
              "name": "unit",
              "title": "Unit",
              "description": "Unit information",
              "type": "tinyint",
              "tdType": "tag"
            },
            {
              "name": "floor",
              "title": "Floor",
              "description": "Floor information",
              "type": "tinyint",
              "tdType": "tag"
            },
            {
              "name": "device_id",
              "title": "Device ID",
              "description": "Device ID information",
              "type": "Nchar",
              "length": 20,
              "tdType": "tag"
            }
          ]
        }
      ]
    },
    {
      "name": "Water meter",
      "description": "This is water meter information",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "child table name"
      },
      "location": {
        "altitude": {
          "min": -10985,
          "max": 10000
        },
        "latitude": {
          "min": -90,
          "max": 90
        },
        "longitude": {
          "min": -180,
          "max": 180
        }
      },
      "leaf": true,
      "super_tables": [
        {
          "name": "water_meters_01",
          "start_timestamp": "2025-06-10 20:00:00.000+08:00",
          "time_step": 600000,
          "non_stop_mode": false,
          "slice_size": 10,
          "insert_rows": 1440,
          "batch_insert_num": 500,
          "insert_interval": 0,
          "metrics": [
            {
              "name": "rate",
              "title": "Flow rate",
              "description": "rate info",
              "type": "Float",
              "tdType": "metric",
              "uomClass": "Volume Flow Rate",
              "uom": "l/s",
              "displayDigits": 2,
              "fun": "4*sin(x)+random(2)+4"
            },
            {
              "name": "pressure",
              "title": "Water pressure",
              "description": "pressure info",
              "type": "Int",
              "tdType": "metric",
              "uomClass": "Pressure",
              "uom": "kPa",
              "traits": [
                {
                  "traitType": "Limits",
                  "traitLimitsType": "Minimum",
                  "defaultValue": "0"
                },
                {
                  "traitType": "Limits",
                  "traitLimitsType": "Maximum",
                  "defaultValue": "400"
                }
              ]
            }
          ],
          "tags": [
            {
              "name": "location",
              "title": "Location",
              "description": "location info",
              "namingPattern": "${KEYWORD1}",
              "column": "$(databases[0]).$(super_tables[1]).location",
              "location": {
                "altitude": {
                  "min": -10985,
                  "max": 10000
                },
                "latitude": {
                  "min": -90,
                  "max": 90
                },
                "longitude": {
                  "min": -180,
                  "max": 180
                }
              },
              "type": "Varchar",
              "length": 50,
              "tdType": "tag",
              "tree": true
            }
          ]
        }
      ]
    },
    {
      "name": "location-1-smart_meters",
      "description": "Tree path template information",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "name"
      }
    },
    {
      "name": "location-2-smart_meters",
      "description": "Tree path template information",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "name"
      }
    },
    {
      "name": "location-3-smart_meters",
      "description": "Tree path template information",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "name"
      }
    },
    {
      "name": "location-4-smart_meters",
      "description": "Tree path template information",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "name"
      }
    }
  ],
  "trees": {
    "value": "Utilities",
    "visible": true,
    "children": [
      {
        "template": "location-1-smart_meters",
        "values": "California",
        "children": [
          {
            "template": "location-2-smart_meters",
            "values": "Los Angeles County",
            "children": [
              {
                "template": "location-3-smart_meters",
                "values": "Los Angeles",
                "children": [
                  {
                    "template": "Electricity meter",
                    "child_table_names": "em-[1,5]",
                    "values": "em-[1,5]",
                    "unit": [
                      1,
                      1,
                      1,
                      2,
                      2
                    ],
                    "floor": [
                      2,
                      2,
                      2,
                      2,
                      2
                    ],
                    "device_id": "em20250220001000[1,5]"
                  }
                ]
              },
              {
                "template": "location-3-smart_meters",
                "values": "Long Beach",
                "children": [
                  {
                    "template": "Electricity meter",
                    "child_table_names": "em-16",
                    "values": "em-16",
                    "unit": [
                      2
                    ],
                    "floor": [
                      2
                    ],
                    "device_id": "em202502200010016"
                  }
                ]
              },
              {
                "template": "location-3-smart_meters",
                "values": "Santa Clarita",
                "children": [
                  {
                    "template": "Electricity meter",
                    "child_table_names": "em-17",
                    "values": "em-17",
                    "unit": [
                      2
                    ],
                    "floor": [
                      2
                    ],
                    "device_id": "em202502200010017"
                  }
                ]
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "San Diego County",
            "children": [
              {
                "template": "location-3-smart_meters",
                "values": "San Diego",
                "children": [
                  {
                    "template": "Electricity meter",
                    "child_table_names": "em-[11,15]",
                    "values": "em-[11,15]",
                    "unit": [
                      11,
                      11,
                      11,
                      11,
                      1
                    ],
                    "floor": [
                      11,
                      12,
                      13,
                      14,
                      15
                    ],
                    "device_id": [
                      "em202502200010011",
                      "em202502200010012",
                      "em202502200010013",
                      "em202502200010014",
                      "em202502200010015"
                    ]
                  }
                ]
              },
              {
                "template": "location-3-smart_meters",
                "values": "Chula Vista",
                "children": [
                  {
                    "template": "Electricity meter",
                    "child_table_names": "em-10",
                    "values": "em-10",
                    "unit": [
                      1
                    ],
                    "floor": [
                      2
                    ],
                    "device_id": "em202502200010010"
                  },
                  {
                    "template": "Water meter",
                    "child_table_names": "wm-1",
                    "values": "wm-1",
                    "device_id": "wm20250220001001"
                  }
                ]
              },
              {
                "template": "location-3-smart_meters",
                "values": "Oceanside",
                "children": [
                  {
                    "template": "Electricity meter",
                    "child_table_names": "em-[6,9]",
                    "values": "em-[6,9]",
                    "unit": [
                      1,
                      1,
                      1,
                      1
                    ],
                    "floor": [
                      2,
                      2,
                      2,
                      2
                    ],
                    "device_id": "em20250220001000[6,9]"
                  }
                ]
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "Orange County",
            "children": [
              {
                "template": "Electricity meter",
                "child_table_names": "em-18",
                "values": "em-18",
                "unit": [
                  1
                ],
                "floor": [
                  2
                ],
                "device_id": "em202502200010018"
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "Riverside County",
            "children": [
              {
                "template": "Electricity meter",
                "child_table_names": "em-19",
                "values": "em-19",
                "unit": [
                  1
                ],
                "floor": [
                  2
                ],
                "device_id": "em202502200010019"
              }
            ]
          }
        ]
      },
      {
        "template": "location-1-smart_meters",
        "values": "New York",
        "children": [
          {
            "template": "location-2-smart_meters",
            "values": "Kings County",
            "children": [
              {
                "template": "Electricity meter",
                "child_table_names": "em-20",
                "values": "em-20",
                "unit": [
                  1
                ],
                "floor": [
                  2
                ],
                "device_id": "em202502200010020"
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "Queens County",
            "children": [
              {
                "template": "Electricity meter",
                "child_table_names": "em-21",
                "values": "em-21",
                "unit": [
                  1
                ],
                "floor": [
                  2
                ],
                "device_id": "em202502200010021"
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "New York County",
            "children": [
              {
                "template": "Electricity meter",
                "child_table_names": "em-22",
                "values": "em-22",
                "unit": [
                  1
                ],
                "floor": [
                  2
                ],
                "device_id": "em202502200010022"
              }
            ]
          }
        ]
      },
      {
        "template": "location-1-smart_meters",
        "values": "Georgia",
        "children": [
          {
            "template": "location-2-smart_meters",
            "values": "Fulton County",
            "children": [
              {
                "template": "Electricity meter",
                "child_table_names": "em-23",
                "values": "em-23",
                "unit": [
                  1
                ],
                "floor": [
                  2
                ],
                "device_id": "em202502200010023"
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "DeKalb County[1,2]",
            "children": [
              {
                "template": "location-3-smart_meters",
                "values": "Kensington",
                "children": [
                  {
                    "template": "Electricity meter",
                    "child_table_names": "em-[24,25]",
                    "values": "em-[24,25]",
                    "unit": [
                      1,
                      1
                    ],
                    "floor": [
                      2,
                      2
                    ],
                    "device_id": [
                      "em202502200010024",
                      "em202502200010025"
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}

```

</details>

## 14.8.1.3 Usage Recommendations

Before deploying a scenario in another environment, download, upload, and load a copy in an isolated environment.

- One JSON file per sample scenario
- Use consistent prefixes for template names
- For duplicate names, use the full paths from the download and verify that each reference still points to the intended element
- Control child table count when using continuous data generation
- To show historical trends on a recent timeline, configure `history_window` on the super table; if it overlaps the table-level `start_timestamp`, the system continues the main write from the earlier start instead of running a separate history backfill
- Always confirm the environment before running cleanup operations
