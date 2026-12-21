---
title: Roles and Permissions
sidebar_label: Roles and Permissions
---

# 14.2.2 Roles and Permissions

IDMP uses role-based access control (RBAC). An administrator combines permission groups into roles and assigns the roles to users or user groups. A user's effective permissions are the union of all roles assigned to the user.

| Concept | Description |
|---|---|
| **Role** | A collection of permission groups, and the unit of authorization assigned to users or user groups |
| **Permission group** | Functional permission to perform an operation on a resource |
| **Built-in role** | A role predefined by the system for common job responsibilities |
| **Custom role** | A permission set created by an administrator for actual responsibilities |

## 14.2.2.1 Permission Model

The IDMP permission model consists of **functional permissions** and **data scope**. The permission groups in a role determine which operations a user can perform. The element tree and data connections form the main framework of the data scope, determining which objects, elements, or connections those operations can act on. Having an operation permission does not mean the user can access every object; the element scope (and other limits) assigned to the user must also be satisfied.

To make permission groups easier to find, they are organized by the category of their resource object:

| Category | Main objects |
|---|---|
| **Resource objects** | Elements, Documents, Dashboards, Real-time analyses, Events, Composite metrics, KPI, Quality analyses, Notifications |
| **Templates and knowledge** | Element templates, Event templates, Dashboard templates, Panel templates, Notification rule templates, Action templates, Recipes, Categories, Enumeration sets, Units of measure |
| **Connections and integration** | Data connections, Asset modeling, Table connections, Data access, ICF integration, Sharing, Add-in |
| **AI capabilities** | AI pages, API connectors, AI chat and querying, AI analysis suggestions, AI panel insights, Knowledge graph, Skills, Experts, Agent runtime configuration, AI connections, Model management, AI observability, and more |
| **Identity and permissions** | Users, User groups, Roles, Single sign-on, LDAP |
| **System and operations** | System configuration, Security configuration, Mail configuration, Notification templates, Contact points, System statistics, System logs, Backup, Restore, Import and export, Sample data, Version control, and more |

Permissions for a given object are usually split into View, Create, Edit, Delete, and other specialized operations. For example, elements have permission groups such as view element, create element, edit element, and delete element. Different objects can also have their own specialized operations. The complete list is the one shown on the role editing page. Categories only organize and help locate permission groups; they do not change how roles and permission groups authorize access.

A role can contain multiple permission groups, or only a few. Permission groups from different categories can be freely combined to match job responsibilities.

Users obtain roles from two sources: directly assigned to the user, or inherited through a user group. A user can hold multiple roles and belong to multiple user groups; the effective permissions are the union of all sources. For user group hierarchy and role inheritance rules, see [section 14.2.1.2 User Groups](./01-users-and-user-groups.md).

