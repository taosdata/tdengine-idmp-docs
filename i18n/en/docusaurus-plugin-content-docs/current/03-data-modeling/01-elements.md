---
title: Elements
sidebar_label: Elements
---
# 3.1 Elements

Elements are the main concrete form of business objects in the industrial ontology. The industrial ontology lists eight types of industrial objects, and only elements can directly carry data, attributes, and other objects — all other types are attached to elements or calculated from element data (see [the chapter introduction](./index.md) for the description of industrial objects).

## 3.1.1 What Is an Element

An element is a digital representation of a real asset or logical grouping in the industrial environment. Through elements, you can organize, search, and analyze data by asset rather than by raw data tables.

Factories, workshops, production lines, equipment, and sensors are all elements; logical groupings can also be elements, such as a process section, an area, or a set of shared measurement points. Take the reactor `Main Reactor R-101` as an example: it is an element, and its template is Batch Reaction Equipment; Process Temperature, Process Pressure, Operating Status, and Production Batch ID are attributes attached to this element, and real-time analyses, events, panels, and documents are also attached to it. In the system, a piece of equipment is no longer just a few columns in a few tables, but an object that can be queried, analyzed, and referenced.

Elements and data tables are two perspectives on data. Data tables are organized by how data is stored, with hundreds of measurement points side by side in a single table; elements are organized by business object — the piece of equipment comes first, and then the measurement points on it. Elements form a tree through parent-child relationships, and each element has a path, for example `/Elements/A Chemical Group/Thionyl Chloride Plant/Main Reactor R-101` — the path is both its position in the tree and its identity in the industrial ontology.

![General tab of an element](../images/03-element-general.png)

After you select an element in the element tree, the **General tab** displays the following information:

| Field          | Description                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Name**       | The unique identifier of the element within its parent scope                                                                                         |
| **Path**       | The full hierarchical path of this element in the element tree (for example, `/Elements/A Chemical Group/Thionyl Chloride Plant/Main Reactor R-101`)          |
| **Template**       | The element template this element is based on. Click the template name to jump to the template definition page.                                                               |
| **Categories**       | One or more user-defined category tags used to group and filter elements                                                                       |
| **Default Attribute**   | The attribute displayed by default when this element is shown in a summary view                                                                                 |
| **Virtual Table Name** | The virtual table where this element's attributes reside; when the associated connection can be located, click to jump to the TSDB Data Explorer                                                 |
| **Create Time**   | The creation time of the element                                                                                                         |
| **Altitude**       | The altitude of the physical asset. Together with latitude and longitude, it forms the location, used for map-based visualization                                                     |
| **Latitude**       | The latitude of the physical asset                                                                                                         |
| **Longitude**       | The longitude of the physical asset                                                                                                         |
| **Description**       | A free-text description of what this asset represents                                                                                       |
| **Additional Attributes**   | Free-form key-value pairs for custom metadata specific to this element, such as manufacturer, model number, serial number, installation date, or maintenance contact; shown only when additional attributes are configured |

Below the main fields, the General tab also contains the following expandable sections:

**Related Documents**: Upload files — such as user manuals, engineering handbooks, P&ID drawings, calibration reports, or any domain-specific reference material — and attach them directly to the element. These documents are indexed and made available to TDengine IDMP's AI engine. When a user asks a question through AI Q&A, AI can draw on these documents to provide more accurate, asset-specific answers. For example, after attaching a pump's operation manual, AI can answer questions about its expected operating range, maintenance intervals, and alarm thresholds.

To add a document: expand **Related Documents** and click **+ Add Document**.

**Annotation**: Add free-text notes to an element. Annotations are useful for recording observations, maintenance history, or operational context that does not fit into structured attribute fields.

To add an annotation: expand **Annotation** and click **+ New Annotation**. For details, see [Annotations](../11-collaboration/02-annotations.md).

**Parents**: Shows all parent elements in the asset hierarchy. An element can appear in multiple hierarchies simultaneously (for example, a pump can belong to both a geographic hierarchy and a functional equipment hierarchy). The Parents section lists each parent with its full path.

To learn why an element can appear in multiple trees at once and how strong and weak references determine where it belongs, see [3.5.1 Asset Model](./05-information-organization/01-asset-model.md).

**Security**: Lists the users who have permission to view this element. Visible only to administrators.

**Version**: View the version history of configuration changes to this element. This section appears in the General tab only after version control is enabled.

**System Introduction on the Root Element General Tab**

