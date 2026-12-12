---
title: Command Dispatch
sidebar_label: Command Dispatch
---

# 15.8 Command Dispatch

**Command dispatch** sends business actions from IDMP — adjusting device setpoints, delivering process parameters, creating work tasks — to external industrial or business systems for execution. It differs from notification: a notification only delivers a message, whereas a command requires the target system to actually change state and return an execution result.

IDMP connects to external systems through the **Connector**. The Connector runs as a separate process and encapsulates the target system's connection parameters, object model, and protocol differences. IDMP does not implement the target system's protocol, but it reads the **manifest** reported by the Connector — so it knows which commands each connection can execute, which parameters each command needs, and what result it returns. The actual protocol calls are made by the Connector.

This page covers connection configuration, command actions, dispatch, and execution results. To build and deploy your own Connector, see [15.8.1 Develop and Deploy](./01-connector.md).

:::warning
IDMP does not replace the real-time control, interlocking, or safety protection of PLCs and DCSs. A writable interface does not mean the system is capable of field control; on-site safety constraints remain the responsibility of the control system.
:::

## 15.8.2 How It Works

| Concept | Description |
|---|---|
| **Connector** | A separate process that interfaces with the target system; IDMP manages its start and stop. Connection parameters, the object model, and protocol differences all live inside the Connector. |
| **Connection** | A running instance of a Connector in IDMP, shown as the **Connector** type in **Admin Console → Connections**. |
| **Manifest** | A self-description generated after the Connector starts and connects to the target system; it contains connection information and the list of executable commands. |
| **Command** | An operation in the Connector's manifest that declares input parameters and an output result. |
| **Command Action** | A kind of action template that stores which connection to use, which command to execute, and what parameter values to pass. |
| **Execution record** | The processing and result of each command dispatch. |

The path of a command dispatch: business entry (action template, element action, RT analysis) → IDMP validates identity, permissions, and idempotency → routes to the target connection → the Connector translates it into a target-system call → the target system returns a result → IDMP updates the execution state.

## 15.8.3 Capabilities

| Capability | Description |
|---|---|
| Connection management | Scan local Connector packages, create connections, enable/disable, and delete |
| Command dispatch | Manual dispatch, scheduled dispatch, and RT analysis triggers; execution state tracking |
| Business entry points | Action templates in Libraries, the element **Action** tab, and the Actions section of RT analyses |

## 15.8.4 Preparation

1. **Deploy the Connector**: unpack the Connector package into the scan root directory configured for IDMP. Official Connectors bundled with the IDMP release are installed automatically for the matching platform at startup; self-built packages must be placed manually. The steps are described in [15.8.1 Develop and Deploy](./01-connector.md).
2. **Verify platform compatibility**: the Connector package must match the operating system and architecture of the server where IDMP runs.
3. **Prepare connection parameters**: for an editable connection, parameters are entered on the IDMP connection page; for a read-only connection, endpoint, credentials, and certificate paths must be filled in the Connector's own configuration file and are not maintained in the IDMP UI.

## 15.8.5 Create an External System Connection

1. Go to **Admin Console → Connections** and click **+**.
2. Select **Connector** as the **Type**.
3. Click **Scan**; IDMP scans the local Connector directory and refreshes the list.
4. Select the Connector package from the drop-down list and verify the provider, version, and platform.
5. Enter a **Name** and click **Save**.

After saving, IDMP automatically creates, enables, and starts the Connector instance. The startup result is tracked in the background: when successful, you can view the connection properties and command list; when it fails, the connection is retained and you can view the reason, disable it, or delete it.

