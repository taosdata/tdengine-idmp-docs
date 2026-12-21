---
title: Graph Model
sidebar_label: Graph Model
---
# 3.5.2 Graph Model

Connections on an industrial site are not only about "who belongs to whom," but also about "who affects whom." The Asset Model arranges hierarchy as a tree and answers the former; the horizontal connections between equipment that cross levels need to be organized in a graph — that is the Graph Model.

This section first explains why the Graph Model is needed and in which scenarios it provides value, then how relationships are defined and how the relationship graph is viewed and edited.

## 3.5.2.1 Why the Graph Model Is Needed

A clean-water tank controls an outlet pump house, two pumps serve as mutual backups, one interlock protects another set of equipment, one piece of equipment feeds multiple production lines, and one shared measurement point is used by several process sections. These relationships cross levels, and forcing them into a tree only deforms the tree. They used to be scattered across P&ID drawings, wiring tables, and the experience of senior engineers, never captured in a system.

The Graph Model uses a graph to express these horizontal connections: elements are nodes, relationships are edges, and every edge has a clear business meaning — upstream and downstream, feed, control, interlock, backup, measurement, impact propagation, and so on. It answers the question "who affects whom":

- **Impact analysis**: when equipment stops, a parameter exceeds its limit, or a process is interrupted, follow the relationships to find the affected downstream equipment and production lines;
- **Root-cause tracing**: after an event occurs, search upward along upstream/downstream, feed, and control relationships to narrow the investigation;
- **Interlocks and backups**: identify which pieces of equipment back each other up and which interlocks protect this equipment, providing a basis for operation and maintenance;
- **Shared measurement points**: identify the multiple production lines affected by one shared measurement point, so you do not focus on only one line and miss a systemic anomaly.

These relationships are not inferred by the system. They already exist in the real physical world and used to be scattered across P&ID drawings, wiring tables, and the experience of site personnel; the system merely captures these connections and turns them into explicit relationships for later analysis, visualization, and AI use. Relationships must be configured into the system, and they usually need confirmation by business personnel.

A relationship describes a connection or influence between objects; it does not equal causation. Upstream/downstream, feed, and control connections can provide clues for root-cause analysis and narrow the investigation, but determining the actual cause still requires deeper analysis that combines process mechanism models, equipment principles, and actual data.

## 3.5.2.2 Relationship Definition

The underlying structure of the Graph Model is a graph and network. A graph consists of vertices and edges: vertices are the nodes in the network graph, which in IDMP are mainly objects such as elements and equipment; edges are the connections between these objects.

Both vertices and edges must be defined in advance. Vertices come from elements already built in the industrial ontology; edges — the connections between elements and equipment — are defined by three aspects:

1. **Relationship type** — an enumeration set, for example "Control and Redundancy Relationships."
2. **Relationship value** — a specific value under the type, for example "Control" and "Interlock" under Control and Redundancy Relationships.
3. **Relationship direction** — from the owner's perspective, whether the relationship points to the counterpart, to the owner, both ways, or is undirected.

Relationship definitions are managed through **enumeration sets**. IDMP currently includes three built-in relationship enumeration sets: Process Relationships, Control and Redundancy Relationships, and Fault Impact and Propagation Relationships. Each set contains a group of business definitions for relationships, such as Feeds, Upstream Of / Downstream Of, Measures, Controls, Interlocks, Affects, and Backs Up. You can use them directly, edit existing sets in Libraries, or create your own relationship enumeration sets as needed (see [13.1 Enumeration Sets](../../13-libraries/01-enumeration-sets.md)).

Once defined, relationships are applied to specific objects through elements' **element reference (Element) type attributes**: when you create a relationship on the center element, a paired attribute is generated on the counterpart element, and both sides are stored at the same time.

![Enumeration set: Process Relationships](../../images/03-enumeration-set-process-relationships.png)

:::note
The full semantics of relationship type, value, direction, and owner are explained in [3.3 Object Relationships](../03-object-relations.md); this section covers only how to define and maintain relationships in the UI.
:::