Role permissions determine which functional operations a user can perform. For element resources, visibility is further limited by the top-level element scope configured for the user under each role. For details, see [section 14.2.2.4 Element-Level Access Control](#14224-element-level-access-control). Resource Security Configuration goes a step beyond functional permissions by determining whether an operation requires a submitted reason or identity verification; see [section 14.3.7 Resource Security Configuration](../03-system-configuration.md#1437-resource-security-configuration).

## 14.2.2.2 Built-in Roles

IDMP provides the following roles for common job responsibilities. In the role list, their **Type** column shows **Built-in**.

| Role | Description |
|---|---|
| **Super Admin** | Full access to all system resources, configuration, and administration features |
| **Process Engineers** | Configure process-related resources, asset models, and operational structures |
| **Operations Personnel** | Monitor daily operations and respond to process conditions and alerts |
| **Data Analysts** | Analyze operational data and build reports, dashboards, and insights |
| **Maintenance Personnel** | View equipment status, maintenance context, and troubleshooting information |
| **IT/OT System Administrators** | Manage integrations, connectivity, users, and system-level settings |
| **Plant Managers and Supervisors** | Oversee plant performance, KPIs, and team operations |
| **Internal Panel/Dashboard Viewers** | View internal panels and dashboards with read-only access |

Built-in role names and descriptions cannot be changed. Except for the Super Admin, built-in roles can still have their permission groups adjusted by an administrator with the required permissions; the Super Admin role has no edit or delete entry.

## 14.2.2.3 Creating and Maintaining Roles

View and manage roles under **Admin Console → User Management → Roles**. The role list shows the name, type, description, and status; the type distinguishes **Built-in** roles from custom roles.

To create a custom role:

1. Click **+** in the upper-right corner of the role list to open the new role page.
2. Enter a **Name** and an optional **Description**.
3. In the **Permission Groups** area, select the permissions the role needs by object. Use the category navigation and search to locate an object, then select View, Create, Edit, Delete, and other operations in the object list. You can also use Select all and Clear. At least one permission group is required.
4. Click **Save**. Once created, the role can be assigned to users or user groups.

Click a role name to view role details and its granted permission groups. An administrator with the required permissions can enter edit mode and adjust the role. A custom role can be edited or deleted from the action menu in the role list; after deletion, the role no longer grants its permissions. The role management actions available to an administrator also depend on the administrator's own permissions.

## 14.2.2.4 Element-Level Access Control

Because elements are organized in a tree hierarchy, element access is controlled separately from other permissions. Even if a role grants access to elements in general, each user's element visibility is further narrowed down to specific top-level nodes configured during invitation or user editing.

Elements that a user cannot access are completely invisible in the asset tree — they do not appear even as collapsed nodes. Attributes, analyses, events, panels, and dashboards linked to inaccessible elements are equally hidden, ensuring strong data isolation between teams, sites, or business units.

When assigning a role to a user, open the **Resource Configuration** dialog from the **Elements Allowed to Access** column and select the top-level element nodes the user can access under that role. For details, see [section 14.2.1.1.6 Controlling Element Access per Role Assignment](./01-users-and-user-groups.md#142116-controlling-element-access-per-role-assignment).

## 14.2.2.5 Roles and Permissions of AI Agents

An AI agent is not assigned roles separately and has no permissions independent of the user. When an agent runs a task, it uses exactly the roles, permission groups, and data scope of the **user who initiates the task**: the agent can perform an operation only if that user can view, access, or modify the corresponding data; an element or data the user cannot access is also unreadable and unmodifiable to the agent.

Different entry points follow the same user permission boundary:

- The web AI Assistant and AI Functions run with the permissions of the currently signed-in user.
- MCP, CLI, and other agents connected through an API key use the permissions of the account that issued that API key.
- AI Scheduled Tasks use the current user's own API key in the background and inherit that user's current permissions and data scope.

AI capabilities are also covered by permission management. AI chat and Q&A, AI analysis suggestions, AI Panel Insights, and other capabilities, as well as objects such as AI pages, Skills, Experts, and Agent runtime configuration, have corresponding permission groups. Users need the relevant permissions to use these AI capabilities. Permissions are still calculated from the user's roles and are not expanded because an agent initiates the operation.

**Confirm before execution**, enabled in [section 14.2.4.5 Agent](./04-profile-settings-and-api-key.md#14245-agent), is an additional safeguard: once enabled, some AI write operations ask the user for confirmation first. It does not change the agent's permission boundary; the scope the agent can read and modify is still determined by the initiating user's permissions and data scope. For details, see [section 3.4.2.4 AI Governance](../../03-data-modeling/04-decision-action-governance.md#3424-ai-governance).

:::note
If a user's permissions become invalid, or the selected API key is deleted or expires, agent operations that depend on that user or credential can no longer continue; AI Scheduled Tasks show that reauthorization is required. See [section 8.14 AI Scheduled Tasks](../../08-ai-powered-insights/13-scheduled-tasks.md).
:::
