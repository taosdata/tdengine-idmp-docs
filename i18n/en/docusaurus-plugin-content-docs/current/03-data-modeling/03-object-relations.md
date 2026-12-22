---
title: Object Relationships
sidebar_label: Object Relationships
---
# 3.3 Object Relationships

The data schema layer of the industrial ontology needs to describe which objects exist in the ontology and which relationships connect them. Sections 3.1 and 3.2 covered the objects themselves; this section covers how objects relate to one another.

A relationship is not optional extra information. Which production line a piece of equipment comes from, what it sends downstream, which piece of equipment controls it, and who is affected when it fails — these relationships are scattered across wiring tables, process manuals, and the heads of experienced operators. As long as they are not recorded explicitly, the data remains a collection of islands: people cannot see the whole picture, applications cannot align with one another, and AI has nothing to reason from.

The objects involved in relationships are not only elements. Elements are, of course, the main actors: attributes belong to elements (3.1, 3.2), elements can reference files, videos, and web pages, and system objects such as dashboards, real-time analyses, events, panels, actions, and Related Documents are attached to elements; elements also have business-semantic relationships with one another. From the perspective of business management, these relationships fall into four categories:

| Relationship | What it is | How it is managed | Details |
| --- | --- | --- | --- |
| **Element ownership** | Where an element sits in the element tree and whom it belongs to | The parent-child hierarchy of the tree, expressed with strong, weak, and composition references | [3.3.1](#331-element-ownership) |
| **Element relationships** | Business-semantic relationships between elements, such as feeding, control, and impact | Enumeration sets define the relationship type; relationship attributes on elements store the values | [3.3.2](#332-relationships-between-elements) |
| **Functional references** | System objects such as panels, analyses, events, and Related Documents attached to elements | Objects are mounted on the element tree, and permissions follow the element tree | [3.3.3](#333-functional-references) |
| **File references** | Files, videos, and web pages that an element points to | Object-type attributes | [3.3.4](#334-file-references) |

![Form for creating a relationship attribute: value type set to the object type Element](../images/03-relationship-attribute-form.png)

## 3.3.1 Element Ownership

Where an element sits in the element tree and whom it belongs to is determined by the tree's parent-child hierarchy. When a child element is placed under a parent element, a reference is established between the two. References come in three types: strong, weak, and composition. An element can appear in multiple places in the tree through multiple references without being duplicated. The reference type determines whether the element still exists when one reference is deleted, and whether child elements are deleted along with a parent element.

These references are edited directly in the element tree, not through attribute values. For the complete rules, see [3.5.1.3 Element References](./05-information-organization/01-asset-model.md#3513-element-references).

## 3.3.2 Relationships Between Elements

Business relationships between elements are expressed through **relationship attributes** on elements: set an attribute's value type to object type and select `Element`, and it becomes a relationship attribute that points to another element. A reference is a directed triple:

> `(Element A, Element B, Relationship Type)` — a directed connection with business semantics exists from A to B. The triple gives the two ends of the connection and its type; the specific value and direction are described by the relationship value carried by this relationship attribute.

Only when both ends are elements do you need to choose a **relationship type** (see [13.1 Enumeration Sets](../13-libraries/01-enumeration-sets.md)). IDMP provides three preset relationship enumeration sets that you can use directly or extend as needed:

| Enumeration set | Values | Questions it answers |
| --- | --- | --- |
| **Process Relationships** | Feeds / Fed By, Upstream Of / Downstream Of, Measures / Measured By | Who supplies whom, who is upstream of whom, who measures whom |
| **Control and Redundancy Relationships** | Controls / Controlled By, Interlocks / Interlocked By | Who controls whom, who interlocks with whom |
| **Fault Impact and Propagation Relationships** | Affects / Affected By, Backs Up / Backed Up By | Who is affected when something goes wrong, who takes over when the other fails |

Mutual backup sits under Fault Impact and Propagation Relationships because it answers the question "this one is down, who takes over"; Control and Redundancy Relationships in fact contains only two groups of values, control and interlock, each with a forward and a reverse direction. Lateral relationships do not change an element's ownership. They do not fit in the tree, and forcing them in would only deform the tree, so the Graph Model organizes and presents them ([3.5.2 Graph Model](./05-information-organization/02-graph-model.md)).

The idea is consistent with **OPC-UA**'s Reference / ReferenceType system: nodes are interconnected through named ReferenceTypes that express composition, attribute ownership, event triggering, and other relationships. IDMP extends this mechanism to industrial data as a whole.

### 3.3.2.1 The Two Sides of a Relationship Are Equivalent

Every relationship is formed jointly by two elements, and **the two sides are completely equivalent: there is no "maintaining side" or "referenced side"**. When a relationship is created, IDMP stores an "element reference" type attribute on each of the two elements: the attribute on the initiating side stores the selected relationship value, and a paired attribute is generated automatically on the counterpart element to store the reverse value of the pair. For example, after a "Controls" relationship is created from "Clean-water Tank CW-01" to "Outlet Pump House", the attribute `Controls1` appears on "Clean-water Tank CW-01" and the attribute `Controlled By1` appears automatically on "Outlet Pump House"; the two attributes point to each other. The relationship can therefore be seen from either element, and an edit or deletion on either side is reflected on the other.

Which side the arrow on the graph points to is determined by the relationship value; see 3.3.2.2 Relationship Direction.

### 3.3.2.2 Relationship Direction

Direction is defined on the relationship value. Values in a relationship enumeration set are defined as "value pairs": a **directed** pair contains a forward value and a reverse value, such as "Controls" and "Controlled By"; a **bidirectional** or **undirected** pair has only one value. The arrow on the graph is determined solely by the relationship value and is independent of which element you view it from. From the perspective of a given element:

| Direction | Meaning | Arrow on the graph |
| --- | --- | --- |
| **Outgoing** | The element holds the forward relationship value | Single arrow, from this element to the other side |
| **Incoming** | The element holds the reverse relationship value | Single arrow, from the other side to this element |
| **Bidirectional** | Bidirectional semantics, for example mutual backup | Arrows on both ends |
| **Undirected** | No explicit direction | No arrow |

Edge labels on the relationship graph always show the name of the forward value, while the relationship name in the right panel is shown from the perspective of the currently selected element: the side that holds the forward value sees the forward name, and the other side sees the reverse name.

### 3.3.2.3 Relationship Type and Value

Every relationship belongs to a **relationship type** (an enumeration set) and takes one **relationship value** from that set to describe its specific semantics. For example, if the relationship type is "Control and Redundancy Relationships", the value can be "Controls", "Controlled By", "Interlocks", or "Interlocked By". The type and its values are predefined in the enumeration set; a change in one place applies at once to every relationship that references the type.

TDengine maintains relationship type definitions centrally in enumeration sets; a concrete reference is an instance stored as an object-type attribute on an element. A "relationship" in IDMP is therefore not a separate table but an attribute — which also lets it naturally inherit the permission, template, and search capabilities of attributes.

Relationship attributes are stored once on each side: regardless of the relationship direction, when you create a relationship on either element, a paired attribute is generated on the other element. Batch edits are submitted as a whole transaction; if any one fails, the whole batch rolls back, so no single relationship is left without its counterpart.

## 3.3.3 Functional References

Elements are not only modeling nodes but also mount points for system objects. Dashboards, real-time analyses, events, panels, and actions each have their own tab on the element detail page; annotations and Related Documents are in the expandable area of the General tab.

The relationships between these objects and elements describe "who uses whose data and who triggers whom":

- **Real-time analyses** reference elements and their attributes as computation targets (see [Chapter 7](../07-real-time-analysis/index.md)); a state change in an element or attribute **triggers** an analysis;
- An analysis **generates events** when its trigger condition is met and event generation is configured (see [Chapter 6](../06-events/index.md)); events point to elements and analyses through the "Associated Element" and "Associated Analysis" fields, and record a context snapshot of the relevant attributes when they occur (see [6.4 Event Detail](../06-events/04-event-detail.md));
- **Panels and dashboards** reference elements and their attributes to display trends and patterns (see [Chapter 4](../04-visualization/index.md));
- **Actions** are defined in action templates; what an element can do depends on which action templates it references (see [3.4.1 Decision Actions](./04-decision-action-governance.md#341-decision-actions));
- **Templates and instances** have a derived relationship: once a template is modified, the change propagates along this reference to every instance derived from it (see [3.1.5 Element Templates](./01-elements.md#315-element-templates)).

**Related Documents** for elements and element templates are also attached here: upload manuals, P&ID drawings, calibration reports, and other files in the Related Documents area of the General tab, and the documents are attached to that specific element (or template) in the element tree. They do not occupy an attribute slot and are indexed for use by the AI engine (see "Related Documents" in [3.1.1 What Is an Element](./01-elements.md#311-what-is-an-element)).

System objects are attached to the element tree, and permissions follow the element: if a user has no access permission for an element, they cannot see the panels, analyses, events, Related Documents, and other objects attached to it (see [3.4.2 Governance](./04-decision-action-governance.md#342-governance)). The attachment relationship answers only "which element this object belongs to"; for business semantics between elements, see 3.3.2.

## 3.3.4 File References

Elements can also reference files. Simply set an attribute's value type to **object type** and choose `File` (file; documents are files too), `Video` (video), or `URL` (web page); the attribute value is then a file, a video, or a web address — files and videos can be uploaded or supplied as links, and a web page is entered as a URL. Such attributes usually do not need a data reference configured.