## 3.5.2.3 Viewing Relationships

In **Explorer**, select an element in the element tree on the left, then click **Related Elements** in the tab bar at the top of the detail pane; the page loads the relationship graph centered on that element. This element is called the **center element** and is shown highlighted; the Related Elements tab appears only after you select a specific element.

The page has three parts: the top toolbar contains three filters — Display Depth, Relationship Type, and Relationship Direction — plus operations such as Edit, Save, Refresh, and Collapse panel; the middle is the relationship graph canvas, with elements as nodes and relationships as edges; the right panel shows the name, path, description, and direct relationship list of the currently selected element.

![Related Elements relationship graph for Main Reactor R-101](../../images/03-relationship-graph.png)

Nodes in the graph fall into several categories: the center element is highlighted and cannot be deleted; elements directly connected to the center element are first-degree elements and are displayed normally; elements reachable through indirect relationships are second-degree and higher elements and are displayed in a de-emphasized style, available only for viewing and navigation; where a relationship still exists but its target element has been deleted, the node is displayed in a warning-colored dashed style and named "Element deleted." Node names are centered inside the circle, at most two lines, with overly long names truncated by an ellipsis; the full name can be viewed in the right panel. The arrow direction on an edge is determined jointly by the relationship direction (Outgoing, Incoming, Bidirectional, or Undirected) and the relationship owner; for details, see [3.3.2.2 Relationship Direction](../03-object-relations.md#3322-relationship-direction).

By default, the relationship graph shows two levels of relationships and is built through **layer-by-layer loading**: it first loads the center element's first-degree relationships and renders them immediately, then loads the second degree with the first-degree elements as the frontier, merging layer by layer until it reaches the number of levels set by Display Depth in the toolbar (Levels 1 through 7). The deeper the level, the more nodes and edges; when the display limit is exceeded, the page shows "The relationship limit was reached. Only partial results are shown." In this case, reduce the level or filter first.

Clicking a non-deleted node in the graph updates the right panel to show that node's name, path, description, and direct relationship list. At the same time, its first-degree relationships are **incrementally merged into the main graph**, so you can continue exploring outward along relationships while the center element of the main graph remains unchanged. Clicking a deleted node does not initiate a load; the right panel shows "The related element has been deleted." The relationship table in the right panel lists source node, target node, relationship type, relationship value, and relationship direction. The collapse/expand button at the far right of the toolbar can collapse or expand the right panel.

The toolbar filters can be combined, but the two types of filter have different semantics:

- **Relationship Type** (multi-select) acts on all edges in the graph, including indirect edges, keeping only the selected types; the result may contain multiple disconnected subgraphs;
- **Relationship Direction** (multi-select) acts only on first-degree edges directly connected to the center element; indirect edges are always retained. After filtering, orphan nodes disconnected from the center element are automatically removed, ensuring the result graph is connected with the center element as its root.

Filters are disabled in edit mode; before entering edit mode, use them to determine the scope of relationships you want to maintain.

## 3.5.2.4 Editing Relationships

The relationship graph supports maintaining relationships directly related to the center element in edit mode. Editing uses a draft-and-batch-save model: all operations are first recorded as front-end drafts and submitted all at once after you click Save.

- **Entering and exiting edit mode**: click **Edit** in the toolbar to enter; the buttons then become **Save** and **Discard**. Save submits all drafts, exits edit mode on success, and refreshes the graph; Discard drops all unsaved changes and exits. If you switch the center element while there are unsaved drafts, the system prompts you to save or discard.
- **Adding a relationship from the center element**: in edit mode, click the center element and select **Add relationship**, then select the counterpart element, relationship type, and relationship value. After confirmation, the relationship is added to the graph as a draft (not yet written to the backend), and it takes effect after you click Save. The owner of this relationship is the center element.
- **Adding a relationship from another node**: in edit mode, click a first-degree or second-degree element and select **Add relationship**. The counterpart element is locked to the center element; you only need to select the relationship type and relationship value. After saving, the relationship is written to the clicked node, whose owner is that node.
- **Dragging in an element to create a relationship**: in edit mode, drag an element from the element tree on the left onto the canvas; when released, it becomes a white dashed isolated draft node. Click the node to **Add relationship** (with it as the owner and the center element as the counterpart), or **Remove object** (removes it only from the canvas and does not delete the real element). If the dragged element is already in the graph, the page shows "This element is already in the relationship graph; there is no need to add it again."
- **Editing and deleting direct edges**: in edit mode, click a direct edge (an edge directly connected to the center element) to edit its target element or relationship value, or to delete it. Indirect edges at the second degree and higher are read-only and have no edit entry; to change an indirect edge, first make one of its endpoints the center element so that the edge becomes direct.
- **Maintaining relationships from the right panel**: the relationship list in the right panel offers an edit/delete menu only when the center element is selected; when another node is selected, the list is read-only.
- **Deleting and batch saving**: deleted edges first remain on the graph as red dashed lines (pending deletion) and take effect in a batch after you click Save; deleting a draft edge that has not been saved cancels the corresponding create command. All additions, modifications, and deletions are combined into one batch submission, and the backend executes them within the same element transaction. If any command fails, the whole batch rolls back, and the front end keeps the drafts and edit mode.

![Add relationship dialog: counterpart element locked to the center element Main Reactor R-101](../../images/03-add-relationship-dialog.png)

## 3.5.2.5 Handling Dangling Relationships

When the element a relationship points to has been deleted, the relationship remains in the graph as a **dangling relationship**:

- The missing element is shown as a warning-colored dashed node named "Element deleted";
- The right panel shows "The related element has been deleted. Check the attribute that maintains this relationship."
- You can delete this dangling relationship in edit mode to clean up the dangling attribute left in the owner element.

When a target element is deleted, the system does not automatically modify other elements' attributes, so relationship attributes in other elements that point to that element remain and become dangling relationships that must be cleaned up explicitly.

## 3.5.2.6 FAQ

**Q: Why can't I see the relationships between certain elements?**

A: The relationship graph is centered on the currently selected element and shows only relationships connected to it (within its expansion depth). Make sure the selected element actually maintains relationship attributes, or is pointed to by other elements' relationship attributes. Also check whether Display Depth is set too low and whether filters have excluded the target relationships.

**Q: Why is the arrow direction different from what I expected?**

A: The arrow direction is determined jointly by the **relationship direction** and the **relationship owner** — the relationship direction describes where the relationship points from the owner's perspective, while the owner determines which element stores the relationship attribute. Depending on the combination, the arrow may point from the owner to the counterpart or from the counterpart to the owner:

| Relationship direction | Who the owner is | Arrow in graph |
| ----------------------- | ------------ | ------------------ |
| Outgoing | Current element | Current element → counterpart |
| Outgoing | Counterpart element | Counterpart → current element |
| Incoming | Current element | Counterpart → current element |
| Incoming | Counterpart element | Current element → counterpart |
| Bidirectional | Either side | Arrows on both ends |
| Undirected | Either side | No arrow |

For example: the counterpart element maintains a relationship whose direction is "Incoming." From the current element's perspective, the arrow points to the counterpart (that is, "Outgoing"). Therefore, if the arrow direction does not match your expectation, check both the relationship's **direction value** and its **owner**.

**Q: Why can't some edges be edited?**

A: Only **direct edges** directly connected to the center element can be edited; **indirect edges** at the second degree and higher are read-only. If you need to edit an indirect edge, first switch to the center element for which that edge is a direct edge.

**Q: Why is no relationship established immediately after I drag an element in?**

A: Dragging an element in only creates an **isolated draft node**; the purpose is to let you organize the canvas first and then explicitly decide whether to add a relationship. Click the draft node, select "Add relationship," and save.
