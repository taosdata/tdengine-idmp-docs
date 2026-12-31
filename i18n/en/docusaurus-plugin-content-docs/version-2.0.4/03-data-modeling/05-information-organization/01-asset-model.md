---
title: Asset Model
sidebar_label: Asset Model
---
# 3.5.1 Asset Model

The Asset Model is one of the three information organization models of the industrial ontology: it arranges elements into a hierarchy with a tree while mounting objects such as attributes, panels, analyses, and documents on the corresponding nodes. The element tree you see first after signing in to the system is the Asset Model. This section first explains why we use a tree, then how a tree organizes elements and the rules for element references and mounting.

## 3.5.1.1 Why Start with a Tree

Managing industrial organizations with trees is a practice that industrial software has built up over decades (AVEVA PI's asset framework and ABB / Siemens asset databases are based on trees). The advantages of a tree structure in industrial scenarios are concrete:

- **Intuitive** — isomorphic to organization charts and workshop layouts; a frontline shift supervisor understands it at a glance;
- **Efficient navigation** — drill down level by level to locate any equipment or measurement point; the path is the globally unique identifier;
- **Simple permissions** — subtree authorization is the most natural permission model for industrial systems: authorize a node, and everything beneath it inherits automatically (see [14.2 Accounts and Permissions](../../14-administration/02-accounts-and-permissions/index.md));
- **Bulk-operation friendly** — attributes, panels, analyses, and actions defined in an element template are automatically applied to elements created from that template, so assets of the same type do not need to be configured one by one;
- **Low maintenance cost** — adding, deleting, and editing elements, bringing them online or offline, and adjusting the organization are all local tree operations with a controllable scope of impact;
- **A natural fit for visualization** — the element tree sidebar, cascading selectors in panels, and event filters all reuse the same tree;
- **AI-indexing friendly** — the path itself is a data catalog index, and AI can locate assets without any additional structure.

For the vast majority of industrial scenarios, once the tree is built, more than half of the industrial data modeling work is already done. The remaining part — connections between elements that are not hierarchical — is covered in [3.5.2 Graph Model](./02-graph-model.md).

## 3.5.1.2 Element Tree

Elements are organized hierarchically, mapping the physical or logical structure of the industrial environment. The most typical form is:

```text
Enterprise
└── Plant
    └── Production Line
        └── Equipment
            └── Sensor
```

Every node is an element. The hierarchy is not arbitrary; it corresponds to real ownership relationships in the enterprise — which plants belong to the group, which lines are in the plants, and which equipment is on the lines. The path itself is a globally unique business identifier, for example `/Elements/A Chemical Group/Thionyl Chloride Plant/Main Reactor R-101`.

### 3.5.1.2.1 Multiple Trees: Different Perspectives on the Same Assets

The Asset Model supports maintaining multiple trees at the same time, each organizing the same set of elements from a business perspective:

| Asset perspective | Example hierarchy |
| ---------- | -------------------------------------- |
| Organizational structure | Group → Plant → Production Line → Equipment |
| Geographic location | Region → Site → Building → Zone → Equipment |
| Equipment type | Wind Turbine → Inverter → Sensor |
| Functional classification | Utilities → Power Meter → Phase Measurement |

Take a wind farm as an example: a wind turbine can appear in both the geographic hierarchy tree and the equipment-type hierarchy tree at the same time. Both views point to the same element and its data, with no duplication. This is supported by element references; see 3.5.1.3.

![Asset tree hierarchy — two perspectives on the same assets](../../images/03/aiready-tree.png)

Within the same tree, an element can appear only once; it can appear once in each of multiple independent trees.

### 3.5.1.2.2 What Each Node Carries

An element is more than a name. Each node carries:

- **Identity** — name, path, template, categories, and descriptive metadata;
- **Data** — attribute bindings linked to real-time and historical time-series data in TDengine TSDB;
- **Intelligent Analysis** — real-time analysis rules, anomaly detection, and alert conditions;
- **Visualization** — panels and dashboards automatically generated from templates;
- **Knowledge Base** — attached documents (operation manuals, P&ID drawings, calibration records), indexed by the AI engine;
- **Context** — annotations, geographic coordinates, and operational notes.

This is also what distinguishes the Asset Model from an ordinary folder structure: a folder tells you only where something is placed, while the tree also tells you what it is, who is responsible for it, and how it is used.

## 3.5.1.3 Element References

When a child element is created under a parent element, a **reference** is established between them. An element can have multiple references — meaning it can appear in more than one place in the element tree at the same time without being physically duplicated. This is similar to a symbolic link in a file system.

The **Parents** section of an element's General tab lists all current references — that is, every place the element appears in the element tree.

### 3.5.1.3.1 Reference Types

IDMP defines three reference types that control the behavior when an element or its parent element is deleted.

### 3.5.1.3.2 Strong Reference

The default reference type. An element with at least one strong reference always exists somewhere in the element tree. Deleting the element from one location only removes that reference — the element still exists where its other strong references are.

![Strong reference example](../../images/03/strong-ref.png)

In the diagram above, Wind Turbine-1 has strong references under both Wind Turbines and Site A. Deleting Wind Turbine-1 from under Site A removes only that reference — Wind Turbine-1 still exists under Wind Turbines.

### 3.5.1.3.3 Composition Reference

Used when an element is physically part of its parent — for example, a motor is a component of a wind turbine. A composition reference is a stronger bond: if the parent element is deleted, the child element is completely deleted from all locations, regardless of whether it has other references.

![Composition reference example](../../images/03/composition-ref.png)

In the diagram above, Motor-A has a composition reference under Wind Turbine-1 and also appears elsewhere. When Wind Turbine-1 is deleted, Motor-A is permanently deleted from all locations.

An element can have at most one composition reference.

### 3.5.1.3.4 Weak Reference

Used to make an element appear in an additional hierarchy without affecting its lifecycle. Weak references are informational — deleting a weak reference has no effect on the element or its other references.

![Weak reference example](../../images/03/weak-ref.png)

However, if all strong and composition references are removed, the element ceases to exist, and all its weak references are automatically cleaned up.

![Deleting the strong reference removes all weak references](../../images/03/weak-ref-del-strong.png)

### 3.5.1.3.5 Reference Rules

Element references follow these rules:

1. When creating a child element, the reference type can be set to **Strong** or **Composition**.
2. An element can have any number of weak references; removing a weak reference has no effect on the element.
3. An element can have at most one composition reference.
4. If an element has no composition reference, it must have at least one strong reference to exist.
5. If a parent element that has a composition reference is deleted, the child element is completely deleted from all locations.
6. If, after a deletion, an element's strong and composition references are both zero, all its weak references are automatically removed and the element no longer exists.

Element references determine **ownership and lifecycle**; they do not express "who controls whom" or "who affects whom." The latter are horizontal relationships; see [3.5.2 Graph Model](./02-graph-model.md).

## 3.5.1.4 Mounting Dependent Objects

The tree does more than organize elements. Objects such as attributes and annotations cannot exist on their own and must be mounted on an element — so the tree is also their mounting skeleton.

| Category | Meaning | Typical objects |
| -------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **Independent objects** | Do not depend on any other object for existence; they do form associations with other objects, but those associations are only "links," not dependencies for their existence | Elements, events, templates |
| **Dependent objects** | Cannot exist on their own and must be attached to an independent object; when the independent object is deleted, the dependent object disappears with it | Attributes (attached to an element or event), annotations (belonging to a specific object) |

For example:

- An **element** is an independent object — it connects to parent elements, child elements, and upstream and downstream elements through references, and is also referenced by analyses and events, but deleting a weak reference does not make it disappear;
- An **event** is an independent object — it points to elements and analyses through its "Associated Element" and "Associated Analysis" fields; even if the associated objects are deleted later, the event itself remains as a historical record;
- An **attribute** is a typical dependent object — it must be mounted on an element, and an attribute without its element is meaningless; delete the element, and the element's attributes disappear with it.

This distinction determines what the tree can and cannot manage: **the tree organizes the hierarchical skeleton among independent objects, and dependent objects naturally follow these independent objects.** Cross-level horizontal connections between objects cannot be expressed by a tree, however; they require a graph and a network — that is, the Graph Model.
