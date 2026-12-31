---
title: Experiencing IDMP Features
sidebar_label: Experiencing IDMP
---

# 2.5 Experiencing IDMP Features

After activation and sign-in, you are only a few steps away from using the system. This section walks you through the core interface and lets you try AI-powered visualization and real-time analysis.

## 2.5.1 UI Tour Guide

The Tour Guide opens automatically on your first login. It walks you through the main areas of the IDMP interface. Click **Next** to proceed through each step. You can close it at any time by clicking **X**. To restart the tour later, click your avatar in the top right and select **Tour Guide**.

![IDMP user interface tour](./img/tour-guide.png)

The IDMP interface is organized into the following areas:

![IDMP user interface overview](./img/ui-main.png)

**1. Top Navigation Bar**

The top navigation bar spans the full width of the page. On the left is the TDengine logo. In the center are the main modules, with five entries:

- **Explorer** — Browse and manage your asset hierarchy, attributes, panels, analyses, and events.
- **Dashboards** — View and manage dashboards across all elements.
- **Events** — Browse, filter, and analyze events across the system.
- **Libraries** — Manage shared resources such as element templates, event templates, action templates, categories, enumerations, units of measure, and more.
- **Admin Console** — Manage users, database connections, system settings, and sample data. Visible only to users with permission.

The AI Assistant is not a separate top-level module. It is integrated on the right side of the Explorer workspace; click the button outlined in red in the figure below to open or collapse the AI Assistant panel. See [Section 8.6](../08-ai-powered-insights/06-natural-language-queries.md). The AI Assistant knows which element and page you are viewing, so you can ask questions directly. The input box offers built-in experts and skills and supports a deep-thinking mode; the buttons at the top expand the assistant page, configure scheduled tasks, or show session history.

![AI Assistant toggle](./img/ai-assistant.png)

On the far right is your **avatar menu**. Open it to reach personal settings, switch the theme or language, restart the Tour Guide, or sign out. Personal settings cover **Profile**, **API Key**, **Passkeys**, **IM Link**, and **Agent execution policy**. For details, see [Section 14.2.4](../14-administration/02-accounts-and-permissions/04-profile-settings-and-api-key.md).

![Avatar menu](./img/user-profile.png)

**2. Left Panel**

The left panel shows the tree structure for the active module. In the **Explorer**, it contains four sections:

- **Elements** — The asset hierarchy. Click the arrow to expand a node; click the element name to select it. Use the search icon to find elements by name.
- **Groups** — The group tree shared by Explorer, the Dashboard/Panel page, and the Events page. Add elements, attributes, panels, dashboards, real-time analyses, and events for quick access and team sharing (see [11.5 Groups and Quick Access](../11-collaboration/05-group-and-quick-access.md)).
- **Element Filters** — Saved search filters that let you quickly recall a specific set of elements.
- **Attribute Filters** — Saved search filters that let you quickly recall a specific set of attributes.

**3. Context Tab Bar**

The context tab bar appears to the right of the left panel. It shows the name of the currently selected object, followed by a set of tabs representing the available views for that object. When an element is selected, the tabs are: **General**, **Attributes**, **Dashboards**, **RT Analyses**, **Events**, **Panels**, **Child Elements**, and **Related Elements**. Click a tab to switch views. On the far left of the context tab bar is a collapse icon to hide the left panel and maximize the workspace. On the far right is an AI Assistant toggle that expands or collapses the AI Assistant panel.

**4. Action Bar**

Below the context tab bar is a row of controls. The left side typically shows filter dropdowns (such as **Categories**) and view toggle buttons (such as the **AI** suggestions button or grid/list view). The right side shows action icons including **+** to add a new item and a refresh button. When the workspace is narrow (for example, with the AI Assistant open), some secondary actions move into the **More actions** menu in their original order.

The **AI Function** button in the action bar runs a predefined AI task using the context of the current page. Click it to run the task; hover to see the available tasks and adjust their configuration. Results appear in the AI Assistant area on the right, where you can keep asking follow-up questions.

**5. Main Workspace**

The main area below the action bar displays the content for the currently selected tab — element details, attribute lists, panels, events, and so on. Content can be viewed and edited directly in this area.

**6. Status Bar**

The status bar runs along the bottom of the page. The left side shows the current IDMP version. The right side has a **theme toggle** (light/dark mode) and a **language toggle**.

## 2.5.2 View Element Information

The following steps use the **Chemical Reactor Batch Analysis and Anomaly Monitoring** scenario as an example. If you did not load it in section 2.4, go to **Admin Console** > **Sample Data** and load it before continuing.

1. In the left panel, click **Elements**. The elements in the chemical scenario appear in a tree hierarchy.
2. Select **A Chemical Group** > **Thionyl Chloride Plant** > **Main Reactor R-101**. This element represents the main reactor of the thionyl chloride plant.
3. In the context tab bar, select **General** to view the description and basic information about this device.
4. Select **Attributes** to view its attributes, such as temperature and pressure.

![View element attributes](./img/element-attributes.png)

## 2.5.3 Try AI-Generated Panels

:::note
IDMP does not include a built-in AI connection or a trial key, but it does provide an interface compatible with a wide range of mainstream LLMs. To try the AI features, configure your own AI connection under **Admin Console → Agentic AI → Connections**.
:::

1. Select the element **A Chemical Group** > **Thionyl Chloride Plant** > **Main Reactor R-101**.
2. In the context tab bar, select **Panels**. Six AI-recommended panels are displayed. Click **+ More Suggestions** to generate additional options.
3. You can also request a panel in natural language in the AI Assistant on the right side of the Explorer. For example:

   *"Show a line chart of the process temperature and process pressure changes every minute for the main reactor over the past 24 hours."*

   The AI generates the panel with tools; when **Confirm before execution** is enabled, it shows a confirmation card first. See [8.6 AI Assistant](../08-ai-powered-insights/06-natural-language-queries.md).

![AI-generated panels](./img/ai-panel.png)

## 2.5.4 Try AI-Powered Analysis

1. Select the element **A Chemical Group** > **Thionyl Chloride Plant** > **Main Reactor R-101**.
2. In the context tab bar, select **RT Analysis**. Three AI-recommended questions are displayed.
3. Click a suggestion link to open the analysis creation page, where you can review and adjust the AI-generated configuration. Click **Save** to complete the setup.
4. You can also describe an RT analysis in natural language in the AI Assistant on the right side of the Explorer. For example:

   *"If the process temperature of main reactor R-101 fluctuates more than plus or minus 20% for 30 minutes, generate a 'warning' level alert and calculate the fluctuation range."*

   The AI creates the RT analysis with tools; when **Confirm before execution** is enabled, it shows a confirmation card first. After creation, open the analysis from the link in the reply.

![AI-powered analysis](./img/ai-rtanalysis.png)

## 2.5.5 Next Steps

Congratulations — you have completed your first pass through IDMP. You have walked the interface tour and tried AI-generated panels and AI-powered RT analyses; this is only a small part of what IDMP can do. From here, you can:

- Read **Chapter 3** to learn how to build an asset model for your own business scenario with elements and attributes.
- Read **Chapter 12** to connect your own data sources and start working with real industrial data.
- Load additional sample scenarios to explore more industry use cases. In the top navigation bar, click **Admin Console**, then click **Sample Data** in the left panel.
