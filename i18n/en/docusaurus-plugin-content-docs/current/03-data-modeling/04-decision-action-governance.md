---
title: Decision Actions and Governance
sidebar_label: Decision Actions and Governance
---
# 3.4 Decision Actions and Governance

Decision actions and governance are the last two dimensions of the data schema: the former define what an object is allowed to do, and the latter restricts who can do those things to which resources.

## 3.4.1 Decision Actions

Decision actions define what a target object can do and which operation options it has. The actions that happen on the industrial site every day — notifying on-duty staff when a metric exceeds its limit, dispatching new process parameters on a batch change, creating a work order when equipment is abnormal, having an agent diagnose with context — are all defined here. The elements and attributes in 3.1 and 3.2 describe what an object is and what it measures; this section describes what action options it has.

### 3.4.1.1 Action Templates and Action Types

IDMP defines reusable actions as **action templates** and manages them centrally in Libraries (see [13.4 Action Templates](../13-libraries/04-action-templates.md)): the template describes what to do, and the rule that references it describes when to do it and what parameter values to take.

The system provides five action types:

| Type | Purpose | Changes the physical world |
| --- | --- | --- |
| **Notification** | Send alert notifications through contact points (email, Feishu, WeCom, etc.) | No |
| **Feishu Task** | Create a task in Feishu and assign handlers | No |
| **IDMP Task** | Append a comment to an element or event in this system, leaving a record of the handling | No |
| **Agent Task** | Invoke an AI Function to diagnose or handle an issue using the element context | Depends on the tool invoked |
| **Command Action** | Dispatch a command to an external system, such as adjusting a setpoint, delivering process parameters, or creating work tasks | Yes |

Template configuration fields differ by type: a Notification template configures the notification channel, title, and content; a Feishu Task template configures the Feishu app, handlers, title, and content; an IDMP Task template configures the comment to append; an Agent Task template specifies the AI Function to invoke and the execution command; a Command Action template configures the connection, command, and input parameters, and a connector delivers them to the external system at execution time.

Values entered on an action template are defaults and can be adjusted for a particular use without changing the template. When an analysis or element action is saved, the system records a snapshot of the template used and that instance's configuration; if the template is later modified or deleted, saved rules still run with the content as it was at that time (see [7.8 Configuring Actions](../07-real-time-analysis/08-actions.md)). Note that saving an action template only saves the definition; it does not dispatch anything to any external system.

![Action template for the Command Action type](../images/03-action-template-command-action.png)

### 3.4.1.2 Application Scenarios

Typical uses:

- Send an alert notification to on-duty staff when a metric such as temperature or pressure exceeds its limit;
- After a real-time analysis determines that operating conditions have changed, automatically dispatch new setpoints or process parameters to an external system;
- Adjust recipe parameters by shift or on a daily schedule, or create inspection tasks;
- When equipment is abnormal, trigger an Agent Task to diagnose the issue with the element context and provide handling recommendations.

Users can manage and trigger actions in several places:

- **Libraries → Action Templates**: create and edit action templates. This manages action definitions; modifying a template affects only objects that reference it afterward, while saved rules run from their snapshots.
- **Element → Action tab**: select an action template to create an action, which can be executed immediately. Before dispatching, a Command Action resolves its parameters and shows a preview (target connection, parameter values, output description); confirm to submit, or cancel without creating a dispatch record; a Command Action can also be configured with a scheduled task, running at an interval, daily, weekly, monthly, or by Cron expression, with an effective time, an end time, and an enabled state. The action list shows the name, type, trigger type, status, and last execution time; row actions include view, edit, copy, Convert to Template, execute now, pause, and delete.
- **Element Template → Action Template**: configure actions once for elements of the same type; after saving, they apply automatically to elements created from the template, including existing elements. The template page handles configuration only; dispatch still happens in the element's Action tab.
- **Real-time Analysis → Actions section**: add action rules to an analysis. Each rule consists of a trigger condition and a referenced action template; when the trigger condition is left empty, the action runs every time the analysis fires; when an expression is provided, it runs only if the result is true. After the analysis fires, rules are evaluated one by one and executed in order, without manual confirmation, and the dispatcher is recorded as the owner of the analysis. The rules are independent of one another: a failure in one does not affect other actions in the same analysis or the analysis's own computation.

