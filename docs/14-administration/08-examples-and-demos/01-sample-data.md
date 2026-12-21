---
title: 示例数据
sidebar_label: 示例数据
---

# 14.8.1 示例数据

示例数据用于在没有现场设备的情况下搭建演示环境。TDengine IDMP 根据场景的 JSON 配置创建元素、属性和面板，并将模拟数据或 CSV 中的时序数据写入 TDengine TSDB。场景还可以包含元素关联、工艺配方和批次分析面板。

在 **管理后台 → 示例数据** 中管理场景。加载前，请确认 IDMP 已配置可用的 TDengine 连接。

## 14.8.1.1 使用说明

可以直接加载预置场景，也可以下载已加载场景的配置，在本地修改后重新上传。安装包和 Docker 镜像不再附带独立的命令行工具 `tda-generator-command.jar`。

### 14.8.1.1.1 加载和下载

1. 在 **选择场景** 中打开场景卡片的更多菜单，选择 **加载** 并确认。等待加载任务完成后，在元素浏览器中检查场景的元素、属性和面板。
2. 如果场景包含工艺配方，在 **基础库 → 工艺配方** 中核对配方名称、基础事件模板和批次所在行。具体步骤见 [批次分析工作台](../../06-events/09-batch-analysis.md)。
3. 在 **已加载的示例场景** 中打开该场景的更多菜单，选择 **下载**。解压 ZIP 文件，检查 JSON、封面图片和场景使用的 CSV 文件。需要保留配方时，确认 JSON 的 `processRecipes` 包含目标配方。

请在卸载前下载。已加载场景的下载包包含当前场景中的元素、面板、分析及其关联配置。卸载后再下载时，系统使用保存的场景配置，无法从已清理的元素中提取修改。下载包适合复现场景，不能替代数据库备份。对外分享前，请检查连接信息和业务数据。

### 14.8.1.1.2 改名后重新上传

在同一环境复用原元素树和数据库时，先确认下载包完整，再卸载原场景。仅修改场景名称不会改变根元素名或数据库名。若两个场景需要同时运行，请为副本设置独立的根元素名和数据库名，并同步更新引用。

1. 将解压后 JSON 中的 `info.name` 改为列表中未使用的名称，例如将“反应釜批次分析”改为“反应釜批次分析副本”。保留原文件名时无需修改 `info.file`。
2. 点击 **添加新示例数据**，分别选择下表中的文件。重新选择 JSON 或图片时，新文件会替换原文件，即使两次选择的文件同名。
3. 确认文件编码后点击 **保存**。在 **选择场景** 中找到新场景，选择 **加载** 并确认。
4. 等待任务完成，核对配方的基础事件模板、层级顺序、批次标记和属性。打开批次面板，检查事件、图表数据和阶段时间窗口。

| 上传项 | 要求 |
| --- | --- |
| JSON 文件 | 必选一个 `.json` 文件。文件名必须与 `info.file` 完全一致。 |
| 图片文件 | 必选一张封面图片，支持 PNG、JPG、JPEG、GIF 和 WebP。 |
| CSV 文件（可多选） | 按场景配置选择 `.csv`、`.csv.gz`、`.gz` 或包含 CSV 的 `.zip` 文件。请先解压完整的场景下载包，再分别选择各项。 |

文件编码默认自动检测。手动选择的编码同时用于本次上传的 JSON 和未压缩的 CSV 文件。压缩包内的 CSV 文件须使用 UTF-8 编码。

### 14.8.1.1.3 卸载与配方保留

在场景卡片的更多菜单中选择 **卸载** 并确认。卸载会清理场景创建的元素及其关联数据，并删除场景使用的示例数据库。请使用独立的示例数据库，避免将业务数据写入其中。

| 配方来源 | 卸载原场景后 | 重新加载下载包时 |
| --- | --- | --- |
| 原场景创建，未编辑且未被其他场景复用 | 删除 | 根据包中的定义重新创建，配方 ID 会变化 |
| 手动创建，或加载前已存在 | 保留 | 同名且定义一致时复用 |
| 加载后编辑、重命名或被其他场景复用 | 保留 | 按包中的名称查找。名称不存在时创建，同名但定义冲突时加载失败 |

验证配方恢复时，先记录卸载后仍存在的配方，再与重新加载后的列表对比。仅凭列表中出现同名配方，无法判断系统是否重新创建了该配方。

## 14.8.1.2 配置说明（JSON 文件）

以下各节说明场景配置字段。建议从下载包中的 JSON 开始修改，保留与场景相关的模板、分析和数据文件。

### 14.8.1.2.1 JSON 整体结构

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

这是字段结构示意。`templates` 和 `trees` 定义元素模板和元素树。按需使用 `relationships` 定义元素关联，使用 `eventTemplates` 和 `processRecipes` 定义事件模板和工艺配方，使用 `events` 保存面板引用的事件。下载包还可能包含描述相对时间的 `timeEncoding`。

