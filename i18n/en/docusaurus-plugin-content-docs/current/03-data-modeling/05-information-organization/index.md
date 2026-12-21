---
title: Information Organization
sidebar_label: Information Organization
---
import DocCardList from '@theme/DocCardList';

# 3.5 Information Organization

The data schema answers what information the industrial ontology contains and what the data looks like: what an element is, which attributes each element has, how different elements relate to each other, what operation options each type of object supports, and which users are authorized to perform them. With the data schema and basic information in place, the data must still be organized into a coherent whole before it can be queried and understood, and before AI can use it along that structure.

The industrial ontology uses three information models to organize this data: the Asset Model arranges elements into a hierarchy as a tree, the Graph Model expresses horizontal connections between elements as a graph, and the Event Model records production and business activities. This section first explains what each of the three models covers and how they differ; for details, see [3.5.1 Asset Model](./01-asset-model.md), [3.5.2 Graph Model](./02-graph-model.md), and [3.5.3 Event Model](./03-event-model.md).

## Why Three Models

Walk into a factory, and the people on site have roughly three kinds of questions to answer every day:

- Where is this piece of equipment, and who is responsible for it? — Open the element tree and follow the group, plant, and production line down until you find it.
- Who is upstream and downstream of it, who controls it, and what would be affected if it stopped? — This depends on the connections between equipment.
- How many batches ran today? Did a breaker trip at 14:20? During which part of the evening was cleaning taking place? — This depends on what happened.

The first two kinds of questions concern static structure: who owns a piece of equipment, what it is connected to, and which monitoring attributes it has. The third concerns dynamic processes: a shift, a batch, a fault — all happen to equipment and arise continuously. These two kinds of information cannot fit into the same information structure.

Static structure can be organized in two ways. One is **hierarchical ownership of equipment**: a group contains plants, a plant contains production lines, and a production line contains equipment and measurement points; each piece of equipment belongs to one production line. This is the organization most familiar to enterprises, and a tree expresses it most naturally: you can drill down level by level, locate assets by path, and authorize by subtree. The other is **horizontal connections between equipment**: upstream and downstream, feed, control, interlock, backup, impact propagation, and so on. These relationships point from one piece of equipment to another and often cross levels; a shared measurement point may be used by several lines. If you force horizontal connections into a tree, the tree is no longer a clean tree; they need a different form of organization — graphs and networks.

Dynamic processes are another matter entirely: they describe production and business activities and have a time window — a start time and an end time. A batch of products from material feed to finished product, an equipment fault, a cleaning and maintenance cycle — each has a beginning and an end. Such a process can span multiple equipment objects, may occur repeatedly, and its windows may overlap. A tree or a graph describes "who is where and who is connected to whom"; neither can answer "what happened at that time."

So the industrial ontology uses three models to implement information organization: the Asset Model manages hierarchy with a tree, the Graph Model manages connections with a graph, and the Event Model records production and business activities with events. They answer three questions respectively: What objects exist on the industrial site, where are they, and who is responsible for them? What is each object connected to, and who affects whom? What happened, and when?

The three information models change at different rates. The Asset Model is the most static, forming the underlying architecture and infrastructure of the entire production organization: once the structure of enterprises, plants, and production lines is built, it is generally not adjusted frequently; the Graph Model changes in small ways as equipment is added or removed and processes are adjusted, but is still largely static; the Event Model is entirely dynamic — production and business activities enter the industrial ontology as event frames that are continuously created and closed. You could say that the Asset Model is the plant's organizational structure and equipment inventory, the Graph Model is the pipelines and control relationships between equipment, and the Event Model is the daily production operation and activity record — the first two models rarely change, while the operational record is updated every day.

Ultimately, these three information models form an organic whole. Looking at the tree alone, you know only where equipment is and who is responsible for it, not how equipment affects one another; add the graph and you can see equipment connections and mutual impact, but still not specific production activities; and without the tree and graph, events have no platform on which to occur. At the bottom, the three information models share the same data schema — elements, attributes, templates, event templates, and so on — and differ only in how they organize information.

## Asset Model: The Static Foundation

The **Asset Model** organizes elements into a tree: a group contains plants, a plant contains production lines, and a production line contains equipment and measurement points; every node is an element, and an element's path is its unique identifier in the enterprise.