Command Actions are delivered to external systems by a **command connector**: the connector runs as a separate process and encapsulates the target system's connection and protocol differences. After startup it generates a capability description that lists which commands can be executed and the parameters and return result of each command (see [15.8 Command Dispatch](../15-integrating-with-other-systems/08-command-dispatch/index.md)).

### 3.4.1.3 Execution and Records

Every execution of a Command Action is recorded. In the element action detail, view it through two tables, **Running tasks** and **History**: they show trigger type (Manual, Scheduled, Real-time analysis), description, creation time, dispatch time, execution state, and result, and refresh automatically every 3 seconds.

There are nine execution states: Queued, Created, Sent, Executing, Succeeded, Failed, Timeout, Cancelled, and Unknown. Timeout and Unknown do not mean the command was not executed — for operations with side effects, confirm the target system's state first and do not immediately dispatch again; when the same dispatch is submitted again, the system returns the existing execution record and does not dispatch it twice.

Action execution is performed by [3.6.4 Data Tasks](./06-information-services/04-data-task.md); for the specific process of command dispatch, see [15.8 Command Dispatch](../15-integrating-with-other-systems/08-command-dispatch/index.md).

## 3.4.2 Governance

Governance is the fourth dimension of the data schema. The first three dimensions describe what exists in the industrial ontology and what it can do; governance manages who can do what to the industrial ontology, defining the security boundary.

Elements, attributes, templates, panels, analyses, events, connections, libraries, and other objects in the industrial ontology are all managed resource objects. Beyond basic authorization, IDMP also provides resource security configuration, the System Log, version control, and other mechanisms to constrain, record, and trace changes to various objects; AI capabilities are brought into this permission system as well.

IDMP manages authorization with a role-based permission model: permissions are defined on roles, and roles are assigned to users or user groups. Beyond authorization, security policies impose additional requirements on sensitive operations; once the System Log is enabled, relevant operations are written to the audit log.

### 3.4.2.1 Authorization: Roles, Permission Groups, and Scope

The system defines permissions for resources such as elements and attributes, analyses, events, panels, dashboards, templates, connections, users, and system configuration, and grants them separately by action: view, create, edit, and delete are the four basic actions, while different objects also have extended actions such as execute, copy, view plaintext, and manage. Permission points are grouped by object and action into **permission groups** (such as "View Element" and "Edit Element"), and are then applied at the menu, page, button, and API level.

Users obtain permissions through **roles**: roles can be assigned directly to users or inherited through user groups; a user can hold multiple roles, and the final permissions are the union of all roles. The system includes built-in roles such as Super Admin and Data Analysts, and administrators can create new roles as needed; for details, see [14.2 Accounts and Permissions](../14-administration/02-accounts-and-permissions/index.md).