The **General** tab of the root element of the element tree (the top-level **Elements** node in Explorer) displays the TDengine IDMP system introduction instead of the field form of a regular element. The introduction covers the product positioning, the asset tree/industrial ontology description, and core capabilities such as data ingestion, visualization and configuration, real-time analysis, event management, process analysis, AI-powered insights, Libraries, and collaboration and sharing.

![Root element general page system introduction](../images/03-root-element-general-intro-en.png)

By default, the system introduction displays the corresponding text in the UI language (Simplified Chinese, English, Spanish, Korean, and German). **Only administrators can edit it**: roles with permission to edit the system introduction (Super Admin by default) see a pencil icon at the far right of the "About TDengine IDMP" title row; regular users can only view it.

Editing steps:

1. Sign in as an administrator and go to **Explorer → root element Elements → General**.
2. Click the edit icon at the far right of the "About TDengine IDMP" title row.
3. Modify the content in the rich-text editor. Headings, bold text, lists, links, and images are supported.
4. Click **Save** to publish to all users; click **Discard** to abandon the current changes; click **Restore default** to clear the customized content for the current language and restore the built-in product copy.

:::note

- Customized content is saved separately for each UI language. After switching the UI language, you edit the version for that language; languages without customization continue to display their built-in copy for that language.
- The system introduction is a global setting and takes effect for all users after saving; Restore default affects only the current language and does not overwrite content saved for other languages.

:::

## 3.1.2 Creating Elements

New elements are always created as child elements of an existing parent element. There are three ways to do this:

### 3.1.2.1 Method 1: From the Element Tree Hover Menu

1. In the element tree, hover over the parent element to reveal the **⋮** icon beside its name.
2. Click **⋮** and select **New Child Element**.
3. Fill in the element details and click **Save**.

### 3.1.2.2 Method 2: From the Child Elements Tab Toolbar

1. Select the parent element in the element tree.
2. Click the **Child Elements** tab in the element detail pane.
3. Click the **+** icon in the toolbar (top right of the Child Elements tab).
4. Fill in the element details and click **Save**.

### 3.1.2.3 Method 3: Creating via the API

Applies to scenarios such as AI automation, bulk creation, or integration with external systems.

1. Obtain access credentials for the IDMP API.
2. Call the element creation API (for example, POST /api/v1/elements) and specify the required information in the request, such as the parent element ID, element name, and template.
3. After the API call succeeds, the new element is created as a child of the specified parent element and can be viewed in the element tree.

:::tip

Use a consistent naming convention across your organization. For example, prefix element names with a site code (such as `SF-Line-01`) to make large element trees easier to navigate. When you select a **Template** while creating an element, the system automatically pre-fills the standard attribute set for that asset type.

:::

When there are many elements, you do not have to create them one by one — to generate elements in bulk from TDengine TSDB, OPC structures, or modeling files, see [3.7 Building an Industrial Ontology](./07-ontology-construction.md).

## 3.1.3 Editing Elements

To edit an existing element:

1. Select the element in the element tree.
2. In the General tab, click the **Edit** icon (pencil icon) in the toolbar.
3. Modify the fields as needed: Name, Description, Template, Categories, Default Attribute, Location, and Additional Attributes.
4. Click **Save** to apply your changes.

To add or update **Related Documents**, **Annotation**, or other sections, expand the relevant section directly in the General tab; there is no need to enter edit mode.

:::note

Changing the parent element of an existing element moves it, along with all its child elements, to a new position in the element tree. This does not affect the underlying time-series data associated with its attributes.

:::

## 3.1.4 Deleting Elements

There are several ways to delete an element:

### 3.1.4.1 Method 1: From the General Tab Toolbar

1. Select the element in the element tree.
2. Click the **Delete** icon (trash icon) in the top-right corner of the General tab.
3. Confirm the deletion in the dialog box.

### 3.1.4.2 Method 2: From the Parent's Child Elements Tab

1. Navigate to the parent element and click the **Child Elements** tab.
2. In the child elements list, click the **⋮** (three-dot) menu on the row of the element you want to delete.
3. Select **Delete** and confirm.

### 3.1.4.3 Method 3: From the Element Tree Context Menu

1. Hover over the element in the element tree to reveal the **⋮** menu.
2. Select **Delete** and confirm.

:::warning

Deleting an element removes its configuration and metadata. This action cannot be undone; when you delete a parent element, whether its child elements are deleted as well depends on the reference type. The underlying time-series data in TDengine TSDB is not deleted, but element configurations, attribute mappings, related documents, annotations, and other metadata will be permanently lost.

:::

