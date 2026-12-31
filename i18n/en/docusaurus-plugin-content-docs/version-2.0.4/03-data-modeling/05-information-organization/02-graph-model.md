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
2. **Relationship value** — a specific value under the type, for example "Controls" and "Interlocks" under Control and Redundancy Relationships.
3. **Relationship direction** — whether the relationship is one-way or two-way, and which side the arrow points from and to. Direction is defined on the relationship value and does not depend on which element the relationship is viewed from.

Relationship definitions are managed through **enumeration sets**. IDMP currently includes three built-in relationship enumeration sets: Process Relationships, Control and Redundancy Relationships, and Fault Impact and Propagation Relationships. Each set contains a group of business definitions for relationships, such as Feeds, Upstream Of / Downstream Of, Measures, Controls, Interlocks, Affects, and Backs Up. You can use them directly, edit existing sets in Libraries, or create your own relationship enumeration sets as needed (see [13.1 Enumeration Sets](../../13-libraries/01-enumeration-sets.md)).

Once defined, relationships are applied to specific objects through elements' **element reference (Element) type attributes**. Every relationship is carried by a pair of attributes, one on each of the two elements, and **the two sides are completely equivalent — neither side is primary**: when you create a relationship on one side, that side's attribute holds the selected relationship value, and a paired attribute is generated automatically on the other element, holding the reverse relationship value. For example, after creating a **Controls** relationship from "Clean-water Tank CW-01" to the "Outlet Pump House," "Clean-water Tank CW-01" gains the attribute `Controls1` and the "Outlet Pump House" automatically gains `Controlled By1`. The relationship can therefore be seen from either element, and editing or deleting it on either side changes the other side as well. Relationship attributes are named "relationship value name + sequence number."

![Enumeration set: Process Relationships](../../images/03-enumeration-set-process-relationships.png)

:::note
The full semantics of relationship type, value, and direction are explained in [3.3 Object Relationships](../03-object-relations.md); this section covers only how to define and maintain relationships in the UI.
:::

## 3.5.2.3 Viewing Relationships

In **Explorer**, select an element in the element tree on the left, then click **Related Elements** in the tab bar at the top of the detail pane; the page loads the relationship graph centered on that element. This element is called the **center element** and is shown highlighted; the Related Elements tab appears only after you select a specific element.

The page has three parts: the top toolbar contains three filters — Display Depth, Relationship Type, and Relationship Direction — plus operations such as Edit (Undo, Save, and Discard in edit mode), Refresh, the minimap toggle, Reset to Default Layout, and Collapse panel; the middle is the relationship graph canvas, with elements as nodes and relationships as edges; the right panel shows the name, description, and direct relationship list of the currently selected element.

![Related Elements relationship graph for Main Reactor R-101](../../images/03-relationship-graph.png)

Nodes in the graph fall into several categories: the center element is highlighted and cannot be deleted; elements directly connected to the center element are first-degree elements and are displayed normally; elements reachable through indirect relationships are second-degree and higher elements and are displayed in a de-emphasized style, available only for viewing and navigation; where a relationship still exists but the element at one end has been deleted, the node is displayed in a warning-colored dashed style and named "Element deleted." Node names are centered inside the circle, at most two lines, with overly long names truncated by an ellipsis; the full name can be viewed in the right panel.

Only edges directly connected to the center element (**direct edges**) can be edited or deleted. **Indirect edges** at the second degree and higher are read-only, whether they were loaded with the display depth or brought in by clicking a node to explore.

