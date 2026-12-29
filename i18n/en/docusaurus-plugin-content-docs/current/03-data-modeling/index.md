---
title: Industrial Data Modeling
sidebar_label: Industrial Data Modeling
---
import DocCardList from '@theme/DocCardList';

# 3. Industrial Data Modeling

The foundation of industrial intelligence is not algorithms — it is data models. In a real factory, enterprise → plant → production line → equipment → sensor form a layered, nested organizational structure, with each layer carrying its own business meaning. TDengine IDMP brings this structure into the digital world through **industrial data modeling** — not merely building a catalog for data, but organizing the assets in the industrial world, the connections between them, and the activities that occur during production into a readable, searchable, callable semantic structure, so that data silos once scattered in different places become an organic whole.

This chapter covers everything you need for industrial data modeling in TDengine IDMP: from defining individual assets and their attributes, to contextualizing and standardizing data, to object relationships and the three organization models, to the Data Catalog, Data Contextualization, Data Standardization, and Data Tasks, and finally to how an industrial ontology is built.

A well-developed ontology model not only supports accurate visualization and reliable event detection; it is also a prerequisite for AI insights — only contextualized data can become a truly AI-ready data asset, driving efficient cross-team collaboration and continuous intelligent analysis.

## What Is an Industrial Ontology

Industrial data modeling builds a unified **industrial ontology layer** between the **data storage layer** and the **data application layer**. An **industrial ontology** is a digital mirror that originates from the real industrial world, serves industrial operations analysis and decision-making, and can be operated by both AI and humans. The industrial ontology itself stores no raw data; instead, it builds a **semantic network** on top of raw data that AI, applications, and humans can all understand, access, and use.

The **industrial ontology** built by TDengine comprises a multi-layer information architecture. The following figure shows the industrial ontology architecture.

![Industrial ontology architecture](./images/Ontology.png)

The foundation of the industrial ontology is the data source and data storage layer. In industrial scenarios, SCADA, DCS, PLC, OPC, and other industrial systems continuously generate raw monitoring signals, and TDengine collects and stores these massive amounts of data with its high-performance TSDB time-series data engine. Beyond time-series data, batch records, quality inspection results, work orders, and material and customer information in business systems such as MES, LIMS, and ERP must also be brought into the same semantic framework. TDengine connects not only to TSDB — other databases can also be brought in through federated queries. Time-series data can be ingested directly, while static data is introduced in forms such as tags.

Next comes the core of the industrial ontology — the **data schema layer**. TDengine's industrial ontology fully defines the information structure of digital objects in the industrial world from four dimensions:

