---
title: Groups and Quick Access
sidebar_label: Groups and Quick Access
---

# 11.5 Groups and Quick Access

Groups are IDMP's quick-access entry point for teams. Users can place elements, attributes, panels, dashboards, real-time analyses, and events into custom groups and open them directly from the Explorer, Dashboard/Panel, and Events pages, without stepping through large object lists or paging. Users with Manage permission on a group can also share it with other users or user groups, turning a set of frequently used objects into a shared team entry point.

The former Element Groups, Attribute Groups, Dashboard Groups, Panel Groups, and Event Groups are now consolidated into this single group tree. Element, attribute, panel, dashboard, and event filters remain in their original locations and coexist with groups: filters store query conditions, while groups store quick-access links to objects or a query rule.

## 11.5.1 How Groups Work

Groups come in two types: static groups and dynamic groups. Both types can be shared with other users or user groups, and they differ mainly in where their members come from. Static groups can have subgroups; dynamic groups cannot.

| Feature | Static group | Dynamic group |
|---|---|---|
| Member source | Objects added manually or created inside the group | Objects matched automatically by one search rule |
| Membership changes | Only when objects are added, moved, copied, or removed manually | Re-queried each time the group is opened, expanded, or refreshed |
| Object types | Multiple object types can be mixed in one group | Only the single object type specified by the rule |
| Object count | Up to 500 objects | Determined by the rule's matches and displayed in pages |
| Subgroups | Can have subgroups, up to 7 levels | Cannot have subgroups |
| Member editing | Add, remove, move, or copy objects | Read-only; objects cannot be added or removed manually |

A group stores only links to objects. It does not copy objects or change where objects belong or how they are stored. Deleting a group or removing an object from a group affects only the group; the object itself is not deleted. The same object can appear in multiple groups at the same time.

## 11.5.2 Unified Entry in the Three Pages

The left navigation tree on the Explorer, Dashboard/Panel, and Events pages provides the same **Groups** root node. All three pages use one group tree: when a group is created or changed on one page, the group trees on the other two pages reflect the change. If the user's role does not have permission to view groups, the group root node is not shown in the left navigation tree.

- Click the **Groups** root node to open the group list page on the right. It lists the top-level groups visible to the current user, with their name, group type, and description.
- Click the expand arrow before the root node to expand top-level groups in the left tree.
- Click any group name to open its member page on the right.
- Click an object under a group to open the object's details page.

Click the expand arrow before a group in the left tree to expand its subgroups and object members. The member page lists both subgroups and objects in one table. Subgroup rows carry a **Sub group** tag; object rows show the name, object type, and element path. Static groups can be filtered by object type; dynamic groups provide a refresh button. When a group has many members, they are displayed in pages, and the left tree shows **Load more** when objects exceed the current page.

The **⋮** menu on group nodes, the group list page, and the member page toolbar provide actions such as creating a subgroup, adding objects, creating a new object, editing the group, setting permissions, and deleting the group. The available actions depend on the current user's group permissions, role button permissions, and the group type. Actions the user is not allowed to perform are hidden.

## 11.5.3 Creating and Managing Groups

Groups are created, edited, and deleted from the group tree or its member page; no administration console is needed.

### 11.5.3.1 Creating a Group

To create a top-level group, choose **New group** from the **⋮** menu on the **Groups** root node, or click **+** at the top right of the group list page. The creator receives Manage permission on the new top-level group.

To create a subgroup, choose **New sub group** from the **⋮** menu of a static group, or click **New sub group** on the member page toolbar. The parent group defaults to the current group, and you can change it to the root level or another editable static group.

The New Group dialog contains the following fields:

| Field | Description |
|---|---|
| **Group type** | Choose **Static** or **Dynamic**. The group type cannot be changed after creation |
| **Group name** | Required; up to 100 characters |
| **Description** | Optional; up to 500 characters |
| **Parent group** | Choose the root level or an existing static group. A dynamic group cannot be a parent group |
| **Object type** | Required for dynamic groups only. Choose one of Element, Attribute, Panel, Dashboard, Analysis, or Event |
| **Search conditions** | Required for dynamic groups only. The available conditions depend on the selected object type; enter at least one effective condition |

Groups can be nested up to 7 levels, with top-level groups at level 1. A level-7 group cannot have subgroups. **Dynamic groups are leaf nodes and cannot have subgroups**; a static group can have static or dynamic subgroups.

### 11.5.3.2 Editing, Moving, and Deleting Groups