### 14.8.1.2.2 info - 示例数据场景信息说明

`info` 标识场景，并指定上传的配置文件与列表封面。

```json
{
  "id": "smart_meters",
  "name": "智能电表",
  "description": "智能电表示例场景",
  "file": "init.json",
  "image": "smart_meters.jpg"
}
```

- `id` 为必填的场景标识。复制场景时可保留原值。
- `name` 为必填的场景名称，须在示例数据列表中唯一。
- `description` 为可选的场景描述。
- `file` 为必填的 JSON 文件名，包含扩展名。
- `image` 为封面图片文件名。省略时使用上传的图片文件名。

### 14.8.1.2.3 datasource - TDengine 连接配置

通过管理后台上传时，可以省略整个 `datasource`。加载示例时，系统使用当前环境中配置的第一个 TDengine 连接。请先确认该连接可用。下载的示例不会保存该连接的密码或令牌。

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

- `db` 指定 TDengine 连接信息。通过页面加载时，系统会填入当前环境的连接信息。
- max_active: 连接池最大连接数；
- min_idle: 连接池最小空闲连接数；
- 其他参数请参考 TDengine JDBC 连接池配置说明；

### 14.8.1.2.4 databases - 数据库定义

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

- name: 数据库名称，如果配置缺省，将自动生成数据库名称
- drop: 是否删除已存在数据库，建议仅测试环境使用；
- vgroups: 数据库中初始 vgroup 的数目；
- precision: 时间精度，默认 ms；
- replica: 副本数量，默认 1；
- duration: 数据文件存储数据的时间跨度，默认 10d；
- keep: 数据存储天数，默认 3650 天；
- 其他参数请参考 TDengine 数据库创建说明；

### 14.8.1.2.5 enumerations - 枚举类型定义

枚举类型用于属性值为有限集合的场景。在 `enumerations` 中声明的枚举类型会在元素模板和元素属性创建之前自动导入系统。如果系统已存在同名枚举类型但缺少部分值，加载时会自动补充缺失的值。

```json
[
  {
    "name": "设备状态",
    "code": "device_status",
    "description": "设备运行状态枚举",
    "valueType": "Varchar",
    "valueLength": 64,
    "values": [
      {
        "name": "运行",
        "value": "1",
        "description": "设备正在运行"
      },
      {
        "name": "停止",
        "value": "2",
        "description": "设备已停止"
      },
      {
        "name": "故障",
        "value": "3",
        "description": "设备故障",
        "subValues": [
          {
            "name": "硬件故障",
            "value": "3.1",
            "description": "硬件类故障"
          },
          {
            "name": "软件故障",
            "value": "3.2",
            "description": "软件类故障"
          }
        ]
      }
    ]
  }
]
```

- name: 枚举类型名称，保持唯一；
- code: 枚举类型编码，缺省为 `enum`；
- description: 枚举类型描述；
- valueType: 枚举值的数据类型，如 `Varchar`、`Int` 等，缺省为 `Varchar`；
- valueLength: 枚举值的长度，缺省为 64；
- values: 枚举值列表；
  - name: 枚举值名称；
  - value: 枚举值实际值；
  - description: 枚举值描述；
  - subValues: 子枚举值列表，支持多级嵌套，用于表示层级关系；

#### 在属性中引用枚举类型

当元素模板的属性或元素属性需要使用枚举类型时，将 `type` 设置为 `Enumeration`，并通过 `defaultValue` 以名称路径格式引用枚举值：

```json
{
  "name": "状态",
  "type": "Enumeration",
  "defaultValue": "设备状态.运行"
}
```

- `defaultValue` 格式为 `枚举类型名称.枚举值名称路径`；
- 对于层级枚举值，名称路径以点号连接，如 `设备状态.故障.硬件故障`；
- 加载时系统会自动将名称路径解析为系统内部 ID，无需手动指定 ID；
- 如果系统已存在同名枚举类型但缺少引用的值，加载时会自动补充；

### 14.8.1.2.6 templates - 元素模板配置

元素模板配置包含两部分：1. 通用信息，如名称、命名规则和位置信息；2. 属性列表，由 `super_tables` 描述，包括模拟数据生成方式、CSV 数据源配置以及 `metric` 和 `tag` 的定义。其中，`metric` 还可以指定模拟数据生成函数。

