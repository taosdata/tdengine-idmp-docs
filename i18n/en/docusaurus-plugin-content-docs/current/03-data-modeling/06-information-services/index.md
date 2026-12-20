---
title: Information Services
sidebar_label: Information Services
---
import DocCardList from '@theme/DocCardList';

# 3.6 Information Services

The Information Services layer is the outward-facing service outlet of the industrial ontology. The data definition layer determines which objects, attributes, and relationships exist within the ontology, and the information organization layer arranges these objects into three information structures: assets, relationships, and events. The information service layer then lets people, applications, and AI find data, understand data, align data, and turn judgment into action based on these information structures.

Specifically, the information service layer contains four data services:

| Service | Question it answers | Main capabilities |
| --- | --- | --- |
| Data Catalog | What is there, and where is it? | Browse the element tree, search by criteria, find items through groups and filters, and locate related data from an event |
| Data Contextualization | What does this value mean? | Complete the context from three directions — elements, attributes, and events: units, ranges, ownership, operating conditions, and so on |
| Data Standardization | How do we align data from different sources? | Use data references to unify attribute names, use formulas and string builders to transform data, and standardize units of measure, templates, and categories |
| Data Tasks | What happens after something is discovered? | Organize judgment into tasks, execute notification, command, agent, and other tasks according to the trigger method, and keep an execution record |

The first three are usually read-only: the Data Catalog lets people find data, Data Contextualization lets people understand data, and Data Standardization makes data from different sources use the same set of definitions. Data Tasks is the only service that changes the external physical world: it delivers the results of real-time analysis, human judgment, or AI diagnosis to notification channels, Feishu, external industrial systems, or business systems, and records execution status and results.

All four data services are built on the same industrial ontology. The elements and attributes in the Data Catalog are also the objects of contextualization and standardization; the trigger objects, judgment conditions, and parameters that data tasks depend on likewise come from this model. See the subsections below for how to use each service.

<DocCardList />