Users with group edit permission can choose **Edit group** from the group menu or the member page toolbar to change the group name and description. For a dynamic group, the object type and search conditions can also be changed; after saving, the member list is queried again using the new rule.

The **⋮** menu on the root node and on group nodes lets you switch between **Sort by name** and **Sort by default order**. The sort choice is saved per node.

The display name of the **Groups** root node is managed by system configuration. Users with system configuration edit permission can choose **Rename** from the root menu to change the root label seen by all users. The name can contain up to 50 characters, and the dialog also lets you restore the default name.

Deleting a group requires Manage permission. A confirmation dialog warns that all subgroups, member links, dynamic rules, and permission settings under the group will be deleted together. After confirmation, only the group and its configuration are removed; the referenced business objects are not affected.

Users with Manage permission can drag a group in the left tree to move the whole group to the root level or under another group. A confirmation dialog appears after the drop and notes that the inherited permissions of the group and its subgroups will follow the new parent group. A group cannot be moved under itself, under one of its own subgroups, or under a dynamic group, and the resulting depth cannot exceed 7 levels. The drop does not take effect when these conditions are not met.

## 11.5.4 Maintaining Group Members

Static group members are maintained by users: objects can be added from the object side or from the group side. Dynamic group members come from the search rule, so no manual maintenance actions are provided.

### 11.5.4.1 Adding Objects to a Static Group

On the list, details page, or tree node of an element, attribute, panel, dashboard, real-time analysis, or event, open the **⋮** menu and choose **Add to Group**. The dialog lists static groups that the current user has Edit permission on, showing each group's full path. Groups that already contain the object are selected by default.

Select the target groups and click **Add**. Multiple groups can be selected at once. Click **+ New group** to create a static group inside the dialog: choose a parent group, enter a name, and click **Create and Add**. The new group is selected automatically and the object is added to it in the same operation.

This dialog only adds memberships. Clearing the selection of a group that already contains the object does not remove the object from that group; to remove a member, use **Remove from group** as described in 11.5.4.2. Dynamic groups cannot receive manual members, so they do not appear in this dialog.

Objects can also be added from the group side. Choose **Add objects** from the **⋮** menu of a static group or from its member page toolbar, select an object type, enter a keyword to search, and click **Add** on a result row. Members that are already in the group show **Already added**; click **Load more** to continue when the results exceed one page.

Static groups also provide **New object**. Choose an object type (Element, Attribute, Panel, Dashboard, Analysis, or Event; only types the current user can create are listed). Except for events, select the host element first, then continue in the original creation dialog or page. After the object is saved successfully, it is added to the current group automatically. Canceling the creation or failing to create the object does not write any membership.

### 11.5.4.2 Moving, Copying, and Removing Members

An object in a static group can be moved or copied to another static group. Drag the object node in the left tree onto the target static group to open the **Move or copy to a group** dialog:

- Choose **Move** to remove the link from the source group and create a link in the target group.
- Choose **Copy** to keep the link in the source group and create a link in the target group. Both groups point to the same business object.

Moving requires Edit permission on both the source and target groups and permission to remove members; copying requires Edit permission on the target group and permission to add objects. If the target group already contains the object, the system reports that the target already contains it, and the source group remains unchanged. Dynamic groups cannot be drag-and-drop targets.

To remove a single member, choose **Remove from group** from the **⋮** menu on the object node in the left tree or on the corresponding row of the member page. This removes only the link in the current group; it does not delete the object or affect the object's links in other groups.

When an object itself is deleted from the system, its links in every group are cleaned up automatically and it no longer appears in the group tree or member pages.

## 11.5.5 Dynamic Groups

A dynamic group stores only one search rule, not a member list. When creating or editing a dynamic group, select one target object type and configure the search conditions in the form below. The condition form is the same one used when searching or filtering that object type; for example, events can be filtered by name, severity, acknowledgment status, and other conditions.

The rule must contain at least one effective search condition; an empty condition cannot be saved. The object type can be Element, Attribute, Panel, Dashboard, Analysis, or Event.

The objects in a dynamic group are queried in real time when the group is opened or expanded, and displayed in pages. The **Refresh** button at the top right of the member page re-executes the rule and retrieves the latest results. Objects in a dynamic group cannot be added or removed manually, and subgroups cannot be created. The **Edit group** dialog can change the object type and search conditions; after saving, results are displayed according to the new rule. Group permission settings are unaffected: dynamic groups also support **Permissions** to manage authorized users and user groups; see 11.5.6.

