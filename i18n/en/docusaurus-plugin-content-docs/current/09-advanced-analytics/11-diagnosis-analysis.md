---
title: Diagnosis Analysis
sidebar_label: Diagnosis Analysis
---
# 9.11 Diagnosis Analysis

Diagnosis analysis is a batch diagnostic tool for investigating anomalies across many metrics. Powered by **TDgpt**, IDMP evaluates the anomaly level of every time-series attribute in the Analysis Workbench and ranks the results, helping users quickly single out the most anomalous series from a large set of candidates, narrow down the investigation scope, and obtain quantitative evidence for root cause analysis.

## 9.11.1 How It Works

The core question of diagnosis analysis is: **among a group of candidate series, which ones deviate most from normal behavior, and how should they be ranked by severity?**

The system computes an anomaly score for each participating series (the raw time-series data of one attribute over one time range). A higher score indicates a more anomalous series. All series are sorted by score in descending order and assigned a rank, so users can investigate the top-ranked series first.

Two scoring modes are involved:

- **Independent scoring:** Each series is modeled and scored on its own, so scores are independent of one another. The built-in algorithms `mad` and `zscore`, as well as deployed models, use this mode.
- **Relative scoring:** The algorithm fits jointly on all series selected in the current request, so scores are only comparable within that request and may be unstable with few samples. The built-in algorithms `diagnosis_iforest` and `ocsvm` use this mode.

Diagnosis analysis queries the **raw time-series data** of attributes (without downsampling), preventing chart downsampling from flattening anomalies such as spikes and ensuring that scores are based on the complete set of raw observations.

## 9.11.2 Typical Scenarios

Diagnosis analysis is widely applicable to industrial operations and analysis. Typical scenarios include:

- **Locating anomalous equipment:** Score the same metric across multiple devices of the same model in one batch to quickly identify the device in the worst condition
- **Locating anomalous periods:** Use the copy-row operation to split one attribute into multiple time slices and score them separately, pinpointing when anomalies are concentrated
- **Alert root-causing:** After an alert fires, run a batch diagnosis over the related metrics and investigate the highest-scoring ones first
- **Inspection assistance:** Replace manually reviewing trend charts one by one with a score-based ranking that focuses attention on the truly anomalous metrics

## 9.11.3 Supported Algorithms

The diagnostic capability is provided by TDgpt and falls into two categories: **built-in algorithms** and **deployed models**:

| Algorithm | Scoring Mode | Description |
|---|---|---|
| `mad` (Median Absolute Deviation) | Independent | Measures the deviation of each point from the series median; sensitive to spikes and bursts, and computationally efficient (the default algorithm) |
| `zscore` (Standard Score) | Independent | Measures deviation based on the mean and standard deviation; suitable for metrics that are approximately normally distributed without extreme tails |
| `diagnosis_iforest` (Isolation Forest) | Relative | An unsupervised ensemble algorithm fitted jointly on the series of the current request; suitable for combined anomaly screening across many metrics |
| `ocsvm` (One-Class SVM) | Relative | An unsupervised algorithm fitted jointly on the series of the current request; suitable when the vast majority of samples are normal |

:::note

- Built-in algorithms require 5 to 256 selected series; deployed models score each series independently and support 1 to 256 series.
- Deployed models come from diagnosis-type models deployed on the TDgpt service and appear in the **Deployed Models** group of the algorithm dropdown.
- Built-in algorithms require TDgpt 3.4.4.2 or later.

:::

Diagnosis analysis enforces data-volume guardrails. Violations return explicit errors instead of silent truncation or downsampling:

| Limit | Built-in Algorithms | Deployed Models |
|---|---|---|
| Number of series | 5 to 256 | 1 to 256 |
| Raw points per series | Min Points (default 10) to 40,000 | Min Points (default 10) to 40,000 |
| Total raw points | Up to 400,000 | Not capped by total points; constrained by the overall request timeout |

## 9.11.4 How to Use

In an **Analysis Workbench** panel in view mode, click the **Diagnosis Analysis** icon in the toolbar to access the feature. Only numeric time-series attributes that have been added to the Analysis Workbench can participate in the diagnosis.

Steps:

1. Open or create an **Analysis Workbench** panel and add the time-series attributes to diagnose.
2. In the panel's **view mode**, click the **Diagnosis Analysis** icon in the toolbar. The system displays the diagnosis analysis dialog.
3. On the **Configuration** tab, select a diagnosis algorithm, configure the analysis parameters, check the series to diagnose, adjust the time range of each series, and click the **Calculate** button.
4. When the calculation completes, the results are displayed in the **Result in Graph** tab; switch to the **Result in Table** tab for the detailed list.

![diagnosis-ui](./images/diagnosis-01.png)

### Configuration Parameters

The configuration tab contains the following settings:

| Parameter | Description |
|---|---|
| **Diagnosis Algorithm** | The dropdown lists available algorithms grouped into **Built-in Algorithms** and **Deployed Models**; selecting a relative-scoring algorithm or a deployed model displays the corresponding scoring-mode tip |
| **Min Points** | The minimum number of valid points required for a series to participate, default 10, minimum 10; a series with fewer valid points returns an explicit error |
| **Extra Options** | Additional parameters passed through to the TDgpt algorithm in `key=value` format, separated by commas, e.g. `clip=5` |
| **Series List** | Shows all attributes in the Analysis Workbench; each row contains a checkbox, attribute name, start time, end time, and row operations, and only numeric time-series attributes can be checked |
| **Time Range** | Each series has its own start and end time, defaulting to the series' visible range on the chart and freely adjustable |

The series list supports two row operations:

- **Copy:** Inserts a row for the same attribute after the current row, with the new row's start time equal to the current row's end time and the same duration, making it easy to split one attribute into consecutive time slices for separate diagnosis
- **Delete:** Removes the row; a deleted attribute stays deleted the next time the dialog opens, while attributes newly added to the Analysis Workbench are appended to the end of the list automatically

![diagnosis-ui](./images/diagnosis-02.png)

### Result Display

The **Result in Graph** tab presents the anomaly scores of all series as a horizontal bar chart, sorted from highest to lowest score. Higher scores appear in warmer colors (red for high scores, blue for low scores). When the same attribute participates with multiple time slices, the axis labels include the time range to tell them apart.

![diagnosis-ui](./images/diagnosis-03.png)

The **Result in Table** tab lists the rank, attribute name, time range, raw point count, and anomaly score of every series, supports searching by attribute name, and allows exporting the results to a CSV file.

![diagnosis-ui](./images/diagnosis-04.png)

:::note

- If a diagnosis has already been performed, clicking the **Diagnosis Analysis** icon again displays the previous results; the configuration and results are retained after the dialog is closed. Users can switch to the configuration tab, adjust parameters, and recalculate.
- When a calculation takes a long time (many series, wide time ranges), closing the dialog cancels it. If a computation timeout is reported, reduce the number of series or shorten the time ranges and retry.

:::

## 9.11.5 Example

A water utility centrally monitors the pump vibration velocity of 12 pumping stations, and the operations team wants to quickly identify the station in the worst condition.

1. Open the Analysis Workbench, add the `vibration velocity` attribute of all 12 stations, and set the time range to the past 8 hours (about 28,800 raw points per series).
2. Click **Diagnosis Analysis**, select the built-in algorithm `mad`, and click **Calculate**.
3. Review the **Result in Table** tab:

| Rank | Attribute | Raw Points | Anomaly Score | Conclusion |
|---|---|---|---|---|
| 1 | Station 3 vibration velocity | 28,800 | 12.63 | Clearly anomalous |
| 2 | Station 7 vibration velocity | 28,800 | 6.18 | Anomalous |
| 3 | Station 5 vibration velocity | 28,800 | 1.02 | Mostly normal |
| … | The other 9 stations | 28,800 | < 1 | Normal |

The results show that Station 3 has a far higher vibration anomaly score than the others. The team then uses the **Copy** row operation on Station 3 to split the past 8 hours into multiple time slices and diagnoses them again, confirming that the anomaly is concentrated in the most recent 2 hours. Combining this with correlation analysis, they identify bearing temperature as the metric co-varying with the vibration, conclude that the bearing is worn, and schedule maintenance.