Authorization also carries a **scope**. Element-type resources are limited to a top-level element node: that node and the elements, attributes, analyses, panels, dashboards, and events beneath it are accessible, while unauthorized elements are completely invisible to the user (see [14.2.2.4 Element-Level Access Control](../14-administration/02-accounts-and-permissions/02-roles-and-permissions.md#14224-element-level-access-control)); data connections are scoped by connection and can be narrowed to the database level. When a user holds multiple roles, the element scope is the union of the roles' scopes.

Permissions ultimately attach to users. User accounts can be created by an administrator or invited by email, or can come from enterprise single sign-on such as LDAP or OAuth; user groups can be hierarchical, with subgroups inheriting the roles of parent groups, so they can mirror an organizational structure such as group → division → plant → workshop. Agents and external integrations connect through an API Key and access resources with the permissions of the user account that issued the key, never beyond that account's scope.

![Roles, element scope, and permission matrix for user bob](../images/03-user-role-permissions.png)

### 3.4.2.2 Constraints: Resource Security Configuration and Process Loops

Permissions answer "can this be done?"; security policies answer "does doing it require an extra step?" In **System Configuration → Resource Security Configuration**, you can set, by resource type, whether operations such as add, edit, delete, and view plaintext on elements, dashboards, real-time analyses, events, and various templates require a change reason and whether re-entering a password or performing multi-factor authentication (MFA) is required (see [14.3.7 Resource Security Configuration](../14-administration/03-system-configuration.md#1437-resource-security-configuration)). Policies are configured by resource type and operation, and the configuration itself is protected by permissions.

For operations that need stronger constraints, you can set up a **process loop**: sensitive operations require step-up verification before they execute (see [14.2.5 Multi-Factor Authentication (MFA)](../14-administration/02-accounts-and-permissions/05-mfa.md)); for AI-initiated write operations, you can enable Confirm before execution under Personal Settings → Agent, so that a person can choose Execute, Edit parameters, Skip, or Cancel task on the confirmation card (see [8.6.10 Confirming Tool Operations](../08-ai-powered-insights/06-natural-language-queries.md#8610-confirming-tool-operations)).

If changes themselves need to go through a stricter process, IDMP also includes Git-based version control that persists asset model metadata as JSON files in a Git repository. You can require changes to go through review and carry an electronic signature, and you can view diffs, roll back, and publish versions (see [14.5.1 Version Control](../14-administration/05-data-protection-and-logs/01-version-control/index.md)).

### 3.4.2.3 Keeping Records: Audit and Traceability

The System Log records all modification operations on IDMP system objects — creation, modification, and deletion of elements, templates, data sources, users, roles, permissions, system configuration, and so on, as well as key operations such as login and logout. Each record contains the operator, time, operation type, object type and identifier, source IP, field values before and after the change, and operation result, and includes a data fingerprint; once written, a log entry cannot be modified or deleted. When change management is enabled, modifications and deletions also require a change reason and additionally save state snapshots from before and after the change, which can be used for manual rollback when necessary (see [14.5.2 System Log](../14-administration/05-data-protection-and-logs/02-audit-trail.md)).

You enable the System Log under Admin Console → System Log; it is disabled by default. Once enabled, you can filter and query it by time, object type, operation type, and keyword, and export the logs under the current filter conditions as CSV. Logs are stored in TSDB and retained for 10 years by default. Viewing and configuring the System Log each have separate permissions, and enabling, disabling, and changing the configuration of the log are themselves written to the log.

### 3.4.2.4 AI Governance

IDMP's AI capabilities are used widely: the AI Assistant queries data in natural language; AI Functions analyze the current context on various pages; AI can also generate panels, real-time analyses, and composite metrics; Panel Insights and root cause analysis provide interpretations and investigation reports; and AI Scheduled Tasks run read-only analyses in the background. Anomaly detection, forecasting, and missing data imputation are provided by TDgpt (see [Chapter 8](../08-ai-powered-insights/index.md)). These capabilities are supported by resources such as AI connections, Skills, MCP templates, AI pages, and AI Functions.

AI features and related resources are also brought under permission management: AI chat and Q&A, AI analysis suggestions, and AI Panel Insights are authorized by feature; AI pages, Skills, experts, and Agent runtime configuration each have their own permission points. Administrators maintain Skills and MCP templates in **Libraries → Agentic AI**, and users configure their personal MCP connections from templates in **Personal Settings → Agent**; sensitive variables in a template are masked (see [13.5 Agentic AI](../13-libraries/05-agentic-ai.md), [14.2.4.5 Agent](../14-administration/02-accounts-and-permissions/04-profile-settings-and-api-key.md#14245-agent)).

AI never accesses data beyond the permissions of the user who initiated the request: the AI Assistant and AI Functions on the web run with the current user's permissions; MCP, CLI, and other integrations connected through an API Key access data with the permissions of the account that issued the key; AI Scheduled Tasks use the user's own API Key in the background and inherit that user's permissions and data scope (see [8.14 AI Scheduled Tasks](../08-ai-powered-insights/13-scheduled-tasks.md)).

AI write operations and high-risk operations can be gated by a human confirmation step. **Confirm before execution** under Personal Settings → Agent is off by default; once enabled, write operations that require confirmation, such as creating a panel, updating a panel, or creating an analysis, first display a confirmation card, while read-only queries do not require confirmation. Creating and modifying AI Scheduled Tasks always requires confirmation, regardless of this switch; IM channels do not currently support confirmation before execution (see [8.6.10 Confirming Tool Operations](../08-ai-powered-insights/06-natural-language-queries.md#8610-confirming-tool-operations)).

AI-generated pages and reports also have their own access control: pages have a version history, the owner or an administrator can make a page organization-visible or private, and for a share link, you can set a validity period, a maximum number of accesses, and whether downloads are allowed; APIs bound to a page's external connector require administrator approval (see [13.7 Pages](../13-libraries/07-pages.md)). AI-related operations are written to the System Log, and call volume, errors, and elapsed time can be viewed in **Admin Console → Agentic AI → Observability** (see [14.6.3 AI Observability](../14-administration/06-ai-configuration-observability/03-ai-observability.md)).
