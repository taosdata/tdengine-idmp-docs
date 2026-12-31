---
title: Data Tasks
sidebar_label: Data Tasks
---
# 3.6.4 Data Tasks

The Data Catalog, Data Contextualization, and Data Standardization make data findable, understandable, and free of conflicts; all of them describe the physical world. Data Tasks is the fourth service in the information service layer and the only service that changes the physical world: it organizes conclusions from real-time analysis and human judgment into actions and tasks, sends them to notification channels, Feishu, external industrial systems, or business systems for execution, and saves status and results.

What makes this service unique is that actions have also entered the industrial ontology. Action capabilities are defined in the data schema layer in the form of action templates and share one model with elements, attributes, templates, and permissions; task definitions in the service layer organize triggers, objects, conditions, and parameters according to business semantics, and execution records return to the element's context. Actions are no longer just scripts peripheral to the system; they become objects and workflows within the ontology, so the industrial ontology is no longer merely a mirror of the physical world — it gains the ability to change the physical world.

Data Tasks and [3.4.1 Decision Actions](../04-decision-action-governance.md#341-decision-actions) both involve actions, but at different layers: Decision Actions is in the data schema layer and defines what an object can do — capability; Data Tasks is in the service layer and defines under what business scenario, triggered by what, and doing what to whom — an execution workflow.

## 3.6.4.1 What Is a Data Task?

**A data task is an executable workflow organized around business semantics; it is a kind of task definition.** At one end is data — elements, attributes, real-time analysis, events; at the other end is execution — notification channels, Feishu, external industrial systems, or business systems.

Compared with the other three services, the difference is in direction:

| Service | Question it answers | Effect on the external world |
| --- | --- | --- |
| Data Catalog | Where the data is, what object it is, and how to find it | Read-only |
| Data Contextualization | What the unit, range, and ownership are | Read-only |
| Data Standardization | How naming, units, structure, and statistical conventions are unified for objects of the same class | Read-only |
| Data Tasks | What to do after judgment, whether it was done, and what the result was | Dispatches actions |

The first three services are static; Data Tasks is dynamic: it has triggers, state, and execution records. Note that Data Tasks in the industrial ontology is not a complete operations system: IDMP does not handle work order routing, shift scheduling, or approval, does not perform cross-system process orchestration, and cannot replace the real-time control, interlock, and safety protection of PLCs and DCSs. Its position is clear: conclusions drawn from data are organized into tasks according to business semantics, delivered to the execution system after confirmation or according to rules, and a trustworthy record is kept.

Data Tasks is triggered mainly by data: real-time analysis evaluates conditions based on collected data and triggers actions when the conditions are met; manual dispatch and scheduled tasks supplement this primary trigger path for scenarios real-time analysis cannot cover, such as an operator on duty checking parameters and then dispatching proactively, or adjusting recipe parameters on a schedule by shift.

## 3.6.4.2 Design Architecture: Capability Definitions and Task Definitions

Data Tasks follows the layered architecture of the industrial ontology: the data schema layer has **Action**, and the service layer has **Data Task**.

**Data schema layer: actions are capability definitions.** What an object can do — send a notification, create a Feishu task, append a comment, invoke an agent, or dispatch a command to an external system — is defined by [3.4.1 Decision Actions](../04-decision-action-governance.md#341-decision-actions). These capabilities are consolidated into **action templates** and managed centrally in Libraries: a template declares the action type and default configuration, can be reused and authorized, and is a static capability definition. Saving a template or configuring an action on an element or element template does not send anything to any system.

**Service layer: data tasks are task definitions.** Action templates answer only "what can be done"; when to do it, for whom, under what conditions, and with what parameter values must be organized under concrete business semantics — that is a data task. An action on an element, a scheduled task, and an action rule in real-time analysis are all concrete forms of a task definition.

A task definition typically contains:

- **Trigger method**: Manual, scheduled, or triggered by data through real-time analysis;
- **Object and condition**: Which element, attribute, or event it applies to, and what the trigger condition is;
- **Action capability**: Which action template is referenced;
- **Command parameters**: Fixed values, or attribute references that read the current value of an attribute at execution time;
- **Execution policy**: Whether confirmation is required, the execution timeout, whether to skip this run when the previous one is unfinished, and so on.

| Layer | Object | Answers | Form |
| --- | --- | --- | --- |
| Data schema layer | Action template | What can be done | Static definition; can be templated and authorized |
| Service layer | Data task | Under what business scenario, triggered by what, doing what to whom, and with what result | Task definition; creates an execution instance and record when triggered |

Saving a task definition does not execute it; a task instance is created only when triggered. When a real-time analysis is saved, the name, type, and other information of the referenced action template, together with the local parameters for this analysis, are captured in a snapshot; if the template is later modified or deleted, the saved analysis still runs according to the content at the time of saving (see [7.8 Configuring Actions](../../07-real-time-analysis/08-actions.md)).

## 3.6.4.3 Task Types, Triggers, and Execution

### 3.6.4.3.1 Task Types

IDMP has five built-in action template types, corresponding to five task types; users can choose these templates to create personalized data tasks:

| Task type | What it does | Execution location |
| --- | --- | --- |
| Notification | Send notifications through contact points (email, Feishu, WeCom, DingTalk, Slack, Microsoft Teams, Webhook); a minimum notification interval can be set | IDMP and the corresponding channel |
| Feishu Task | Create a task in Feishu and assign handlers | Feishu |
| IDMP Task | Append a comment to an element or event in IDMP | IDMP |
| Agent Task | Invoke an AI Function to diagnose or handle issues using element context | AI service |
| Command Action | Dispatch commands to external systems through a Connector, such as adjusting setpoints, delivering process parameters, or creating work tasks | ICF, Connector, target system |

The title and body of a Notification action and the title and content of a Feishu Task support `{...}` placeholders; the execution command of an Agent Task supports `${...}` placeholders; the connection, command, and input parameters of a Command Action are configured in the action template (see [15.8 Command Dispatch](../../15-integrating-with-other-systems/08-command-dispatch/index.md)).

### 3.6.4.3.2 Trigger Methods

Data tasks support several trigger methods:

- **Manual execution**: In the **Action** tab of the Element Browser, select an action and dispatch it manually. Before dispatch, a Command Action shows the resolved connection, command, and input parameters; confirm to submit, and you can choose to dispatch immediately or at a specified date and time; canceling creates no dispatch record.
- **Scheduled execution**: Only Command Actions support scheduled tasks. Rules support interval execution, daily, weekly, monthly, and Cron expressions; you can set the effective time, end time, time zone, and whether it is enabled; you can preview the execution plan; the execution policy can set an execution timeout (milliseconds) and whether to skip the current run when the previous task is unfinished. Other types of actions are triggered by manual dispatch or real-time analysis.
- **Execution triggered by real-time analysis**: Add an action rule in the **Actions** section of a real-time analysis — an optional trigger condition plus an action template. The trigger condition uses `attributes['attributeName']` to reference analysis output attributes; leaving it empty means unconditional execution; when filled in, the action executes only if it explicitly evaluates to true — if an attribute has no latest value, the expression has an error, or the result is not a Boolean, the action does not execute. Each time the analysis triggers and produces output, the system evaluates the rules one by one, and actions that meet the conditions execute in order without manual confirmation; the dispatcher is recorded as the owner of the analysis.

![An element action: adding a scheduled task and configuring the schedule rule, execution time, effective time, and enabled state](../../images/03-add-scheduled-task.png)

### 3.6.4.3.3 Task Execution

Non-command tasks are executed internally by IDMP according to action type; Command Actions are submitted to ICF, and the corresponding Connector calls the target system to dispatch the command. When real-time analysis triggers actions, Agent Tasks and Command Actions are accepted asynchronously and do not block the main analysis flow; each action rule is independent, and a failure in one only logs an entry, without affecting other rules of the same analysis or the analysis's own calculation and output.

Execution of Command Actions has detailed log records. In the element action details, the **Running tasks** and **History** tables show the trigger type (manual, scheduled, real-time analysis), description, creation time, dispatch time, execution status, and result, and refresh periodically. There are nine built-in execution states: Queued, Created, Sent, Executing, Succeeded, Failed, Timeout, Cancelled, and Unknown; commands also distinguish delivery certainty — confirmed not sent, sent, or undetermined. Succeeded means the Connector reported success; it does not mean the field state has reached the desired value. **Timeout and Unknown do not mean the command was not executed**: confirm the target system's state first to avoid dispatching again; when the same dispatch task is submitted again, the system returns the original execution record and does not send it again.

### 3.6.4.3.4 Security Policies

Data Tasks sets security restrictions at several levels at once:

- **Permissions and audit**: Action templates and action execution both have permission points, and element resources are constrained by element scope; execution records and system logs can be viewed, and sensitive operations can require a reason or multi-factor authentication according to the resource security configuration (see [3.4.2 Governance](../04-decision-action-governance.md#342-governance)).
- **Manual confirmation**: For manual dispatch, preview the parameters first, then confirm; write operations initiated by AI can require confirmation before execution in Personal Settings.
- **Idempotency and record-before-send**: Requests are recorded before sending; duplicate submissions of the same dispatch reuse the original record; after a restart, ICF reconciles unfinished records and does not automatically resend old commands.
- **Conservative evaluation**: If a trigger condition cannot get a value or evaluation fails, the action does not execute; later template changes do not affect the snapshot of a saved analysis.
- **Failure isolation**: When analysis triggers actions, a failure in one action does not bring down other actions and the analysis; it only logs an entry.
- **Capability boundary**: IDMP does not replace the real-time control, interlock, and safety protection of PLCs and DCSs; a writable interface does not mean it has field control capability; data tasks are only responsible for delivering commands, not for making decisions for the field.

## 3.6.4.4 Components of the Data Task Service

The Data Task service consists of collaborating modules for task definition, execution, connection, and records:

- **Action templates** (Libraries → Action Templates): Capability definitions and default configurations for the five action types, the source of capabilities referenced by tasks.
- **Element actions and scheduled tasks** (Element → Action): Instantiate action templates on a specific element, and configure parameters, schedule rules, and start/stop. The Element Template → Action Template tab can configure actions for elements of the same class in a unified way; after saving, they are applied automatically to elements created from the template (including existing elements). The template page only configures; it does not dispatch.
- **Real-time analysis action rules** (Real-time analysis → Actions): Definitions of tasks triggered by data conditions.
- **Built-in executors**: Notification actions use the notification contact points maintained in system configuration; Feishu Tasks call the Feishu Open Platform; IDMP Tasks append a comment to an element or event; Agent Tasks call an AI Function.
- **ICF (IDMP Command Framework)**: The command dispatch module running inside tda-server. It handles scanning and registration of Connector packages, start, stop, and lifecycle of Connector instances, command admission (permissions, idempotency, quotas), record-before-send, execution status and results, and audit, and dispatches commands to Connectors. ICF handles only Command Actions; notification, Feishu, comment, and agent tasks do not pass through it.
- **Connector (command connector)**: An independently running process, started and stopped by ICF per instance, that encapsulates the target system's connection, protocol, object model, and command differences within the process. After the Connector starts, it generates a **capability description** (manifest) and registers connection information and the command list with ICF — each command's input parameters and output results. The actual protocol calls are made by the Connector; IDMP does not implement target system protocols; the manifest is generated at startup, and after target system objects change, restart the connection to refresh it. The current version of IDMP has built-in Connectors for OPC UA, Feishu Project, and others, and will gradually expand.
- **Connection** (Admin Console → Connections, type "Connector"): The management object of a Connector instance in IDMP. On creation, scan local Connector packages, select and save one, and the system automatically creates, enables, and starts the instance; connection details show read-only connection properties (sensitive items masked) and the command list. In the current version, the Connector and IDMP are deployed on the same server.
- **Connector SDK and development tools**: Self-developed Connectors are implemented with the Connector SDK (Rust); the suite provides the `icf` command-line tool (`new`, `debug`, `validate`, `package`) for generating projects, debugging, validating, and packaging.
- **Execution records and audit**: View Running tasks and History in the element action details for Command Actions; ICF retains command records, and the system log records related operations.

## 3.6.4.5 Operating Instructions

The complete flow of a data task includes several stages: task definition, task execution, external system connection, and log records:

1. **Prepare the connection (required only for Command Actions)**: Place the Connector package in IDMP's Connector scan directory (official Connectors bundled with the distribution are installed automatically when the system starts). Go to **Admin Console → Connections**, click **+**, select "Connector" as the type, click **Scan**, select the Connector package from the list, enter a name, and save. After saving, the system automatically creates, enables, and starts the Connector instance; view connection properties and the command list in the connection details.
2. **Define an action template**: Go to **Libraries → Action Templates**, create a template, fill in the name, categories, and description, select an action type, and complete the configuration; for a Command Action, select the connection and command and enter the input parameters (fixed values, or switch to attribute references that read the current value of element attributes at execution time); output parameters are read-only. Saving a template does not trigger dispatch.
3. **Execute or schedule dispatch on an element**: In the **Action** tab of the Element Browser, create an action and select an action template. Actions can be dispatched manually (confirm the resolved parameters first; Command Actions can choose to dispatch immediately or at a specified date and time); Command Actions can also add scheduled tasks and configure the rule, effective and end times, time zone, and execution policy. The action list provides view, edit, copy, convert to template, manual dispatch, pause, and delete actions; Command Actions also provide scheduled dispatch.
4. **Configure centrally on an element template**: Go to **Libraries → Element Templates**, open the target template, and create an action on the **Action Template** tab and select an action template; after saving, it is applied automatically to elements created from the template (including existing elements). The template page only configures; it does not dispatch; dispatch still happens in the element's Action tab.
5. **Trigger automatically in real-time analysis**: Edit the real-time analysis, add an action rule in the **Actions** section, set an optional trigger condition, and select an action template; after saving, each time the analysis triggers it evaluates the rules and executes accordingly.
6. **View execution records**: In the element action details, check **Running tasks** and **History**, and watch execution status and results; for commands that timed out or are unknown, confirm the target system's state first, then decide whether to dispatch again.
7. **Connect a new target system (optional)**: Develop and package a Connector with the Connector SDK, place the package in the scan directory, and then create a connection following step 1.

For complete operations on action templates, Command Actions, and Connectors, see [13.4 Action Templates](../../13-libraries/04-action-templates.md) and [15.8 Command Dispatch](../../15-integrating-with-other-systems/08-command-dispatch/index.md).

![A Connector connection in the Admin Console: connection properties and command list](../../images/03-connector-connection.png)

## 3.6.4.6 Business Value of Data Tasks

Data Tasks is the last information service of the industrial ontology: the Data Catalog, Data Contextualization, and Data Standardization are the three services that let people find, understand, and align data, while Data Tasks lets business judgment land — notifying someone when a parameter exceeds its limit, sending a new parameter setpoint to a frontline management system, creating a to-do task in Feishu for an abnormal batch, and letting AI-powered diagnosis be carried out as part of a task. Data, judgment, and execution connect on the same industrial ontology, and the data platform is no longer just a tool for display and query.

**Bringing actions into the ontology gives the industrial ontology the ability to change the physical world.** Action capabilities enter the data schema layer in the form of action templates and are managed together with elements, attributes, templates, and permissions; task definitions in the service layer decide, according to business semantics, under what conditions, for whom, and with what parameters an action occurs; the execution records of Command Actions return to the element's context. Actions can thus be reused, inherited, authorized, and traced like object structures. This is why Data Tasks is a service of the industrial ontology rather than an add-on automation tool.

**Judgment, action, and records share one semantic foundation, so handling experience can be accumulated and reused.** Attributes output by real-time analysis can be used as trigger conditions for actions, and input parameters of Command Actions can reference element attribute values; after an action executes, changes on site are still observed on the same set of attributes. The basis for analysis, actions, and results is the same set of elements, the same set of attributes and units of measure, so the chain from an anomaly appearing to action being taken is shortened. Take a reactor in a chemical scenario as an example: when the temperature stays above the limit continuously, the Actions section of the same real-time analysis can configure multiple action rules — one notifies the operator on duty, and another dispatches a cooling setpoint to the control system through a Connector; move to another reactor of the same class, and the same set of analysis and action definitions on the element template takes effect directly. Action templates are inherited with the element template, and every dispatch of a Command Action is kept in the element action's execution records, where trigger method, time, status, and result can all be found in one place — handling experience becomes an information asset that the system can reuse and trace.

**With AI, data tasks can form intelligent workflows with business judgment.** When real-time analysis finds an anomaly, it can automatically trigger an Agent Task with an AI Function; the AI Function receives context such as the element, attributes, and the owning analysis, and automatically performs anomaly diagnosis and root cause analysis and gives handling recommendations; if the real-time analysis generates an event, the AI's conclusion is also automatically written into the event comment for people to check. The Actions section of the same real-time analysis can combine Agent Tasks with Notification actions, Feishu Tasks, IDMP Tasks, and Command Actions — automatically sending notifications to configured contact points, creating to-dos in Feishu and assigning handlers, adding records to elements or events, and dispatching new setpoints or process parameters to external systems through a Connector. One data-triggered analysis can automatically unfold into diagnosis, notification, to-do creation, dispatch, record-keeping, and other handling steps.