```json
{
  "name": "智能电表",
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
          "title": "电流",
          "description": "电流信息",
          "type": "Float",
          "tdType": "metric",
          "uomClass": "电流",
          "uom": "A",
          "displayDigits": 2,
          "fun": "4*sin(x)+random(2)+4"
        }
      ],
      "tags": [
        {
          "name": "location",
          "title": "地址",
          "description": "地址信息",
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

- name: 模板名称，保持唯一；
- leaf: 是否为叶子节点模板，false 表示路径模板；
- namingPattern: 命名规则；
- keywordsDesc: 命名关键字说明；
- location: 元素位置属性范围配置；通过 altitude、latitude、longitude 三个字段配置；
- super_tables: 超级表列表配置；
  - name: 超级表名称；
  - start_timestamp: 数据写入起始时间戳（字符串），null 表示从 4 天前开始写入；支持带时区偏移量的格式（如 `2025-06-10 20:00:00.000+08:00`、`2025-06-10T20:00:00.000Z`），不含时区则按系统默认时区解析；
  - time_step: 数据时间步进，单位毫秒；
  - non_stop_mode: false 表示按固定行数生成数据；true 表示持续生成数据，用于实时模拟；与 `csv` 配置同时使用时表示启用 CSV 历史数据回放，见 [14.8.1.2.7 CSV 数据源配置](#148127-csv---csv-数据源配置)；
  - insert_rows: 需要写入的数据总行数；
  - batch_insert_num: 每批次写入数据行数；
  - insert_interval: 每批次写入间隔时间，单位毫秒，0 表示无间隔；
  - history_window: 可选；在主数据写入之前追加一段历史回填，详见 [history_window - 历史数据窗口](#history_window---历史数据窗口)；
  - metrics: 元素指标列表配置；
    - name: 指标名称；
    - title: 指标标题；
    - description: 指标描述；
    - type: 指标数据类型，支持 Float、Double、Int、BigInt、Varchar 等 TDengine 支持的数据类型；
    - tdType: 数据类型，metric 表示指标，tag 表示标签；
    - uomClass: 单位类别；
    - uom: 单位名称；
    - displayDigits: 显示小数位数；
    - fun: 数据生成函数，支持基本数学函数与 random() 函数，x 表示时间变量；
  - tags: 元素标签列表配置，同指标类似；

### 14.8.1.2.7 csv - CSV 数据源配置

当 `super_tables` 中的数据来自已有 CSV 文件而非按公式生成时，可在超级表节点下增加 `csv` 配置。CSV 模式仅切换数据来源，`metrics`、`tags` 和 `trees` 的定义方式保持不变。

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
      "title": "速度",
      "description": "速度信息",
      "type": "SmallInt",
      "tdType": "metric"
    }
  ]
}
```

- file: CSV 文件路径；支持绝对路径和相对路径；缺省时默认读取 `<超级表名称>.csv`；
- timestamp_column: 时间列名称；缺省值为 `ts`；该列值将直接作为写入时间戳；历史数据回放模式下无需配置，该列会被忽略；
- sub_table_column: 子表名称列；必填；列值用于决定写入目标子表，CSV 表头中必须存在该列；
- CSV 表头至少应包含 `timestamp_column`（回放模式下可省略）、`sub_table_column` 以及所有 `metrics.name` 对应的列名；
- 一次性导入模式下（`non_stop_mode` 缺省或为 `false`），`start_timestamp`、`time_step`、`insert_rows`、`batch_insert_num` 和 `insert_interval` 无需再配置，实际写入时间和数据量以 CSV 内容为准；
- 将 `non_stop_mode` 设置为 `true` 可启用 CSV 历史数据回放模式，基于 CSV 数据持续模拟实时数据，详见下文；

#### CSV 历史数据回放

