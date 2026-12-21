---
title: Data Standardization
sidebar_label: Data Standardization
---
# 3.6.3 Data Standardization

Industrial environments usually collect data from multiple data sources, and this data often has inconsistent naming, different physical units, and different data structures. Without standardization, cross-asset analysis, AI-generated insights, and data aggregation become unreliable or even impossible. TDengine IDMP provides several mechanisms to standardize data across the entire asset model.

## 3.6.3.1 Unified Naming Through Data References

Different data sources often use different names for the same physical measurement. One system may store temperature as `temperature`, another as `WD`, and a third as `tmp_sensor_1`. Without standardization, you cannot compare or aggregate these values.

IDMP solves this through the **data reference** mechanism: no matter what the underlying column name is in TDengine TSDB, you define a unified standard attribute name on the element — for example, `IndoorTemperature` — and map it to the column that actually stores the data. Thereafter, all users, dashboards, and analyses use the name `IndoorTemperature`, regardless of the naming used by the source system.

This means you can:

- Rename poorly named or overly abbreviated source fields to clear engineering names
- Apply a uniform naming convention across all assets of the same type
- Change the underlying data source without affecting any dashboard or analysis that references the attribute

## 3.6.3.2 Data Transformation with Formulas and String Builders

When data from different data sources uses different representations of the same measurement, IDMP lets you transform it through **formula** and **string builder** data references.

**Formula attributes** can compute derived values from other attributes. For example:

- Take a DC circuit as an example: one data source records active power directly, while another records current and voltage separately; create the formula attribute `ActivePower = current × voltage` to get a consistent power value regardless of source.
- Convert between scales: `TemperatureCelsius = (TemperatureFahrenheit - 32) × 5 / 9`

**String Builder attributes** can construct standardized string values from multiple source fields. For example, build a standard location description from separate city and building fields:

```text
CONCAT(${attributes['City']}, '-', ${attributes['Building']}, '-Floor', CAST(${attributes['Floor']} AS varchar))
```

Through these mechanisms, IDMP absorbs heterogeneous raw data and exposes it through a unified, standardized attribute model.

## 3.6.3.3 Unit of Measurement Standardization

For the same physical quantity, the storage units used in different eras, by different vendors, and in different systems are often different: meters and feet, kelvin and Celsius, pascals and bar, watts and kilowatts. IDMP makes units of measure a type of object in Libraries (Libraries → UOM) and manages unit definitions centrally; attributes reference only the UOM class. Conversion happens not only in display but also in formula calculations, panel presentation, and external interfaces.

![List of UOM classes: canonical unit, abbreviation, and base classes](../../images/03-uom-classes.png)

### 3.6.3.3.1 UOM Classes and Conversion Relationships

A **UOM class** groups units that measure the same physical quantity, such as length, temperature, or pressure. Each class has one and only one **canonical unit**, which is the basis for conversion within the class; a class can also declare one or more **base UOM classes** with exponents to express derived quantities — pressure = mass × length⁻¹ × time⁻², specific energy = length² × time⁻². There are 34 built-in classes, covering common physical quantities such as length, mass, time, temperature, pressure, power, voltage, current, energy, speed, volume, density, dynamic viscosity, frequency, force, electric charge, resistance, luminous intensity, flow, price, and quantity; when these are not enough, you can create a custom class. In the class list, each class shows its canonical unit, abbreviation, and base classes (with exponents).

A unit consists of a name, abbreviation, description, origin, and conversion definition. The conversion definition is given relative to a **Ref UOM**:

```text
new_unit = Ref_Factor × Ref_UOM + Ref_Offset
```

Ref UOM defaults to the class's canonical unit, but can also be another unit in the same class; Ref Factor must be greater than 0. The factor expresses a proportional relationship (1 km = 1000 m), and the offset expresses a non-proportional conversion (Celsius and Fahrenheit cannot be converted by a factor alone). The system converts each unit to the canonical unit through the reference chain, and any two units within a class can be converted to each other. The canonical unit is fixed at factor 1 and offset 0; its reference relationship cannot be changed, and it cannot be deleted. Class names are globally unique; unit names and abbreviations are unique within a class, but may repeat across classes.

### 3.6.3.3.2 Storage and Display Units on Attributes

Each attribute can be configured with a **UOM Class**, a **Default UOM**, and a **Display UOM**:

- **Default UOM** is the unit used by the data source when storing data (meters, watts, kelvin);
- **Display UOM** is the unit used to show the value to users in panels and dashboards (kilometers, kilowatts, degrees Celsius).