The arrow on an edge is determined solely by the relationship value: for a directed relationship, the arrow points from the element holding the forward value (for example, **Controls**) to the element holding the reverse value (for example, **Controlled By**), regardless of which element the relationship is viewed from; for details, see [3.3.2.2 Relationship Direction](../03-object-relations.md#3322-relationship-direction). Edge labels always show the name of the forward value, while the relationship name in the right panel is shown from the perspective of the currently selected element: the same relationship reads **Controls** on one side and **Controlled By** on the other.

By default, the relationship graph shows two levels of relationships and is built through **layer-by-layer loading**: it first loads the center element's first-degree relationships and renders them immediately, then loads the second degree with the first-degree elements as the frontier, merging layer by layer until it reaches the number of levels set by Display Depth in the toolbar (Levels 1 through 7). The deeper the level, the more nodes and edges; when the display limit is exceeded, the page shows "The relationship limit was reached. Only partial results are shown." In this case, reduce the level or filter first.

Clicking a non-deleted node in the graph updates the right panel to show that node's name, description, and direct relationship list. At the same time, its first-degree relationships are **incrementally merged into the main graph**, so you can continue exploring outward along relationships while the center element of the main graph remains unchanged. Double-click a non-deleted node, and the browser opens the relationship graph centered on that node in a **new tab**, leaving the current page unaffected. Clicking a deleted node does not initiate a load; the right panel shows "The related element was deleted. Check the attribute that maintains this relationship." The relationship table in the right panel has three fixed columns: Relationship name, Connected element (the element at the other end of the relationship), and Relationship type. The collapse/expand button at the far right of the toolbar can collapse or expand the right panel.

The toolbar filters can be combined, but the two types of filter have different semantics:

- **Relationship Type** (multi-select) acts on all edges in the graph, including indirect edges, keeping only the selected types; the result may contain multiple disconnected subgraphs;
- **Relationship Direction** (multi-select) acts only on first-degree edges directly connected to the center element; indirect edges are always retained. After filtering, orphan nodes disconnected from the center element are automatically removed, ensuring the result graph is connected with the center element as its root.

Filters are hidden in edit mode; before entering edit mode, use them to determine the scope of relationships you want to maintain. The current selections of Display Depth, Relationship Type, and Relationship Direction are remembered per center element.

## 3.5.2.4 Editing Relationships

The relationship graph supports maintaining relationships directly related to the center element in edit mode. Editing uses a draft-and-batch-save model: all operations are first recorded as front-end drafts and submitted all at once after you click Save.

- **Entering and exiting edit mode**: click **Edit** in the toolbar to enter; the buttons then become **Undo**, **Save**, and **Discard**. Save submits all drafts, exits edit mode on success, and refreshes the graph; Discard drops all unsaved changes and exits. If you switch the center element while there are unsaved drafts, the system prompts you to save, discard, or cancel.
- **Adding a relationship from the center element**: in edit mode, click the center element and select **Add relationship**, then select the relationship type, relationship value, and counterpart element. After confirmation, the relationship is added to the graph as a draft (not yet written to the backend), and it takes effect after you click Save. Once saved, the center element holds the selected relationship value and the counterpart element holds the paired reverse value. A relationship cannot target the element itself, and between the same pair of elements only one relationship is allowed for the same relationship value (forward or reverse).
- **Adding a relationship from another node**: in edit mode, click a first-degree or second-degree element and select **Add relationship**. The counterpart element is locked to the center element; you only need to select the relationship type and relationship value. After saving, the clicked node holds the selected relationship value and the center element holds the paired reverse value.
- **Dragging in an element to create a relationship**: in edit mode, drag an element from the element tree on the left onto the canvas; when released, it becomes a white dashed isolated draft node (no relationship has been created yet and nothing has been written to the backend), and the **Add relationship** dialog opens automatically with the counterpart element locked to the center element. Select the relationship type and relationship value in the dialog and confirm; the new relationship is added to the graph as a draft. If you close the dialog, the draft node stays on the canvas; click it later to **Add relationship** (creating a relationship between that node and the center element) or **Remove object** (removes it only from the canvas and does not delete the real element). If the dragged element is already in the graph, the page shows "This element is already in the relationship graph."
- **Editing a direct edge**: in edit mode, click a direct edge to change the counterpart element or the relationship value of that relationship. The relationship attributes on both elements are updated together after saving; when the counterpart element is changed, the relationship attribute on the former counterpart is deleted and one is created automatically on the new counterpart.
- **Deleting relationships**: there are three entry points, and each deletes only the relationship itself (the relationship attributes on the two elements), never the elements — in edit mode, click a direct edge and select **Delete**; in edit mode, click the center element and select **Delete relationships**, then select the direct relationships to delete in the dialog; when the center element is selected, use the delete menu on each row of the relationship list in the right panel. The edge is removed from the graph immediately, and after saving the relationship attributes on both elements are deleted together. Indirect edges are read-only and never appear in the "Delete relationships" dialog.
- **Undo**: in edit mode, click **Undo** or press `Ctrl + Z` (`Cmd + Z` on macOS) to undo unsaved edits step by step. Saved changes cannot be reverted with Undo.
- **Batch save and rollback**: all additions, modifications, and deletions are merged into one batch submission, with at most 100 relationship changes per submission, and the backend executes them within the same element transaction. If any command fails, the whole batch rolls back and the front end keeps the drafts and edit mode; deleting a newly added relationship that has not been saved cancels the corresponding add operation on save.

![Add relationship dialog: counterpart element locked to the center element Main Reactor R-101](../../images/03-add-relationship-dialog.png)

Relationships are stored as attributes on both elements, and the following operations automatically keep the two sides consistent:

| Operation | Result |
| --- | --- |
| Change the relationship value or the counterpart element on the relationship graph or on the **Attributes** tab | The relationship attributes on both elements are updated together |
| Delete the relationship attribute on either element, on the relationship graph or on the **Attributes** tab | The relationship attribute on the other element is deleted as well, and the edge disappears from the graph |
| Clear the relationship value on the **Attributes** tab | The attribute degrades to a plain element reference and is no longer shown as a relationship in the graph; the counterpart relationship attribute is deleted |
| Delete an element that takes part in relationships | Relationship attributes on other surviving elements that point to the deleted element are cleaned up automatically (element deletion is an asynchronous task; the graph updates after the task completes) |
| Delete a relationship value that is in use from the enumeration set | The relationship attributes on the elements are kept, and the corresponding edge in the graph shows "Unknown relationship". Delete it in edit mode to clean up |

## 3.5.2.5 Handling Dangling Relationships

When the element a relationship points to has been deleted, the relationship remains in the graph as a **dangling relationship**:

- The missing element is shown as a warning-colored dashed node named "Element deleted";
- Clicking that node does not load its relationships; the right panel shows "The related element was deleted. Check the attribute that maintains this relationship.";
- You can delete this dangling relationship in edit mode, which cleans up the leftover relationship attributes on both sides.

When an element that takes part in relationships is deleted, relationship attributes on other surviving elements that point to it are cleaned up automatically. Element deletion is an asynchronous task, so until the task completes the affected relationships still appear in the graph as dangling relationships; a dangling relationship that is still there after the task completes can be deleted manually in edit mode.

## 3.5.2.6 FAQ

**Q: Why can't I see the relationships of a certain element?**

A: The relationship graph is centered on the currently selected element and only shows the relationships connected to it (within the expanded levels). Make sure the element is actually one end of a relationship (a relationship attribute exists among the element's attributes), and check whether Display Depth is too small or a filter has removed the target relationships.

**Q: Why is the arrow direction different from what I expected?**

A: The arrow direction is determined by the relationship value. For a directed relationship, the arrow points from the element holding the forward relationship value (for example, **Controls**) to the element holding the reverse relationship value (for example, **Controlled By**). Which of the two values was selected when the relationship was created decides which side the arrow points out from.

**Q: Why does the same relationship have different names in the panels of two elements?**

A: The relationship name in the right panel is shown from the perspective of the selected element — the side holding the forward value sees the forward name, and the other side sees the reverse name. The edge label in the graph always shows the forward name.

**Q: Why can't some edges be edited?**

A: Only **direct edges** connected to the center element can be edited. **Indirect edges** at the second degree and higher are read-only, including those brought in by clicking a node to explore. To edit an indirect edge, double-click the element at one end of it to open the graph centered on that element in a new tab.

**Q: After deleting a relationship, why is the corresponding attribute still visible on the element's Attributes tab?**

A: Deletions on the graph are first recorded as drafts, and the relationship attributes on both elements are actually deleted only after you click **Save**. If you discard or leave the page without saving after deleting, the attributes remain.

**Q: Why isn't a relationship created immediately after dragging in an element?**

A: Dragging in an element first creates an **isolated draft node** and opens the "Add relationship" dialog. The relationship is created only after you select the relationship type and relationship value and save. If the dialog was closed, click the draft node and select **Add relationship** to reopen it.