CSV 数据源默认为一次性导入：每行数据按 `timestamp_column` 列的原始时间写入一次，导入完成后不再产生新数据。若希望基于 CSV 中的历史数据持续模拟实时数据，可将超级表的 `non_stop_mode` 设置为 `true`，启用历史数据回放模式：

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
      "title": "电流",
      "description": "电流信息",
      "type": "Float",
      "tdType": "metric"
    }
  ]
}
```

回放模式与一次性导入的行为差异：

- 指标值循环读取：系统逐行读取 CSV 中的指标数据，读到文件末尾后回到开头继续读取，永不结束；
- 时间戳由系统生成：写入时间戳不读取 CSV 的时间列，而是从 `start_timestamp`（缺省为 4 天前）开始，按 `time_step`（单位毫秒，缺省 1000）逐行递增，因此 CSV 文件可以不包含时间列；
- 历史回填 + 实时续写：时间戳落后于当前时间的部分会快速回填；追上当前时间后，按 `time_step` 的节奏持续写入，模拟实时产生的数据；

配置约束与运行说明：

- 所有启用回放的 CSV 超级表必须位于同一个数据库中；
- 同一配置中可与一次性导入的 CSV 超级表混合使用，系统会先完成全部一次性导入，再启动回放；
- 回放运行期间示例保持「数据生成中」状态，可在示例数据页面暂停和恢复；恢复后系统会读取数据库中最后一条回放数据的时间戳，从断点继续回放，不会产生重复或缺失；
- 卸载示例场景时，回放进程会被自动终止；
- 若还需要在主回放开始前快速回填一段近期历史数据，可为该超级表配置 `history_window`，详见下一节；

#### history_window - 历史数据窗口

`history_window` 是 `super_tables` 下的可选配置，用于在主数据写入（Phase 1）之前，先回填一段历史时序数据（Phase 0）。历史阶段写入的行数**不计入** `insert_rows`。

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

#### 字段说明

- `start_timestamp`：历史回填区间的起始时间，格式与超级表级 `start_timestamp` 相同（支持时区偏移；省略或 `null` 时默认为当前时间减去 4 天）；
- `duration`：**必填**；历史窗口时长，支持紧凑写法：`30m`、`24h`、`6d`、`2w` 等；

历史窗口为左闭右开区间 `[start_timestamp, start_timestamp + duration)`。例如上例中历史区间为 2026-07-05 08:00:00 起、持续 6 天，结束时刻为 2026-07-11 08:00:00（该时刻本身不属于历史窗口）。

#### 执行顺序与行数

1. **Phase 0（历史）**：若配置有效且未触发重叠短路（见下文），先完成历史回填；
2. **Phase 1（主流程）**：再按表级 `start_timestamp`、`insert_rows`、`non_stop_mode` 等原有逻辑写入；

历史行数由 `duration ÷ time_step` 计算（向下取整），与 `insert_rows` 无关。

#### 重叠时的处理

设 `history_end = history_window.start_timestamp + duration`。若 `history_end >` 表级 `start_timestamp`，视为与主窗口重叠：

- **不再**单独执行历史阶段，也**不会**生成独立的 history taosgen 配置；
- 主写入 / CSV 回放的起始时间取 `min(history_window.start_timestamp, start_timestamp)`，从更早的那个起点继续按原主流程写入。

边界相等（`history_end == start_timestamp`）时不视为重叠，历史阶段仍会单独执行。

#### 按数据来源区分的行为

| 数据来源 | `non_stop_mode` | 历史阶段行为 |
| -------- | --------------- | ------------ |
| 公式生成（无 `csv`） | 任意 | 从 `history_window.start_timestamp` 起，按 `time_step` 生成指标值并写入 |
| CSV 一次性导入 | `false` | 从 CSV 中筛选 `timestamp_column` 落在历史窗口内的行，**按 CSV 原始时间戳**写入 |
| CSV 回放 | `true` | 指标值按 CSV **循环回放**，时间戳从 `history_window.start_timestamp` 起按 `time_step` 递增生成（与主回放一致，不使用 CSV 时间列） |

:::tip
对启用 CSV 回放的超级表（`non_stop_mode: true`），`history_window.start_timestamp` 决定历史回填的起始时间，而不是源 CSV 文件中的时间列。适用于源 CSV 时间较旧、但希望演示数据落在近期时间轴的场景。
:::

#### 恢复（Resume）说明

示例从检查点恢复或暂停后继续时，**不会重新执行** `history_window` 历史阶段，与当前线上行为一致，仅续做主流程（含 CSV 回放）。

#### 运行顺序（含 CSV）

同一配置中若同时存在历史窗口与 CSV 回放：系统先执行全部历史导入（含各表的 `history_window`），再执行一次性 CSV 导入，最后启动 CSV 回放进程。

### 14.8.1.2.8 trees - 元素树

此处描述整个树状结构。每个节点均可指定元素模板 `template`，子节点通过 `children` 描述。使用元素模板时，需要通过 `values` 为命名规则中的 `KEYWORD1` 赋值。

```json
{
  "value": "公共事业",
  "visible": "true",
  "children": [
    {
      "template": "location-1-smart_meters",
      "values": "北京",
      "children": [
        {
          "template": "location-2-smart_meters",
          "values": "海淀",
          "children": [
            {
              "template": "智能电表",
              "values": "em[1,5]"
            }
          ]
        }
      ]
    }
  ]
}
```

- visible: 根节点是否可见；
- template: 使用的模板名称；与 templates 中定义的模板名称保持一致；
- values: 为模板中的命名关键字 `KEYWORD1` 赋值；支持范围生成，如 `em[1,5]` 表示从 `em1` 到 `em5`，系统会依据模板自动生成 5 个元素。
- children: 子节点列表；

该配置用于创建元素，并构建整个元素的树状结构。

#### 元素关联

在顶层 `relationships` 数组中定义场景内的元素关联。`from` 和 `to` 是从场景根节点开始、逐级填写元素原名的数组，不包含根节点本身。空数组 `[]` 表示可见的根元素。根节点不可见时，路径从第一个实际元素开始，此时不能使用空数组。

以下片段假设“北区”和“南区”下各有一台名为“泵”的设备。`type` 对应关联枚举的名称，`value` 对应枚举值的名称。有方向的关联按出向、入向成对定义，填写一条出向关联即可。

```json
{
  "enumerations": [
    {
      "name": "供水关系",
      "code": "water_supply",
      "valueType": "Relationship",
      "values": [
        { "name": "供水给", "value": "1", "relationshipDirection": "OUTGOING" },
        { "name": "由其供水", "value": "2", "relationshipDirection": "INCOMING" }
      ]
    }
  ],
  "relationships": [
    { "from": ["北区", "泵"], "to": ["南区", "泵"], "type": "供水关系", "value": "供水给" }
  ]
}
```

### 14.8.1.2.9 panels / analyses - 面板与分析的元素名称引用

除数据模型外，示例数据还支持在 `templates` 模板项或 `trees` 树节点下，通过 `panels`、`dashboards`、`analyses` 字段预置面板、仪表盘和分析。

加载时，系统将场景内的元素和模板引用解析为目标环境的 ID。元素名称唯一时可直接使用名称，重名时使用从 `/` 开始的完整路径。

- `rootElementId`、`elementTemplate.rootElement` 填元素名称或路径，`elementTemplate.id`、`otherElementTemplateId` 填模板名称。
- `attributeExpression`、`expression`、`filter` 等字段用 `元素名称|attributes['属性名']` 语法引用其他元素的属性。
- `name`、`fileName` 中的 `#ELEMENT_NAME` 会被替换为所属元素名称。