Reference types affect the scope of cascading deletion: when the parent element of a composition reference is deleted, the child element is deleted from all locations; a strong reference removes only the current occurrence; a weak reference does not affect the element itself. For the rules, see [3.5.1 Asset Model](./05-information-organization/01-asset-model.md).

## 3.1.5 Element Templates

In industrial environments, assets of the same type are often numerous — hundreds of electricity meters, dozens of pumps, or thousands of sensors. Creating each element individually is impractical and error-prone. **Element templates** solve this problem by defining a reusable blueprint for an asset type: attributes, analyses, panels, dashboards, notification rules, and so on are all defined uniformly in the template and automatically applied to every element created from it.

Element templates are managed under **Libraries** in the main navigation menu.

### 3.1.5.1 Template Inheritance

Templates support inheritance. You can create a base template (for example, "Motor") and then derive more specialized templates from it (for example, "AC Motor" and "DC Motor"). A template marked **Base Template Only** can only be inherited and cannot be used directly to create elements.

### 3.1.5.2 Substitution Strings

Because a template is shared by multiple elements, field values in a template cannot be hardcoded. IDMP provides **substitution strings**, which are resolved to actual values when an element is created. Common substitution strings include:

| Substitution string                                                                                                                                                                                                                                                      | Resolves to       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `${Template#name}`                                                                                                                                                                                                                                              | The template name     |
| `${Element#name}`                                                                                                                                                                                                                                               | The element name     |
| `${Attribute#name}`                                                                                                                                                                                                                                             | The attribute name     |
| `${attributes["AttrName"]#value}` | The current value of the specified attribute. `AttrName` is a placeholder that you **must manually replace with the actual attribute name in this template**. For example, if the template contains an attribute named `Device ID`, write `${attributes["Device ID"]#value}`. When an element is created or an event is generated, the system resolves it to the attribute's actual value. |
| `${startTime}`                                                                                                                                                                                                                                                  | The event start time |
| `${endTime}`                                                                                                                                                                                                                                                    | The event end time |

You do not need to memorize these strings — wherever substitution strings are valid, IDMP displays a **+** picker that lists all substitution strings applicable to that field.

Besides the system-provided strings, you can also define custom **KEYWORD** substitution strings on a template. A KEYWORD is a parameter you define — with descriptive help text — that the user fills in when creating an element. For example, a KEYWORD named "Device ID" prompts the user to enter the specific device ID when creating each element, enabling the template to automatically bind that element to the correct data source in TDengine TSDB.

### 3.1.5.3 Key Template Settings

| Setting           | Description                                                                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Base Template Only** | If enabled, this template can only be used as a parent template for other templates, and cannot be used directly to create elements.                                                                               |
| **Allow Extension**       | If enabled, you can add custom attributes, analyses, or panels to elements created from this template on top of the template definition. If disabled, no customization is allowed.                                     |
| **Element Naming Pattern**   | A pattern composed of fixed strings and substitution strings that determines the auto-generated name for each element created from this template. For example, `DEV-${KEYWORD1}` names elements such as `DEV-smeter-1`. |

### 3.1.5.4 General Tab Fields

When you open an element template, the **General tab** displays:

| Field           | Description                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------- |
| **Template Name**       | The name of the template                                                                              |
| **Description**           | Optional description                                                                                |
| **Base Template**       | The parent template this template inherits from, if any                                                              |
| **Categories**           | Category tags                                                                                |
| **Default Attribute**       | The attribute displayed by default when an element is shown in summary views                                                    |
| **Virtual Supertable Name** | The virtual supertable where the template's attribute data resides; when the associated connection can be located, click to jump to the TSDB Data Explorer            |
| **Element Naming Pattern**   | The auto-generated name pattern using substitution strings (for example, `${KEYWORD1}`)                                    |
| **Base Template Only** | If true, this template cannot be used directly to create elements and can only serve as a base template for other templates                       |
| **Allow Extension**       | If true, custom attributes, analyses, or panels can be added to elements on top of the template definition                         |
| **Icon**           | The template's icon                                                                              |
| **Location**           | The default GPS coordinates (altitude, latitude, longitude) inherited by elements                                             |
| **Additional Attributes**       | Free-form key-value pairs for custom metadata of the template; shown only when additional attributes are configured                        |
| **Keywords**           | Custom KEYWORD substitution strings defined for this template, each with descriptive help text displayed at element creation time |
| **Related Documents**       | Files attached to the template, indexed by the AI engine                                                        |

### 3.1.5.5 What an Element Template Contains

After a template is created, its detail page shows the following tabs. Each tab manages one type of sub-template, which is automatically applied to elements when they are created:

| Tab Name       | Description                                                                                                                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **General**         | The element-level settings described above                                                                                                                                                                                                                         |
| **Attribute Template**     | The standard attribute set, including TDengine TSDB data reference bindings. See [Attribute Templates](./02-attributes.md#attribute-templates).                                                                                                                                               |
| **Panel Template**     | Standard panels (trend charts, gauges, reports, and so on) automatically created for each element. See [Panel and Dashboard Templates](../04-visualization/07-panel-dashboard-templates.md).                                                                                                      |
| **RT Analysis Template**     | Reusable real-time analysis rules that run on every element of this type. See [RT Analysis Templates](../07-real-time-analysis/07-analysis-templates.md).                                                                                                                          |
| **Dashboard Template**     | Standard dashboards automatically associated with each element. See [Panel and Dashboard Templates](../04-visualization/07-panel-dashboard-templates.md).                                                                                                                            |
| **Notification Rule Template** | A set of notification rules defined on this template and automatically inherited by every element created from it. Includes contact points, non-repetition and resend intervals, escalation settings, and message templates; each rule can individually set "Enable notification rules when created from template". See [Notification Rule Template](../06-events/05-alerts-and-notifications.md#654-notification-rule-template). |
| **Action Template**     | Actions defined on this template and automatically inherited by every element created from it, used to uniformly configure actions of the five types — Notification, Feishu Task, IDMP Task, Agent Task, and Command Action — for equipment of the same type. See [Action Templates](../13-libraries/04-action-templates.md).                                                |

This table also illustrates the role of elements in the industrial ontology: attributes, panels, analyses, notification rules, and actions all use elements as their mounting point. For the rules governing these mounting relationships, see [3.5.1 Asset Model](./05-information-organization/01-asset-model.md).

### 3.1.5.6 Creating an Element Template

1. Navigate to **Libraries** in the main menu and select **Element Template**.
2. Click **+** to open the element template creation form.
3. Enter the template name, configure the key settings, define keywords if needed, and click **Save**.
4. On the template detail page, click each tab (**Attribute Template**, **Panel Template**, **RT Analysis Template**, **Dashboard Template**, **Notification Rule Template**, **Action Template**) to add the corresponding sub-templates.

![General tab of an element template](../images/03-element-template-general.png)

### 3.1.5.7 Example: Using KEYWORD to Map a TDengine Supertable

This example shows how KEYWORD substitution strings work in practice. Suppose your TDengine database `smdb` contains a supertable `SMeter` with two metric columns (`current`, `voltage`) and one tag column (`model`). The child tables of this supertable are named `smeter-1`, `smeter-2`, and so on. You want to create one IDMP element for each child table and have each element automatically bound to its corresponding table.

#### Step 1 — Create the Element Template

Create a new element template named `Smart Meter`. In the **Element Naming Pattern** field, enter `DEV-`, then click **+** and select **KEYWORD**. The system prompts you for help text — enter something like "Child table name in supertable SMeter (e.g., smeter-1)". The naming pattern becomes:

```text
DEV-${KEYWORD1}
```

#### Step 2 — Create Attribute Templates

Create three attribute templates on the `Smart Meter` template:

| Attribute | Data Reference Type | Data Reference Setting |
| ---------- | --------------- | ------------------------------------- |
| Current  | TDengine Metric | `TDengine/smdb/${KEYWORD1}/current` |
| Voltage  | TDengine Metric | `TDengine/smdb/${KEYWORD1}/voltage` |
| Model    | Static Value | `TDengine/smdb/${KEYWORD1}/model`   |

For each attribute, set the **Data Reference Type** to **TDengine Metric** or **Static Value**, then open the Data Reference Setting dialog. Select the TDengine connection and database `smdb`. In the **Table Name Pattern** field, click **+** and select `KEYWORD1`, and enter the column name (`current`, `voltage`, or `model`). Enter a sample child table name and click **Check** to verify that the binding is correct.

#### Step 3 — Create Elements from the Template

When you create a new element using the `Smart Meter` template, IDMP prompts you to enter a value for `KEYWORD1` and displays the help text you defined. Enter a child table name — for example, `smeter-1`. IDMP automatically:

- Names the element `DEV-smeter-1`
- Resolves all three attribute bindings:
  - Current: `TDengine/smdb/smeter-1/current`
  - Voltage: `TDengine/smdb/smeter-1/voltage`
  - Model: `TDengine/smdb/smeter-1/model`

Repeat for `smeter-2`, `smeter-3`, and so on. Each element is fully configured with a single input at creation time.