- **Industrial objects** — the objects that need to be managed and accessed in industrial scenarios, including elements, attributes, real-time analyses, events, metrics, panels, analytical models, and business rules. In TDengine's industrial ontology, every physical or logical asset in the industrial environment — a factory, a production line, equipment, or a sensor — is represented as an element. Elements are the fundamental building blocks of the industrial ontology. Elements contain attributes; changes in attributes trigger real-time analyses, which in turn generate events. Elements have statistical metrics and visualization panels, and have related business rules and analytical models.
- **Object relationships** — the associations between industrial objects. Elements belong to the element directory tree through strong references, weak references, and composition references; attributes are attached to elements or events; between attributes there are reference calculations and limit-value associations; between elements there are production process relationships, control and redundancy relationships, and fault impact and propagation relationships, including feed, upstream/downstream, measurement, control, interlock, standby, and impact; analyses and events connect to elements and attributes through "reference," and are chained from monitoring to alerting through "trigger" and "generation"; and templates and instances achieve "define once, take effect everywhere" through "derivation."
- **Decision actions** — the actions and tasks that elements and events can trigger, such as Notification, Feishu Task, IDMP Task, Agent Task, and Command Action. TDengine converges all execution capabilities that can "change the real-world state" into globally unified, centrally managed action templates.
- **Governance** — permission management within the industrial ontology. Different users and agents have different security levels of access and management permissions for different resources. For specific sensitive operations, there are explicit definitions of process loops, such as Human in the Loop (see [3.4.2 Governance](./04-decision-action-governance.md#342-governance)).

Above the data schema layer is the **information organization** layer. Information under the same data schema can be organized into three models:

- **Asset Model**: A tree builds the asset hierarchy skeleton. Group → factory → production line → equipment → measurement point, each level belonging to the level above; the path is the globally unique identifier, and attributes, panels, analyses, and documents are attached to the nodes.
- **Graph Model**: A graph completes horizontal relationships across levels. Relationships such as upstream/downstream, control, interlock, standby, feed, measurement, and impact propagation cross levels; a tree alone cannot express them, so graphs and networks must be used.
- **Event Model**: Centered on production activities, a batch production run, an equipment failure, or a cleaning operation is an event with a start and end time and business attributes; multiple events are organized into batches and hierarchies according to the Process Recipe.

The first two organization models are relatively static and deal with the same set of elements — one arranges elements by where they belong, the other connects them by relationships. The Asset Model fixes the vertices, and the Graph Model provides the edges; together they form a static snapshot of the world — which line a piece of equipment is on and what it is connected to, information that remains largely unchanged over its lifetime. The Event Model deals with another kind of content: a production run, a batch, or a period of downtime. These activities have start and end times; they end, and new ones are constantly added. They do not belong exclusively to any one element, and an activity often spans multiple pieces of equipment and multiple process steps.

The division of labor among the three is clear: **the Asset Model answers where, the Graph Model answers who is connected, and the Event Model answers what happened**. The same element appears in all three at once — a reactor is a node in the asset tree, is connected to upstream and downstream equipment, and operates in one batch event after another. The first two are long-term for it, while batches are temporary. This is also why events appear in two places: in the data schema, an event is a type of industrial object, and the event template defines its structure; the Event Model does not create separate events — it only organizes these events by Process Recipe, and after they enter the recipe hierarchy, they become batch events.

For the positioning, entry points, and coordination of the three information organization models, see [3.5 Information Organization](./05-information-organization/index.md).

The **information services layer** turns the information in the industrial ontology into four services that can be provided externally: **Data Catalog** shields the complexity of underlying data, making data discoverable, searchable, and governable; **Data Contextualization** gives every value business semantics such as units, ranges, ownership, and operating conditions, making data understandable; **Data Standardization** automatically performs multi-source data transformation to ensure global consistency of naming, units, and statistical conventions; **Data Tasks** turn business judgments into operations on the physical world, dispatching commands, adjusting setpoints, and leaving execution records. The first three describe the physical world; Data Tasks change it. For the positioning and relationships of the four services, see [3.6 Information Services](./06-information-services/index.md).

These information services of the industrial ontology are provided to external consumers through the **information consumption layer** — humans access data through zero-code web interfaces and natural language Q&A, AI agents traverse the industrial ontology and invoke platform capabilities through MCP, and external systems and applications access and integrate ontology information through REST APIs, SDKs, and message queues. Three types of consumers, multiple channels, sharing the same semantic foundation.

## Sources of Information for the Industrial Ontology

The data and information sources of the industrial ontology can be roughly divided into four categories by their distance from the site:

- **Industrial site data**: SCADA, DCS, PLC, OPC, IoT, and other systems continuously collect temperature, pressure, flow, current, and equipment status; TDengine collects and stores these massive amounts of data with its high-performance TSDB time-series data engine.
- **Business system records**: MES orders, work orders, batch numbers, products, and shifts; LIMS quality inspection results; ERP materials, customers, and orders; WMS inbound and outbound records. Most of them reside in systems such as MySQL, PostgreSQL, SQL Server, InfluxDB, and Oracle — TDengine brings them in on demand through federated queries, without first moving them into the time-series database; an attribute's data reference can point directly to a column in an external table.
- **Engineering documents**: equipment manuals, P&ID drawings, calibration reports, operating procedures, images, and videos, attached to elements as related documents and indexed by AI.
- **Events and activities**: they can be identified and generated from data by real-time analysis, or imported in bulk from MES or CSV files.

The difference between site data and business data is the key to understanding the scope of the industrial ontology. The former records "what happened at a measurement point"; the latter answers "what was being done at the time." The same reactor at 95℃ may be in a normal heating process, or may have a process anomaly during the constant-temperature stage; likewise, a pump that stops may indicate an equipment fault, or a normal product changeover. Without business context such as batch, recipe, process step, and shift, a temperature curve is just a curve, with no way to tell whether it is good or bad. These business fields can come from control systems such as PLC and DCS, or from business systems such as MES, ERP, and LIMS; if they cannot be connected, the Event Model loses its most essential business semantics.

Engineering documents solve a different kind of problem: equipment design parameters, operating requirements, and maintenance intervals are often written only in manuals and drawings, not in any table. Only when these files are attached to the element directory tree and indexed by AI can equipment be interpreted and understood. Events, in turn, cut the continuous data stream into time segments with business meaning — a batch production run, an equipment failure, a cleaning operation — so data is no longer accumulated by measurement point or time, but organized by the business activities that actually occurred.

Taken together, the information coverage of the industrial ontology is not limited to time-series data or to the objects themselves: it covers physical objects (elements and attributes), the connections between objects, the business activities that occur on objects (events and batches), the context that describes data (units, ranges, operating conditions, documents), and the action capabilities that can change the physical world. All of this data has been brought into the same semantic system: time-series data is collected and stored by TSDB, relational data is introduced through federated queries, and documents are incorporated through related documents, covering the main objects and context required for industrial operations analysis. IDMP provides not just "a window for viewing time-series data," but a semantic management system for industrial scenarios.

After data is introduced, it still has to land on concrete industrial objects. In the industrial ontology architecture diagram, "Industrial Objects" lists eight categories, which are intrinsically connected: elements establish the skeleton; attributes attach to elements and bring in underlying data; real-time analyses reference attributes for calculation and generate events; panels display changes in attributes; metrics are derived from attributes; and analytical models and business rules provide algorithms and judgment logic, respectively.

This chapter describes the first two categories in detail — elements and attributes. Of the remaining six categories, metrics are explained under KPI Attributes in 3.2, and the other five each have a dedicated chapter and are not covered in detail here:

| Object     | What It Is                                             | In This Chapter            | Details                                                                                                                                  |
| ---------- | ---------------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Element     | The digital identity of an asset, and the only node in the industrial ontology that can directly carry data | Detailed in 3.1        | —                                                                                                                                    |
| Attribute     | A measurement dimension or descriptive characteristic of an element, responsible for bringing in the underlying data     | Detailed in 3.2        | —                                                                                                                                    |
| Real-time analysis | Continuously running calculation rules that turn data into metrics and events           | Not covered          | [Chapter 7](../07-real-time-analysis/index.md)                                                                                          |
| Event     | Operational records with start and end times, generated by analyses or imported             | Not covered          | [Chapter 6](../06-events/index.md)                                                                                                      |
| Metric     | A calculated attribute derived by aggregation function × statistical period               | 3.2.12 KPI Attributes | —                                                                                                                                    |
| Panel     | The visualization form of data; can be generated automatically                       | Not covered          | [Chapter 4](../04-visualization/index.md)                                                                                               |
| Analytical model | A model trained for prediction, clustering, and diagnosis                   | Not covered          | [9.10 Model Development and Management](../09-advanced-analytics/10-model-development.md)                                                               |
| Business rule | Rules for determining trigger conditions, calculation logic, alerts, and notifications           | Not covered          | Covered in real-time analysis ([Chapter 7](../07-real-time-analysis/index.md))<br />For notification and escalation rules, see [6.5](../06-events/05-alerts-and-notifications.md) |

Note that in the current version, business rules are not independent objects; they are scattered across the trigger and calculation configuration of real-time analyses, notification rules, and attribute limits.

Beyond these eight categories, the industrial ontology also contains library objects, including element templates, attribute templates, event templates, action templates, enumeration sets, units of measurement, and categories. They are the foundation for standardizing industrial objects: templates allow objects of the same type to be generated quickly and modified in bulk; enumeration sets, units of measurement, and categories unify relationship values, units of measurement, and object grouping, respectively, and are all maintained in Libraries (see [Chapter 13](../13-libraries/index.md)).

Process Recipes and batches are also a special kind of object: unlike element-type objects, they are not attached to the asset tree and do not carry measurement point data; instead, the Event Model uses them to define event hierarchies and group events into batches (see [3.5.3 Event Model](./05-information-organization/03-event-model.md)).

## Business Value of the Industrial Ontology

### 1. A Data Portal for AI, Applications, and Humans

The first problem the industrial ontology solves is **how upper-layer applications can quickly find data**. It connects to data sources on one end and to three types of consumers — AI, applications, and humans — on the other, adapting interfaces separately so that each can retrieve data in the way most natural to it.

This approach is the same idea the industry has discussed for years under the names **Data Fabric** and **semantic layer**: a metadata-driven unified semantic layer that frees data from the constraints of physical location and lets it be organized, governed, and consumed in the form of "data assets and data services." In IDMP, this comes down to three things:

- **Data → Asset**: Raw time-series points are given names, units, upper and lower limits, target values, categories, locations, and ownership, upgrading them from a string of bare numbers into engineering quantities that the business can understand. These contextualization fields are defined uniformly in element templates and attribute templates and derived from the templates to all instances (see [3.6.2 Data Contextualization](./06-information-services/02-data-contextualization.md));
- **Dataset → Asset Library**: Scattered assets are gathered into a single directory tree that can be governed, searched, subscribed to, and authorized, supporting drill-down by path, filtering by template/category/attribute, and full-text search, with permission grants and sharing at the subtree level (see [3.6.1 Data Catalog](./06-information-services/01-data-catalog.md));
- **Data Consumption → Service**: Humans browse through Explorer, view panels, and ask questions through AI Q&A; systems connect through REST API / JDBC / ODBC / Kafka / MQTT; AI Agents call directly through MCP. The interfaces differ, but all consume the same semantic model (see [15. Integrating with Other Systems](../15-integrating-with-other-systems/index.md)).

The three types of consumers each get what they need: humans do not need to remember table names and can query, view charts, and ask questions directly using element names, attribute names, and process section names; applications do not need to write a separate adapter for each data source — if the data source changes or a column name changes, one rebinding of the reference is enough; AI agents traverse the industrial ontology through MCP and access any element, attribute, or event with the same protocol. This is the most fundamental difference between IDMP and traditional time-series databases or traditional configuration platforms: what it manages is not tables and columns, but **data assets and semantic relationships**.

### 2. An Integrated Data Map and Data Catalog

Industrial scenarios have many data sources: time-series databases, relational databases, management systems such as MES/WMS/ERP, and file systems in various formats. A measurement point's time series is in TSDB, asset ledgers and model numbers are in MES or ERP, maintenance records are in documents, and alarms are in another system — data is organized in different ways by different systems and cannot be linked with one another. The first thing a data map must solve is integrating this multi-source information into the same semantics.

The industrial ontology does this with elements and attributes: every piece of data, regardless of where it comes from, is placed on an attribute of some element. Time-series data is ingested directly into TSDB, fields from business systems are referenced through federated queries, and documents and drawings are attached to elements as related documents; after integration, they share the same set of objects, the same names, and the same definitions, forming a **data map** and **Data Catalog** covering industrial data. For upper-layer applications, this layer hides the complexity of the underlying data:

- They do not need to care which system, cluster, database, or table the data resides in;
- They do not need to care whether the data type is a time-series point, a relational table, a file, an image, or a video;
- They do not need to care about differences in naming conventions, unit conversion, or sampling frequency.

Upper-layer applications only need to use the IDMP data path — `/Elements/A Chemical Group/Thionyl Chloride Plant/Main Reactor R-101/Process Temperature` — to access data, and IDMP handles the necessary mapping, transformation, and unit conversion. Raw data is "translated" once into engineering quantities containing business semantics.

Another result of integration is the object perspective: when you open an element, what you see is the current values and history of its attributes, events related to it, analyses configured for it, and panels and documents attached to it — data originally scattered across different databases and systems is gathered under the same object in the industrial ontology. Objects are not limited to equipment: an event, a batch, or a work order — anything that needs to be viewed as a whole in business terms can be the center of integration.

This is the industrial version of a Single View: not moving data to one place, but organizing it in one place, while the raw data remains in its original database.

### 3. A Relationship Network Centered on Industrial Objects

Industrial sites already contain a large number of relationships: this production line follows another line, this pump supplies that machine, two compressors serve as mutual backups, and this interlock protects that piece of equipment. These relationships are not something discovered through analysis; they exist objectively in the real world. They simply were not captured in the digital world in the past, and were scattered across P&ID drawings, wiring tables, operating procedures, and the minds of experienced technicians.

The industrial ontology treats each industrial object as a node and each relationship as an edge, describing and persistently storing their relationships with a graph: between elements there are strong references, weak references, and composition references, as well as horizontal relationships such as upstream/downstream, control, interlock, standby, feed, measurement, and impact propagation; every connection between objects, between attributes, or between objects and attributes carries a reference type that expresses its business semantics. A tree structure can only answer who is under whom; this network can answer who supplies whom, who controls whom, and whose problem will affect whom.

Once relationships are digitized and structured, they can be queried, traversed, and invoked: find out what is downstream of a piece of equipment, determine which parts a fault will affect, or let AI trace a root cause along the relationships. All objects and relationships layered together form an information mirror of the real industrial world in digital space — it appears to have the skeleton of a tree, but actually goes far beyond a tree, and is the foundation on which IDMP realizes the industrial ontology.

### 4. A Closed Loop from Describing and Understanding the Physical World to Influencing and Changing It

The first three points all describe the physical world: enabling people and applications to find data, see an object in full, and explain how objects are connected. But enterprises build data applications not only to understand, but also to act — the industrial ontology has another task: turning business judgments back into operations on the site, to influence and change the physical world.

To turn business judgments into operations on the site, the complex and varied operations must first be organized into reusable actions. TDengine action templates centralize these action definitions: all execution capabilities that can change the real-world state converge here, and what an element can do depends on which action templates it references; templates are attached to element templates, so equipment of the same type can inherit them together (see [3.4.1 Decision Actions](./04-decision-action-governance.md#341-decision-actions)). Once actions are defined, Data Tasks trigger their execution in specific scenarios: they can be initiated manually by a person or triggered by real-time analysis; command actions can also be scheduled by time, pushing setpoints, process parameters, or work tasks to external systems through command connectors. Notification, Feishu Task, IDMP Task, and Agent Task actions are handled by built-in system executors; Command Actions pushed outward leave a complete record (see [3.6.4 Data Tasks](./06-information-services/04-data-task.md)).

Without actions and tasks, AI can only stop at suggestions: finding a problem, giving a conclusion, and waiting for a person to handle it. With them, business judgments can become operations on the site — automatically lowering the temperature when it exceeds the limit, automatically creating a re-inspection task when batch quality is abnormal, and automatically adjusting the process when key parameters persistently deviate.

### 5. A Semantic Foundation for AI and Agents

AI has a unique requirement for data: it needs not only to "obtain" data but also to "understand" it. **Data without semantics is noise to AI** — for a reading of `4.7`, if you do not know which motor's vibration value it is, what its unit is, or where its normal range lies, the only thing AI can do is "hallucinate."

To enable AI to truly understand industrial data, at least four foundational capabilities are needed, and all four happen to be provided uniformly by IDMP's semantic system:

1. **Stable object identity** — an element is not a string, but a "business entity" with a path, a template, ownership, and upstream and downstream relationships. When AI reasons, it faces `Main Reactor R-101`, not `R101_TEMP`.
2. **Complete data context** — engineering units, upper and lower limits, target values, categories, operating conditions, related documents, and historical events together form the input for AI to judge "whether the current state is normal" and "what the deviation means."
3. **A traversable relationship network** — when AI performs root cause analysis or impact analysis, it traverses the network formed by elements, attributes, events, and panels along References, locating upstream and downstream nodes, finding similar events, and retrieving related materials.
4. **A unified access interface** — through **MCP (Model Context Protocol)**, an AI Agent can access any element, any attribute, any analysis, or any event using the same protocol, with no separate adaptation for each data source.

IDMP's built-in AI applications are all built on this semantic system (see [Chapter 8](../08-ai-powered-insights/index.md)): Zero-Query Intelligence proactively pushes panel and analysis suggestions based on the context of templates, attributes, and neighboring nodes; AI Q&A relies on the paths in the element tree and attribute references to map questions such as "the average current last week" to concrete elements and attributes; Panel Insights relies on attribute units and upper and lower limits to judge whether readings are normal; and Root Cause Analysis traces back layer by layer along references to events, Related Elements, related analyses, trigger attributes, other attributes of the same element, and upstream common points. The tasks AI can take on range from describing phenomena and answering facts to locating root causes and predicting impacts; the more complete the industrial ontology, the more powerful AI becomes.

This semantic foundation has comprehensive permission and audit governance: which elements AI can access, which relationships it can traverse, and whether it is allowed to write depend on the initiating user's role and element scope; the creation and modification of objects, as well as AI operations, are all recorded (see [3.4.2 Governance](./04-decision-action-governance.md#342-governance)).

It is precisely because this semantic system exists that AI agents on IDMP can cross scattered data sources and heterogeneous systems and complete the closed loop of **understanding → reasoning → answering → acting**. This is also the origin of TDengine's positioning as "**the industrial data foundation for the AI era**": the industrial ontology is the foundation and prerequisite for putting AI into practice in industrial scenarios.

## In This Chapter

The remaining seven sections of this chapter proceed layer by layer from the bottom up according to the industrial ontology architecture, with the final section explaining how to build it. Sections 3.5 and 3.6 each also contain subsections.

- 3.1 Elements — fields, creation, editing, deletion, and how element templates reuse the structure of the same type of asset;
- 3.2 Attributes — attribute data reference types, contextualization fields, child attributes, expression editor, attribute templates, and KPI attributes;
- 3.3 Object Relationships — element ownership, relationships between elements (relationship types, values, direction, and the equivalence of the two sides), system object mounting and functional references, and file references;
- 3.4 Decision Actions and Governance — the five action types allowed by the industrial ontology and their action templates, element-level authorization, permission boundaries for agents, audit tracing, and process loops (Human in the Loop);
- 3.5 Information Organization — why the industrial ontology is organized into three models: Asset Model, Graph Model, and Event Model; their positioning and value, static/dynamic differences, and entry points; and how the three work together;
  - 3.5.1 Asset Model — why a tree is the best starting point, the element directory tree, multiple trees and three reference types, and mounting rules for dependent objects;
  - 3.5.2 Graph Model — why a Graph Model is needed, how relationships are defined, how to view, filter, and edit the element relationship graph, and how to handle relationship anomalies;
  - 3.5.3 Event Model — individual events, batch events, Process Recipes, event organization, and event analysis;
- 3.6 Information Services — the four data services and the division of labor among them;
  - 3.6.1 Data Catalog — browsing the element tree, search and advanced filtering, groups and quick access, element filters and attribute filters, and locating data from events;
  - 3.6.2 Data Contextualization — context from three directions: elements, attributes, and events, and how they make a value readable;
  - 3.6.3 Data Standardization — unified naming, formulas and string builder conversion, units of measurement, templates, categories, and limits;
  - 3.6.4 Data Tasks — where tasks are initiated, how connectors work, how to view execution records, and the boundaries that must be observed;
- 3.7 Building an Industrial Ontology — starting from business scenarios and data preparation, using four bulk modeling tools to generate the element directory tree, then filling in business semantics and data objects, and improving the Asset Model, Graph Model, and Event Model, followed by continuous iterative maintenance.

Readers who only want to know how to get started can jump directly to 3.1 and 3.7; readers who want a systematic understanding of the industrial ontology should read in order.

<DocCardList />