```json
{
  "analyses": [
    {
      "name": "物流公司车辆统计",
      "elementTemplate": {
        "id": "车辆",
        "rootElement": "车辆场景"
      },
      "rootElementId": "车辆场景"
    }
  ]
}
```

路径包含可见的场景根元素，省略不可见的根节点。每段名称单独编码，例如空格写作 `%20`，名称内的斜杠写作 `%2F`，百分号写作 `%25`。路径分隔符仍使用 `/`。修改下载包时，建议保留系统生成的路径和转义字符。

#### 面板事件与批次引用

顶层 `events` 保存面板引用的事件。以下片段展示事件与元素、分析和模板的对应关系，假设“工厂”是可见根元素。实际修改时请保留下载包中事件的时间、结果等其他字段。

```json
{
  "events": [
    {
      "id": 101,
      "name": "北区泵运行",
      "elementId": "/工厂/北区/泵",
      "relatedElementIds": ["/工厂/南区/泵"],
      "analysisId": "运行监测",
      "templateId": "运行事件"
    }
  ]
}
```

| 字段 | 填写方式 |
| --- | --- |
| `events[].id` | 包内唯一的整数。面板的 `eventIds` 和批次中的 `analysisState.batches[].events[].eventId` 用该值指向同一事件。 |
| `elementId`、`relatedElementIds` | 分别填写所属元素的名称或完整路径、关联元素的名称或路径数组。直接使用原字段。 |
| `analysisId`、`templateId` | 分别填写所属元素上的分析名称和事件模板名称。 |

对于从 CSV 导入的批次事件，请保留下载包中的 `"analysisId": "analysis-manu-demo"` 和 `templateId` 对应的事件模板名称。加载时，系统为目标元素关联内部分析，并按模板属性名恢复批号、工段等属性。无需手动创建同名实时分析。

例如，面板中的 `"eventIds": [101]` 和批次中的 `"eventId": 101` 均引用上述事件。加载时系统为事件分配新 ID，并同步更新引用。仅修改事件名称时请保留编号。更改编号时须同步修改所有引用。单独向 `events` 追加一条未被面板引用的记录不会导入该事件。

场景下载仅保留可在场景内解析的事件和关联。若通过 **管理后台 → 导入/导出** 导出元素 ZIP 时提示事件所属元素不在导出范围内，请将该元素加入导出范围，或移除面板中的对应事件引用后重试。

#### 时间字段的相对编码

为使下载后的示例数据能够在不同时间重新加载，同时保持事件、面板窗口与时序数据之间的原有间隔，下载配置中的固定绝对时间会转换为相对时间对象，并在根节点增加 `timeEncoding`。加载时，系统会在所有生成器启动前确定并持久化时间锚点，再将相对值还原为运行时所需的绝对时间。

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