## 11.5.6 Group Permissions and Sharing

Group permissions control who can see a group and what they can do with it. They are independent of the data access permissions on the elements, attributes, and other objects themselves. Both static and dynamic groups support permission settings; the users and user groups added or removed here are authorized subjects, not the objects inside the group.

### 11.5.6.1 Setting Group Permissions

The creator of a top-level group automatically has Manage permission. Subgroups inherit permissions from their parent group. Users with Manage permission can choose **Permissions** from the group node menu or member page toolbar to open the permissions dialog.

The dialog contains two areas:

- **Group permissions**: permissions granted directly on the current group to users or user groups. Click **Add** to add a row, choose **User** or **User group**, select the account or group and the permission level, and click **Confirm** to save. Existing direct grants can also be deleted.
- **Inherited permissions**: permissions inherited from ancestor groups, listed by source group and read-only. To adjust inherited permissions, edit the source group's permissions; alternatively, add a direct grant to the current group in Group permissions.

The permission levels are:

| Permission level | Allowed operations |
|---|---|
| **View** | View the group and its member list, and open objects inside the group that the user has data permission for |
| **Edit** | Create subgroups; add, remove, and move members; edit the group and its dynamic rule; create objects inside a static group |
| **Manage** | Configure group permissions, delete the group, and move the group (Edit permission on the original and new parent groups is also required) |

When the same user or user group is granted permissions at multiple levels, the highest permission level takes effect. Granting permissions to a user group gives the corresponding permissions to the user group and to members of its descendant user groups. A top-level group must keep at least one user or user group with direct Manage permission; otherwise the permission settings cannot be saved.

### 11.5.6.2 Sharing Groups by Role

In addition to direct grants inside a group, an administrator can assign view access to groups to a role through the **Groups Allowed** column in the user or user group role assignment table. This column is located between **Elements Allowed to Access** and **Data Connections Allowed**. For the operating entry points, see [14.2.1.1.6 Controlling Element Access per Role Assignment](../14-administration/02-accounts-and-permissions/01-users-and-user-groups.md#142116-controlling-element-access-per-role-assignment) and [14.2.1.2.3 Managing User Group Roles](../14-administration/02-accounts-and-permissions/01-users-and-user-groups.md#142123-managing-user-group-roles).

Click the selection box in the **Groups Allowed** column to open the group selector, select the groups to grant to the current role, and confirm. This entry grants **View** permission only, and it applies to the selected groups and all of their descendant groups. Edit and Manage permissions cannot be granted here.

View permissions granted by a role appear in the group's permissions dialog, marked as **Role** or **Role + Direct Permission**, but they cannot be deleted there. They must be removed by changing the role assignment for the user or user group. If a row that only receives View permission from a role is raised to **Edit** or **Manage** in the group's permission settings, the system adds a direct grant. That direct grant remains even if the group is later removed from the role.

### 11.5.6.3 Relationship With Data Permissions

Group permissions control only the group and the actions on it; they do not change access permissions on the objects inside the group. When a user opens a group, the system filters members by that user's data permissions. Only objects the user is allowed to access are shown; objects without access permission do not appear and cannot be opened through a group link.

Sharing a group with a user or role therefore does not mean the user can see all data in the group. After sharing a group, make sure the recipients also have the required data access permissions on the underlying elements and objects. For element-level access control configuration, see [14.2.2.4 Element-Level Access Control](../14-administration/02-accounts-and-permissions/02-roles-and-permissions.md#14224-element-level-access-control).

## 11.5.7 Limits and Notes

| Item | Limit or note |
|---|---|
| Group hierarchy | Up to 7 levels; a dynamic group is a leaf node and cannot have subgroups |
| Group name | Up to 100 characters; sibling subgroups under the same parent cannot share a name |
| Description | Up to 500 characters |
| Static group members | Up to 500 objects per group; the same object keeps only one link in a group, and an attribute is identified by its host element and attribute |
| Dynamic group rule | Each dynamic group binds one object type and one search rule with at least one effective condition; rules do not store search results |
| Root node name | Up to 50 characters; only users with system configuration edit permission can change it |
| Deletion and removal | Deleting a group or removing a member does not delete the business object; when an object is deleted, its group links are cleaned up automatically |
| Data permissions | Objects inside a group are always filtered by the user's existing data permissions; sharing a group never expands data access |
| Visibility | Ancestor groups without permission are hidden; if a user is granted only a subgroup, that subgroup appears directly at the first level of their visible group tree |