Both units are selected from the chosen class and cannot be paired across classes. When the two differ, IDMP converts automatically for display while the stored value stays unchanged: with meters as the Default UOM and kilometers as the Display UOM, a stored 1000 is displayed as 1 km. Conversion also applies in derived scenarios: an individual metric in a panel can specify its own unit (leave it blank to follow the attribute configuration); real-time analysis output attributes and KPI calculated columns can specify a target unit; and KPI panels can also choose how units are displayed in the header and in data cells separately.

### 3.6.3.3.3 UOM Conversion in Formulas and Comparisons

Units in formulas take part in calculation; they are not just annotations:

- **Addition and subtraction** (`A + B`, `A - B`): An error is reported if the two sides have different classes; if they have the same class but different units, convert B to A's unit before calculation; if one side has no unit, use the other side's unit.
- **Multiplication and division** (`A * B`, `A / B`): Both sides are first converted to the canonical unit of their respective classes; the result class is derived by combining the base UOM classes of the two operands (for example, mass / (length × time²) = pressure), and the result unit is the canonical unit of that class; if no defined class can be derived, an error is reported. `cm × m²` converts centimeters to meters and yields `m³`.
- **Comparison and bitwise operations** (`=`, `<>`, `>`, `<`, `>=`, `<=`, `|`, `&`): An error is reported if the two sides belong to different classes; if one side has no unit, ignore units; if they are in the same class but different units, convert the right side to the left side's unit.
- **Functions**: The result's unit of measure matches the first argument — for example, `SIN(A)` has the same unit as A.

**Evaluate** in the formula editor first calculates the result and checks the unit; if the attribute has not yet been assigned a unit, the system recommends a unit based on the result of the last evaluation.

### 3.6.3.3.4 Managing and Migrating the Unit Library

Units of measure are maintained in **Libraries → UOM**:

- **Classes**: You can create custom classes (name, canonical unit name and abbreviation, description, base UOM classes and exponents), and edit or delete classes; the class list supports searching by name, description, and canonical unit.
- **Units**: Create or edit a unit in the class details (name, abbreviation, description, Ref UOM, Ref Factor, Ref Offset); the list gives name, abbreviation, origin, description, Canonical, and Quantity Converted; after selecting a unit in the **Quantity** input box at the top, you can preview the conversion results of that value in all units of the class.
- **Deletion and constraints**: The canonical unit cannot be deleted; a class referenced by another class as a base UOM class cannot be deleted; a unit cannot be saved if its name or abbreviation conflicts with another unit in the class.
- **Import and export**: Classes and units can be exported as JSON files (`format: idmp-uom`, `version: 1`) for migration, backup, or reuse between environments. Files carry no local IDs; units and classes reference each other by name; when importing classes, one file can contain multiple classes, and base classes can point to existing classes in the target environment or to new classes in the same file; importing units requires the canonical unit name and abbreviation of the target class to match.
- **Conflict handling**: On import, items with the same name can be skipped (the default) or overwritten; structural problems such as an abbreviation conflicting with another unit in the class, duplicate names within the package, missing or circular references, an invalid factor, a format or version mismatch, or path characters in a class name cause the entire package to be rejected under either strategy, leaving no partial data. Built-in units are not affected by overwrite.
- **Permissions**: Viewing, adding, editing, deleting, importing, and exporting UOM classes are all controlled by permission points.
- **Interface**: The client SDK provides `UomResourceApi`, which can read UOM classes, retrieve units, and perform conversions, so external systems do not have to maintain their own conversion tables.

For complete instructions, see [13.3 Units of Measurement](../../13-libraries/03-uom.md).

## 3.6.3.4 Structural Standardization Through Templates

A template defines once what a class of objects should look like, and objects created from the template then all carry the same structure. Templates in IDMP go beyond the data model layer: elements, attributes, events, analyses, panels, dashboards, notifications, actions, system messages, and MCP connections each have their own templates, most of which are maintained centrally in Libraries.

**Element templates** are the backbone: they define the complete structure of a class of assets (pumps, meters, boilers). An element template has tabs for sub-templates such as attributes, panels, analyses, dashboards, notification rules, and actions; when an element is created from the template, these sub-templates are instantiated together. Templates support inheritance — create a base template first, then derive more specialized templates; a template marked "Base Template Only" can only be inherited and cannot directly create elements. References to specific elements and attributes in a template use substitution strings.

The other templates can be used independently and often appear as sub-templates of an element template:

- **Attribute Templates** — The complete definition of a single attribute (name, data type, unit of measure, limits, description, data reference) is fixed as a template for reuse by multiple elements or element templates; attribute templates also support child attribute templates (general child attributes / child attributes with data references).
- **Event Templates** — Define the event naming rule, severity, categories, whether acknowledgment is allowed, and custom attributes; they can be inherited (a child template extends a parent template) and also support event attribute templates.
- **RT Analysis Templates** (real-time analysis templates) — Define a set of real-time analysis rules (trigger, calculation, event generation) on an element template, using substitution strings to adapt to different elements, so elements of the same class automatically get monitoring rules once created.
- **Panel Templates, Dashboard Templates** — Define standard panels and dashboards for elements of the same class; they are created automatically when an element is instantiated from the template, and data references in the templates likewise use substitution strings.
- **Notification Rule Templates** — Define contact points, the resend interval, escalation, and message templates; notification rules inherited by an element from a template cannot be deleted, only disabled.
- **Action Templates** — Reusable action definitions for real-time analysis and element actions; actions attached to an element template are inherited by elements of the same class.
- **System Message Templates** — Define the content of system messages such as user invitations, password resets, and alarm notifications; built-in templates can be edited and support variable substitution.
- **MCP Templates** — MCP server templates defined by administrators; users configure their own MCP connections from the templates in Personal Settings.
- **Report Templates** — KPI reports provide templates such as asset snapshot, time snapshot, progress table, and resource table, which you apply after selecting metrics.
- **Batch Analysis Templates** — Save the stage expansion, parameter charts, and batch visibility of the Batch Analysis Workbench as a template; it is then applied automatically when batches are added to the same process recipe later.

Template changes propagate to objects derived from them; this is the basis for "define once, take effect everywhere." Templates are created and managed in their corresponding chapters: element templates in 3.1.5, attribute templates in 3.2.11, event templates and notification rule templates in Chapter 6, analysis templates in 7.7, panel and dashboard templates in 4.7, action templates in 13.4, system message templates in 14.5.3, and MCP templates in 13.5.2. For an overview of Libraries, see [Chapter 13](../../13-libraries/index.md).

![Element template: the General tab and sub-template tabs for attributes, panels, actions, real-time analysis, dashboards, notification rule templates, and so on](../../images/03-element-template-subtemplates.png)

## 3.6.3.5 Editing and Maintaining Data Standards

Standards are not fixed once written; they also need daily maintenance: assigning attributes to unified categories, setting limits for their operating boundaries, and copying a set of attribute configurations to a new element.

**Categories**: Assign **categories** to attributes to group them by function, system, or any business-relevant scheme (such as Electrical, Mechanical, Safety, or Quality). Categories are tags maintained in Libraries and can be used in filters on the Attributes tab; when elements of the same type share the same category tags, users always know where to find related attributes.

**Limits**: Define standard alarm thresholds on attributes — Minimum, LoLo, Lo, Target, Hi, HiHi, and Maximum. Limits carry over with templates and copy operations, so elements of the same class share the same operating boundaries and alarm conventions stay consistent. Limits can be fixed values or linked to other attributes (dynamic limits).

**Copy/paste across elements**: Attribute configurations can be copied directly between elements — select **Copy** from the ⋮ menu on an attribute row, then paste on the target element's Attributes tab. The copy includes the complete configuration: data type, unit, limits, description, and data reference type; you only need to change the data reference for the target element. This is a lightweight approach for scattered cases that templates do not cover.

The data model can also be exported and imported as a whole: import/export in the Admin Console includes elements, element templates, event templates, UOM classes, and Libraries, for moving standards between development and production environments (see [11.4 Data Model Import and Export](../../11-collaboration/04-data-model-import-export.md)).

## 3.6.3.6 Using Data Standardization

Standardized data, once established, is not only for people to see: all information consumers, including people, AI, and other systems, read the same set of information:

| Consumer | Entry point | Standards used |
| --- | --- | --- |
| People and users | Explorer, panels, dashboards, real-time analysis, events | Standard attribute names, categories, units of measure and conversion, limits, templates |
| AI and agents | AI Assistant, AI Functions, MCP | The same attribute names, units, categories, and templates, brought in with context |
| Other systems | Client SDK / OpenAPI, MCP interface, IDMP CLI | Element hierarchy, attribute definitions, unit conversion, and templates |

**People and users**: Elements created from an element template come with standard attributes, panels, and analyses; attributes are displayed with a uniform name, unit, and category, and reports compare data on the same basis.

**AI and agents**: Definitions such as attribute names and units are provided to the AI Assistant and AI Functions with context, so the model understands the same semantics; templates confine differences among assets of the same class to the data, not to naming and structure.

**Other systems**: The client SDK, MCP interface, and IDMP CLI read the same set of attribute definitions, units, and limits; standards such as units of measure and attributes, and the data model, can be reused across environments through import/export.

The benefit of Data Standardization is that the same class of information assets has only one name, one unit, and one set of ranges in the eyes of the UI, AI, and interfaces. Only in this way can data be compared, aggregated, and used for troubleshooting.