- `offsetMs`：相对于时间锚点的毫秒偏移量。重新加载时，绝对时间为“本次加载的锚点 + `offsetMs`”。
- `durationMs`：时间段的持续时长。例如同时存在 `startTime` 和 `endTime` 时，`endTime.durationMs` 表示结束时间与开始时间的间隔。
- `startOffsetMs`：数组形式时间范围的起点偏移量；原来的 `[start, end]` 会转换为 `startOffsetMs` 与 `durationMs`。
- `anchorTable`：版本 2 使用的超级表标识，格式为 `数据库名.超级表名`。该时间值随对应超级表的 `start_timestamp` 移动。
- `timeEncoding.version`：版本 1 表示所有时间共享同一个示例数据锚点；版本 2 表示使用表相对偏移，每个时间值按 `anchorTable` 分别关联超级表。未显式配置时，时间单位均为毫秒。
- `timeEncoding.anchorTables`：版本 1 可选字段，记录实际参与共享锚点 T₀ 计算的超级表。重新加载时只使用这些表的冻结开始时间恢复 T₀，避免无数据的表或后来新增的表改变时间基准。

例如，共享锚点模式可以包含参与锚点计算的表：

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

版本 2 则是按表计算相对偏移。`timeEncoding` 声明编码模式，具体偏移由每个时间对象中的 `anchorTable` 与 `offsetMs`（或 `startOffsetMs`）共同表示。因此，不同超级表即使开始时间不同，也能分别恢复各自的事件和面板时间。表开始时间相对于统一基准的内部偏移会随加载任务的时间检查点持久化，不需要写入下载配置。

相对编码适用于 `eventTime`、成对的 `startTime` / `endTime`、`fromText` / `toText`、`fillHistoryStartTime`、`window`、`initialWindow`、`windows`，以及嵌套在 `profileWindows` 中的 `window`。`now` 等动态表达式保持原样。每次加载可以产生新的绝对时间，但各字段之间的时间间隔保持不变。

为兼容旧配置，不包含 `timeEncoding` 的数值时间戳仍按绝对时间处理。旧配置中的 `history_window` 仍可加载；下载时系统会先将相关时间转换为相对编码，再从下载配置中移除 `history_window`，重新加载后不再执行该历史回填阶段。

批次的时间基准由批次内各事件所属元素对应的超级表决定。版本 2 按 `batchKey` 将批次和各级列中的 `stageWindows` 关联到同一时间基准。多个超级表的时间锚点和主写入起点均一致时，窗口仍可一起平移。批次为空、事件归属无法确定或各表基准不一致时，批次及其阶段窗口保留绝对时间，不借用面板所在元素的时间基准。能单独确定基准的事件仍按各自的表换算。

### 14.8.1.2.10 事件模板、工艺配方与批次图表

以下片段可合并到场景 JSON 的顶层。它定义了一个事件模板和一个两层配方，按“批号”区分批次，在批次下按“工段”分组。

```json
{
  "eventTemplates": [
    {
      "name": "生产批次",
      "allowExtension": true,
      "attributes": [
        { "name": "批号", "valueType": "Varchar", "valueLength": 64 },
        { "name": "工段", "valueType": "Varchar", "valueLength": 64 }
      ]
    }
  ],
  "processRecipes": [
    {
      "name": "生产配方",
      "baseTemplate": "生产批次",
      "levels": [
        { "attributeId": "批号", "levelType": "BATCH" },
        { "attributeId": "工段", "levelType": "UNIT" }
      ]
    }
  ]
}
```

- `eventTemplates` 定义事件模板及其属性。需要在配方编辑页选择自定义基础模板时，请启用 **允许扩展**。使用继承时，先定义父模板，再在子模板的 `baseTemplates` 中按名称引用。加载时不会为同名已有模板补写缺失的属性，须先核对继承关系、属性名称和类型。
- `baseTemplate` 填基础事件模板名称。`levels[].attributeId` 填该模板中的属性名称。层级绑定了特定事件模板时，`template` 填该模板名称。
- `levels` 按层级从上到下排列，必须有且仅有一个 `BATCH`，位于第一行或第二行。批次上方可有一行 `ORDER`。批次下方至少有一行 `UNIT`，之后可依次添加 `OPERATION`、`PHASE`。仅在 `PHASE` 之后允许省略层级类型。

下载已加载的场景时，系统根据加载记录确定配方归属。对于仍归该场景所有的配方，系统导出当前定义。对于复用或后来由用户编辑的配方，下载包保留原场景配置中的定义，不包含用户后续的修改。手动新建的配方即使使用相同的事件模板，也不会自动加入下载包。如需将其加入场景，请在下载的 JSON 中按上例补充 `processRecipes` 和所需的事件模板。

对于加载记录中没有归属信息的旧版场景，系统还会根据批次面板、工作台图表和事件模板匹配配方。分享前请核对 `processRecipes` 中的配方及其工作台配置。配方的事件筛选条件 `filters` 和 `filterTree` 不随包导出。复用已有配方时，系统保留原有筛选条件。

#### 批次图表的元素和属性

批次面板的 `analysisState.recipe` 填配方名称。配方可通过 `workbenchTemplate` 保存工作台配置。在工作台和面板的 `columns[].charts[]` 中，`elementId` 指向场景元素，`attributeId` 指向该元素的属性。