The connection detail page shows **Connection properties** (read-only, with sensitive items masked) and the **Command List** (read-only, from the Connector's manifest). Parameters of a read-only connection are not edited in the IDMP UI, while parameters of an editable connection are maintained on the connection create or edit page. For field descriptions, see [12.1.3 External System Connections](../../12-data-ingestion/01-connections.md#1213-external-system-connections).

:::note
The Connector and IDMP are deployed on the same server. The Connector generates its manifest at startup, and it does not change afterwards; when target-system objects change, restart the connection to refresh the manifest.
:::

## 15.8.6 Define a Command Action

A Command Action is defined in **Libraries → Action Templates** and can be referenced by element actions and RT analyses after it is saved. For general information about action templates, see [13.4 Action Templates](../../13-libraries/04-action-templates.md).

1. Go to **Libraries → Action Templates** and create an action template.
2. Enter a name (categories and description are optional), and select **Command Action** as the **Action type**.
3. Select a **Connection**: choose from ready Connector instances.
4. Select a **Command**: the list comes from that connection's command list, in the declared order.
5. Fill in the **Input parameters**: the parameter fields depend on the selected command. Each parameter accepts a fixed value, or you can switch it to an **attribute reference** and select an element attribute; the attribute's current value is read at execution time.
6. Review the **Output parameters**: read-only; describes the fields included in the command execution result.
7. Click **Save**.

:::note

- Saving a template does not dispatch any command to the target system.
- Switching the connection clears the selected command and parameters; switching the command re-initializes the input parameters for the new command.
- Do not put sensitive connection information (such as passwords or certificates) into action templates or input parameters.

:::

## 15.8.7 Dispatch from an Element

1. In the **Element Browser**, select an element, open the **Action** tab, and click **New Action**.
2. Enter the name, categories, and description, and select an **action template** (required). You can also create a Command Action template inline here.
3. **Manual dispatch**: IDMP resolves the parameters and shows a preview, including the target connection, parameter values, and output description; confirm to submit. If you cancel, nothing is submitted and no dispatch record is created.
4. **Scheduled dispatch**: add a scheduled task to the action, and set the execution rule (interval, daily, weekly, monthly, or Cron expression), the effective time, the end time, and whether it is enabled. In the action detail page, scheduled tasks can be disabled or deleted from the scheduled task list.

The action list shows the action name, type, trigger type, state, and last execution time. Row actions include view, edit, copy, save as template, dispatch now, pause, and delete.

## 15.8.8 Configure on an Element Template

If devices of the same type need to dispatch the same command, you can configure it once on the element template: go to **Libraries → Element Template**, open the target template, switch to the **Action Template** tab, create an action and select an action template (configured the same way as on an element; also set up a scheduled task if needed), and save. The action is then applied automatically to all elements created from that template, including existing ones. The template page only configures actions and does not dispatch them; dispatch still happens in each element's **Action** tab.

## 15.8.9 Dispatch Automatically from an RT Analysis

A Command Action can also serve as an RT analysis action. After the RT analysis fires according to its trigger type (see [7.3 Trigger Types](../../07-real-time-analysis/03-trigger-types.md)), the system evaluates the trigger condition of each action rule in turn (an empty condition means unconditional execution); when the condition is met, it executes the action template referenced by that rule. For a Command Action, IDMP resolves the parameters and submits the dispatch, and the corresponding Connector calls the target system to execute it — no manual confirmation is required. The dispatcher is recorded as the owner of the RT analysis, and the execution result can be viewed in **Running tasks** and **History** in the element action detail, with the type shown as "Real-time analysis".

Each action rule is independent: if one fails, only a log entry is recorded; the other actions of the same analysis and the analysis's own computation and output are not affected.

## 15.8.10 View Execution Results

After a command is dispatched, open the action detail from the element's **Action** tab and check **Running tasks** and **History**; both tables refresh automatically every 3 seconds.

| Column | Description |
|---|---|
| **Type** | Trigger type: Manual, Scheduled, Real-time analysis |
| **Description** | Source of this execution, for example "Manually executed by Alice", "Scheduled task by Alice", or "Automatically executed by analysis for Boiler 1" |
| **Created at** | Task creation time |
| **Dispatched at** | Command dispatch time |
| **Execution State / Execution Result** | Running tasks show the current state; History shows the final result, including error or output details |

Execution states include: Queued, Created, Sent, Executing, Succeeded, Failed, Timeout, Cancelled, Unknown.

:::warning

- **Timeout and Unknown do not mean the command was not executed.** For operations with side effects, confirm the target system state first instead of dispatching again directly.
- When the same dispatch is submitted again, the system returns the existing execution record and does not dispatch it twice.

:::