The Asset Model can maintain multiple trees at the same time, each organizing the same set of elements from a business perspective: you can build a directory tree for organizational structure, geographic location, equipment type, or functional classification. Take a wind farm as an example. A wind turbine can appear in both the geographic hierarchy tree and the equipment-type tree; the two views point to the same element and the same data, with no duplication. Multiple trees are supported by three types of references between elements — strong references, composition references, and weak references. A reference determines where an element appears in the tree, and also whether deleting a parent element removes the child only from the current location or from all locations (see [3.5.1.3 Element References](./01-asset-model.md#3513-element-references)).

The Asset Model gives data a stable catalog structure. The first thing users see after signing in to IDMP is this element tree; expand and drill down through the hierarchy, and you can go from the group to a measurement point on a specific piece of equipment. Say "the sterilizer on Line 3," and you can follow the tree down to the specific object. This directory tree is the mounting skeleton for all kinds of data objects and the basic unit of user permission management: attributes, analyses, panels, documents, and actions all use elements as their mounting nodes; user authorization also follows the tree — grant a node, and all child nodes beneath it inherit automatically.

The tree can serve as a starting point for industrial modeling because it is naturally isomorphic to an enterprise's organizational structure: it is intuitive enough for frontline staff to understand at a glance; you can locate equipment by drilling down a path, and the path itself is a globally unique business identifier; permissions can be granted once per subtree; and element templates let assets of the same type reuse the same attributes, panels, analyses, and actions instead of configuring each one individually. For most industrial scenarios, once the tree is built, more than half of the foundational work of industrial data modeling is complete. For the structure of the asset tree, multiple trees, and element reference rules, see [3.5.1 Asset Model](./01-asset-model.md).

## Graph Model: Horizontal Relationships Beyond the Hierarchy

A real industrial site is not just a tree: a sterilizer may be connected upstream to a mixing tank, lead downstream to a filling machine, and also depend on a steam boiler for heat; two pumps may serve as backups for each other. If this equipment stops, other equipment and production steps will be affected — horizontal connections that a hierarchy tree cannot express.

The **Graph Model** uses a graph to express these horizontal connections: nodes are objects such as elements, and edges are relationships between objects. Relationships must first be defined (relationship type, relationship value, relationship direction) and then applied to a specific pair of objects. With this network, users can find out what is downstream of a piece of equipment, which steps a fault will affect, and trace a root cause along the relationships.

The Graph Model covers not only horizontal relationships between equipment but also cross-level references among various kinds of data objects:

- **Elements and analyses, events, and panels**: an analysis references elements and attributes and generates events when its conditions are met; an event records its associated elements and analyses; a panel references elements and attributes to display data.
- **Attributes and attributes**: one attribute can reference another attribute in a calculation, and a limit can also be dynamically linked to another attribute.
- **Templates and instances**: a template lets instances inherit its definitions through a derived relationship; when the template changes, the change propagates along that relationship to the instances.

These connections cross levels and take many forms, and all are expressed through references. The relationships between objects can be drawn as a network graph — for example, centered on one piece of equipment, expanding its upstream and downstream, control, interlock, and backup relationships, with each edge carrying business semantics. The same object can appear in multiple trees and multiple views at the same time; as equipment is commissioned and processes go online, this network expands and updates.

Users can enter the element relationship view from the **Related Elements** tab in the element details: it expands first-degree and second-degree relationships centered on the current element, can be filtered by relationship type and direction, and lets you add, delete, and edit relationships directly in edit mode. For relationship semantics, see [3.3 Object Relationships](../03-object-relations.md); for relationship graph operations, see [3.5.2 Graph Model](./02-graph-model.md).

## Event Model: Recording Production and Business Activities

The Asset Model and Graph Model describe the static structure; the Event Model addresses dynamic production and business processes.

An event (often called an event frame in industry, Event Frame) is a discrete operational record with a definite start time, end time, and duration: a pump trip, a temperature exceedance, the completion of a batch phase, or the start of a maintenance window can all be an event. An event's structure is defined by an event template and includes its name, start and end times, severity, category, associated elements, and custom attributes; it is usually generated automatically by a real-time analysis attached to an element when conditions are met, and can also be imported from systems such as MES or from CSV files.

The Event Model is the most dynamic of the three information models, and it adds business time semantics to data: from a temperature curve alone, you cannot tell which segment is startup, which is normal production, and which is cleaning; only by overlaying events can you split the data by batch and by process step for comparison and traceability. Around a single event, IDMP covers a full chain of capabilities: real-time triggering, alert notification, event acknowledgment, detail viewing, the Analysis Workbench, and root-cause analysis.

The most common kind is a single event, which records only one specific activity. An event can also contain several child events to express details at different levels or with different severities of the same situation (see [Chapter 6](../../06-events/index.md)). More complex than a single event is a combination of multiple events with business semantics, such as a batch event — the set of events a batch of products goes through from material feed to finished product. A batch production run goes through multiple process steps such as batching, reaction, and cooling, and each step can be further divided into smaller production phases; different steps involve different equipment and have different process parameters and requirements. Only when these events are organized by time and hierarchy can they correspond to an actual production activity.

To organize a series of individual events into a complete batch, business semantics must be defined and managed in advance:

A **Process Recipe** (Recipe) defines the business logic and relationships between events. A Process Recipe answers "how should this batch of products be produced," while specific events answer "how production was actually completed." IDMP's Process Recipe management draws on the production process hierarchy semantics of ISA-88, splitting production into levels such as order, batch, unit, operation, and phase. For each level, you configure which attribute it groups by, which event template it binds, and which events enter this Process Recipe. Events are grouped by the specified attribute values and summarized level by level at management granularities such as batch and order, reconstructing the event hierarchy.

A **batch event** (Batch) is a composite set of events organized by Process Recipe from a business perspective: a batch is a product management unit with the same quality requirements and similar production conditions, and it is the foundation of quality management. A batch of products may consist of several process step events such as batching, reaction, and cooling, and is the smallest unit for service delivery, production execution, and quality management. Only when different batches are aligned to the same process steps and phases under the same recipe can the process parameters of multiple batches be compared and analyzed — something a single event cannot do.

So the Event Model of the industrial ontology has two layers: single events are managed as event frames, and composite batch events are organized by Process Recipe, providing complete coverage of actual production activities. With the Event Model, you move from the equipment perspective to the production perspective, quickly analyzing and comparing single events or batch events at multiple levels (see [6.9 Batch Analysis Workbench](../../06-events/09-batch-analysis.md)).

Users can view all events under **Events** in the IDMP top navigation bar (the global event view), or view events for an element and its child elements on the element's Events tab. On the event list page, after you select a preconfigured Process Recipe, the event list is displayed and summarized at multiple levels according to the information structure defined by the Process Recipe, making batch events easy to see at a glance. For the structure of the Event Model and recipe levels, see [3.5.3 Event Model](./03-event-model.md).

## Positioning and Combination of the Three Information Models

| Comparison item | Asset Model | Graph Model | Event Model |
| ---------- | -------------------------- | ------------------------ | ---------------------- |
| Question answered | What objects exist, where they are, and who is responsible for them | How objects are connected and who affects whom | What happened, and when |
| Organizational form | Tree | Graph | Events/batches + Process Recipe |
| Change characteristics | Most static, underlying architecture | Local adjustments, overall static | Fully dynamic, continuously produced |
| What it organizes | Element hierarchy and mounting | Relationships between elements | Production and business activities and batches |
| Entry point | Explorer element tree | Element's Related Elements | Events, Batch Analysis Workbench |

Note that an information model is only a way of organizing data and information. The same element can be found in all three information models: in the Asset Model it is a node in the asset catalog tree; in the Graph Model it is connected to multiple other pieces of equipment; in the Event Model it appears in batch after batch of production events. From an element you can open the relationship graph and see the events it participates in; from an event you can get back to the element; and from a batch you can expand to the events of each process step.

Users can choose which information model to view according to the business question they need to answer: to find equipment, inspect data, or configure permissions, use the Asset Model; to trace upstream and downstream and the scope of impact, or monitor fault propagation across equipment, use the Graph Model; to see when and in which batch a production run or anomaly occurred, use the Event Model.

When AI uses the industrial ontology, it also retrieves information along these three information models: the Asset Model gives AI equipment identity, attribute ownership, and data scope, so that data queries can land on specific objects in the industrial ontology; the Graph Model gives AI causal hypotheses and impact paths, so that root-cause analysis can trace upstream and downstream along the production line; the Event Model gives AI production events with time and business context, making it possible to analyze and optimize actual production behavior.

The more complete the information organization models, the more complex the tasks AI can take on: from describing phenomena and answering factual questions to locating root causes and predicting impact (see [Chapter 8](../../08-ai-powered-insights/index.md)).

<DocCardList />