以下片段展示一张图表的引用字段。若北区泵的“工艺参数”和“环境参数”下都有“温度”，可用属性路径明确选择工艺温度。

```json
{
  "elementId": "/工厂/北区/泵",
  "attributeId": "/工艺参数/温度"
}
```

属性路径从属性树的顶层开始，无需拼接元素路径。属性名在该元素内唯一时，可直接填属性名。嵌套列和 `binding.anchorElementId` 中的元素引用遵循相同的名称或路径规则。

若加载时提示同名配方冲突，请核对基础模板、描述、分类、各层级的顺序、类型、属性和绑定模板。需要保留两种定义时，请修改包内的配方名称，并同步更新批次面板中的配方引用。

### 14.8.1.2.11 完整示例

<details>
<summary>展开查看完整 JSON 示例</summary>

```json
{
  "info": {
    "id": "smart_meters",
    "name": "公共事业",
    "description": "智能表计监控系统通过实时采集电表、水表数据，实现能源消耗的精细化管理和异常预警。系统支持区域用量分析、异常检测和用量预测，帮助优化资源配置，降低运营成本，提升公共服务质量。",
    "file": "smart_meters.json",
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
      "name": "电表状态",
      "code": "meter_status",
      "description": "电表运行状态",
      "valueType": "Varchar",
      "valueLength": 64,
      "values": [
        {
          "name": "正常",
          "value": "0",
          "description": "正常运行"
        },
        {
          "name": "异常",
          "value": "1",
          "description": "运行异常"
        }
      ]
    }
  ],
  "templates": [
    {
      "name": "智能电表",
      "description": "这是智能电表信息",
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
              "title": "电流",
              "description": "电流信息",
              "type": "Float",
              "tdType": "metric",
              "uomClass": "电流",
              "uom": "A",
              "displayDigits": 2,
              "fun": "4*sin(x)+random(2)+4"
            },
            {
              "name": "voltage",
              "title": "电压",
              "description": "电压信息",
              "type": "Int",
              "tdType": "metric",
              "uomClass": "电压",
              "uom": "V",
              "fun": "10*sin(x)+10*random(4)+200"
            },
            {
              "name": "power",
              "title": "功率",
              "description": "功率信息",
              "type": "Float",
              "tdType": "metric",
              "uomClass": "功率",
              "uom": "W",
              "defaultValue": 100
            },
            {
              "name": "phase",
              "title": "相位",
              "description": "相位信息",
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
              "title": "状态",
              "description": "电表运行状态",
              "type": "Enumeration",
              "tdType": "metric",
              "defaultValue": "电表状态.正常"
            }
          ],
          "tags": [
            {
              "name": "location",
              "title": "地址",
              "description": "地址信息",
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
              "title": "单元",
              "description": "单元信息",
              "type": "tinyint",
              "tdType": "tag"
            },
            {
              "name": "floor",
              "title": "楼层",
              "description": "楼层信息",
              "type": "tinyint",
              "tdType": "tag"
            },
            {
              "name": "device_id",
              "title": "设备ID",
              "description": "设备ID信息",
              "type": "Nchar",
              "length": 20,
              "tdType": "tag"
            }
          ]
        }
      ]
    },
    {
      "name": "智能水表",
      "description": "这是智能水表信息",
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
              "title": "流量",
              "description": "流量信息",
              "type": "Float",
              "tdType": "metric",
              "uomClass": "体积流量",
              "uom": "l/s",
              "displayDigits": 2,
              "fun": "4*sin(x)+random(2)+4"
            },
            {
              "name": "pressure",
              "title": "水压",
              "description": "水压信息",
              "type": "Int",
              "tdType": "metric",
              "uomClass": "压力",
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
              "title": "地址",
              "description": "地址信息",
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
      "description": "这是树的路径模板信息",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "name"
      }
    },
    {
      "name": "location-2-smart_meters",
      "description": "这是树的路径模板信息",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "name"
      }
    },
    {
      "name": "location-3-smart_meters",
      "description": "这是树的路径模板信息",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "name"
      }
    },
    {
      "name": "location-4-smart_meters",
      "description": "这是树的路径模板信息",
      "namingPattern": "${KEYWORD1}",
      "keywordsDesc": {
        "KEYWORD1": "name"
      }
    }
  ],
  "trees": {
    "value": "公共事业",
    "visible": true,
    "children": [
      {
        "template": "location-1-smart_meters",
        "values": "北京",
        "children": [
          {
            "template": "location-2-smart_meters",
            "values": "海淀",
            "children": [
              {
                "template": "location-3-smart_meters",
                "values": "西三旗街道",
                "children": [
                  {
                    "template": "智能电表",
                    "child_table_names": "em-[1,2]",
                    "values": "em-[1,2]",
                    "unit": [1, 2],
                    "floor": [2, 2],
                    "device_id": "em20250220001000[1,2]"
                  }
                ]
              },
              {
                "template": "location-3-smart_meters",
                "values": "上地街道",
                "children": [
                  {
                    "template": "智能电表",
                    "child_table_names": "em-3",
                    "values": "em-3",
                    "unit": [1],
                    "floor": [2],
                    "device_id": "em202502200010003"
                  }
                ]
              },
              {
                "template": "location-3-smart_meters",
                "values": "五道口街道",
                "children": [
                  {
                    "template": "智能电表",
                    "child_table_names": "em-4",
                    "values": "em-4",
                    "unit": [1],
                    "floor": [2],
                    "device_id": "em202502200010004"
                  }
                ]
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "朝阳",
            "children": [
              {
                "template": "location-3-smart_meters",
                "values": "望京街道",
                "children": [
                  {
                    "template": "智能电表",
                    "child_table_names": "em-[11,15]",
                    "values": "em-[11,15]",
                    "unit": [11, 11, 11, 11, 1],
                    "floor": [11, 12, 13, 14, 15],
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
                "values": "三元桥街道",
                "children": [
                  {
                    "template": "智能电表",
                    "child_table_names": "em-10",
                    "values": "em-10",
                    "unit": [1],
                    "floor": [2],
                    "device_id": "em202502200010010"
                  },
                  {
                    "template": "智能水表",
                    "child_table_names": "wm-1",
                    "values": "wm-1",
                    "device_id": "wm20250220001001"
                  }
                ]
              },
              {
                "template": "location-3-smart_meters",
                "values": "国贸街道",
                "children": [
                  {
                    "template": "智能电表",
                    "child_table_names": "em-[6,9]",
                    "values": "em-[6,9]",
                    "unit": [1, 1, 1, 1],
                    "floor": [2, 2, 2, 2],
                    "device_id": "em20250220001000[6,9]"
                  }
                ]
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "东城",
            "children": [
              {
                "template": "智能电表",
                "child_table_names": "em-[16,17]",
                "values": "em-[16,17]",
                "unit": [1, 1],
                "floor": [2, 2],
                "device_id": "em2025022000100[16,17]"
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "西城",
            "children": [
              {
                "template": "智能水表",
                "child_table_names": "wm-2",
                "values": "wm-2",
                "device_id": "wm20250220001002"
              }
            ]
          }
        ]
      },
      {
        "template": "location-1-smart_meters",
        "values": "河南",
        "children": [
          {
            "template": "location-2-smart_meters",
            "values": "郑州",
            "children": [
              {
                "template": "智能电表",
                "child_table_names": "em-[18,19]",
                "values": "em-[18,19]",
                "unit": [1, 1],
                "floor": [2, 2],
                "device_id": "em2025022000100[18,19]"
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "开封",
            "children": [
              {
                "template": "智能电表",
                "child_table_names": "em-20",
                "values": "em-20",
                "unit": [1],
                "floor": [2],
                "device_id": "em202502200010020"
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "洛阳",
            "children": [
              {
                "template": "智能电表",
                "child_table_names": "em-21",
                "values": "em-21",
                "unit": [1],
                "floor": [2],
                "device_id": "em202502200010021"
              }
            ]
          }
        ]
      },
      {
        "template": "location-1-smart_meters",
        "values": "河北",
        "children": [
          {
            "template": "location-2-smart_meters",
            "values": "石家庄",
            "children": [
              {
                "template": "智能电表",
                "child_table_names": "em-22",
                "values": "em-22",
                "unit": [1],
                "floor": [2],
                "device_id": "em202502200010022"
              }
            ]
          },
          {
            "template": "location-2-smart_meters",
            "values": "保定[1,2]",
            "children": [
              {
                "template": "location-3-smart_meters",
                "values": "清苑区",
                "children": [
                  {
                    "template": "智能电表",
                    "child_table_names": "em-[23,24]",
                    "values": "em-[23,24]",
                    "unit": [1, 1],
                    "floor": [2, 2],
                    "device_id": ["em202502200010023", "em202502200010024"]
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

## 14.8.1.3 使用建议

准备在其他环境复用场景时，建议先在独立环境完成一次下载、上传和加载验证。

- 一个 JSON 对应一个示例场景
- 模板名称建议使用统一前缀
- 名称重复时，使用下载包中生成的完整路径，并检查所有引用是否仍指向目标元素
- 持续写入请控制子表数量
- 需要近期时间轴上的历史曲线时，可为超级表配置 `history_window`；若与表级 `start_timestamp` 重叠，系统会改用更早的起点继续主写入，而不再单独回填 history
- 清理操作务必确认环境
