---
title: Data Contextualization
sidebar_label: Data Contextualization
---
# 3.6.2 Data Contextualization

A column named `current` in a database table is just a number. It becomes meaningful only when you know which meter produced it, where that meter is installed, what physical unit the value is in, and what range is considered normal. **Data contextualization** is the process of attaching this background knowledge to data — turning raw measurements into rich, queryable, AI-ready industrial data assets.

TDengine IDMP builds data context through three complementary mechanisms: elements, attributes, and events. Each mechanism provides information from a different dimension, and together they give every data point complete industrial semantics.

## 3.6.2.1 Why Contextualization Matters

As described in [Section 1.2](../../01-introduction.md#12-why-industrial-data-foundations-matter-in-the-ai-era), AI cannot process data without context. A vibration reading of `4.7` means nothing to any AI system unless it knows which motor produced it, what physical unit the value is in, what the normal operating range is, and what was happening on the production line at that time. Without contextualization, data is just a data silo — no matter how advanced the algorithm, it has nothing to reason about. This is exactly why TDengine IDMP sits between the time-series database and the intelligence layer: it is the semantic layer that turns raw storage into something AI can reason about, and a key bridge from displaying data to understanding data.

But the value of contextualization goes far beyond AI. Even before AI, the cost of making tacit knowledge explicit appeared in other ways: knowledge held in the minds of experienced engineers could not be passed on; data analysis teams had to rebuild the same data mappings in every new project; and operations staff spent hours tracing signals back to specific equipment when problems arose. Contextualization encodes knowledge about business operations into the data model itself, which reduces this repetitive work and also lets this knowledge be retained over the long term, searched, and used by different users and systems.

The work of industrial data modeling is building this knowledge layer. Every element description you configure, every unit you set, every limit you define, and every document you attach is part of this knowledge layer, and later analyses and AI queries will use all of them.

## 3.6.2.2 Context from Elements

An element represents a physical or logical asset. The contextual information attached to an element describes what that asset **is**:

- **Name and hierarchy:** The element's name and its position in the element tree tell users and systems which asset they are looking at and how it relates to other assets (plant → production line → equipment → sensor).
- **Template:** Identifies the asset class this element belongs to, so users immediately know its expected attributes and behavior.
- **Categories:** Business-level tags (such as asset type, system, or status) that make elements filterable and groupable in a large asset catalog.
- **Description:** A readable statement of what the asset is used for or what it represents.
- **Location:** GPS coordinates (longitude, latitude, altitude) that place the asset on a map and support spatial analysis.
- **Additional Attributes:** Free-form key-value pairs for storing static asset metadata that does not change over time: manufacturer, model, serial number, installation date, rated specifications, maintenance contact, and so on.
- **Related Documents:** Engineering manuals, P&ID drawings, calibration reports, and other reference files attached directly to the element. These documents are indexed by the AI engine and used to provide more accurate, asset-specific answers in AI Q&A.
- **Annotations:** Free-text notes recorded by engineers or operators, such as maintenance records, incident reports, or configuration change notes.

All of this information is searchable and available to every feature of TDengine IDMP — dashboards, analyses, event detection, and AI Q&A — so that users can understand what the data means without consulting across systems.

## 3.6.2.3 Context from Attributes

An attribute represents a specific measurement of an element. The contextual information attached to an attribute describes what that measurement **means**:

- **Description and Categories:** A plain-language explanation of what is being measured, and category tags that group related attributes together.
- **Engineering Units:** The UOM Class, Default UOM, and Display UOM tell the system and users what physical quantity is being measured and in what unit it is expressed. TDengine IDMP uses this information to perform unit conversions automatically in visualizations and analyses.
- **Limits:** The Lo, LoLo, Hi, HiHi, Target, Minimum, and Maximum thresholds define the normal operating range of the measurement. These limits drive event detection, alarm coloring in dashboards, and the AI engine's assessment of whether the current state is normal.
- **Additional Properties:** Custom key-value pairs for storing measurement-specific metadata, such as the instrument tag (e.g., `TIT-101`), calibration date, sensor manufacturer, or measurement range.

Without this context, `5.45` is meaningless. With it, TDengine IDMP knows this is the `em-12` meter's `5.45 A` current, with a range of 0–10 A, and that exceeding 8 A should trigger a high alarm.

The IDMP platform manages this attribute context information centrally as key data objects, enabling unified definition, global reference, and dynamic update of this context information. Users can configure context information in an element template, and users can also configure different context information for a specific device. Either way, it is configured only once and is available globally. Once configured, this context automatically becomes a data object that can be widely referenced in the IDMP platform — reference lines on visualization panels, trigger conditions in real-time analysis, and calculation variables in attribute expressions all point to the same definition. For concepts related to limit management, see [Limit Management](https://www.taosdata.com/tdengine-engineering/36580.html).

![Attribute details: engineering units, data reference, limits, forecast configuration, and additional properties](../../images/03-attribute-settings.png)

## 3.6.2.4 Context from Events

Events add a temporal dimension to context. When an event rule triggers — for example, when current exceeds the HiHi limit, or when equipment switches from running to stopped — TDengine IDMP records what happened, when it happened, and on which asset.

This event history provides context for time-series data in a way static metadata cannot: it annotates specific moments in the data stream with operational meaning. When a user or the AI engine reviews the history of an attribute, the associated event records make it possible to distinguish normal operating fluctuations from alarm conditions, planned shutdowns from unexpected failures.

Event configuration and management are covered in detail in Chapter 6. Their role in the data model is to provide dynamic, condition-driven context that complements the static context provided by element and attribute metadata.

![Event details: template, severity, reason and current value, related elements, and related analyses](../../images/03-event-detail.png)

## 3.6.2.5 Using Data Contextualization

The previous sections described where context is attached and what carries it: elements, attributes, and events. Once configured, people, AI, and other systems all read the same definition — no one needs to maintain a separate unit table, limit table, or document catalog.

| Consumer | Entry point | Context used |
| --- | --- | --- |
| People and users | Explorer, panels, dashboards, real-time analysis, events | Element name and hierarchy, description, categories, location, additional attributes, related documents, annotations; attribute engineering units, limits, and unit conversion; event records |
| AI and agents | AI Assistant, AI Functions, MCP | Context of the current element and page, related document index, attribute units and limits, event semantics |
| Other systems | Client SDK / OpenAPI, MCP, IDMP CLI | Element hierarchy, attribute metadata and data references, event records |

**People and users**: When you open an element or attribute, you see the name, description, related documents, annotations, and the value in its current unit; limits determine alarm coloring on panels and trigger conditions in real-time analysis, while reference lines, trigger conditions, and calculation variables in expressions point to the same unit and limit definition.

**AI and agents**: The AI Assistant brings the current element, the current page, and manually added elements when asking a question; AI Functions automatically collect context based on the page; related documents attached to an element are indexed by AI to give answers more specific to that asset. With unit, range, and ownership, `5.45` is understood as "the `em-12` meter's `5.45 A` current, range 0–10 A".

**Other systems**: The client SDK can read elements, attributes, time-series metrics, and events; the MCP interface reads the element hierarchy, current and historical attribute values, events and alarms, and can also retrieve metadata such as element templates, standard attributes, and event semantics; the IDMP CLI provides the same capabilities.

Visibility is still determined by roles and element scope, consistent with the Data Catalog. Data Contextualization does not create new data; it determines how well the same value can be understood — only when unit, range, ownership, and the events that occurred are attached does a number become something you can base a judgment on.
