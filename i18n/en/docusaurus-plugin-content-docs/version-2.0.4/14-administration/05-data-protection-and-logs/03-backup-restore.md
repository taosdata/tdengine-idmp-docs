---
title: Backup and Restore
sidebar_label: Backup and Restore
---

# 14.5.3 Backup and Restore

TDengine IDMP supports scheduled automated backups and also lets you run a backup immediately on the Data Backup page. Backups can be used to restore the system to a prior state after data loss or corruption.

Backup and restore is accessed from **Admin Console → Data Backup** and **Admin Console → Data Recovery**.

## 14.5.3.1 Data Backup

### 14.5.3.1.1 Configuring Backup

Click the edit (pencil) icon on the Data Backup page to configure backup settings:

| Field | Description |
|---|---|
| **Backup Mode** | Backup schedule: run at a fixed hourly interval, or at a specific time each day |
| **Retention Number of Files** | How many backup files to keep. Older files are deleted when the limit is exceeded. Set this based on available disk space. |
| **Backup Directory** | The directory path on the server where backup files are stored |

Click **Save** to apply the configuration.

### 14.5.3.1.2 Managing Backups

After configuring backup, use the actions in the page toolbar to manage backup tasks:

- **Backup Now**: creates a backup immediately using the current backup directory and database scope.
- **Start Backup, Stop Schedule, Resume Schedule**: start the backup schedule, or pause and resume the scheduled task.
- **Download Restore Script**: downloads a script for use on the Data Recovery page.

When you click **Backup Now**, a confirmation dialog shows the backup directory, backup database, and excluded directories. The `runtime/` and `cache/` directories are not included in the backup, which reduces its size.

The page shows the current **Backup Status** (for example, Backup in progress, Schedule Active, or Stopped) and a **Backup Records** table listing all generated backup files:

| Column | Description |
|---|---|
| **Backup Time** | When the backup was created |
| **Result** | Backup outcome (success or failure) |
| **Backup File** | Filename of the backup archive |
| **Backup Detail** | Additional details or error information |

## 14.5.3.2 Data Recovery

Data recovery is performed on the **Admin Console → Data Recovery** page. Depending on the current deployment environment, the page provides the Windows script `restore-backup.ps1` or the Linux script `restore-backup.sh` (which automatically adapts to native Linux and Docker deployments).

:::warning
Recovery overwrites existing data in the target environment. Confirm that the backup file is correct before proceeding, and use the precheck option to validate the backup package first.
:::

**Steps:**

1. **Download the restore script.** On the Data Recovery page, click the download button to download the restore script for the current deployment environment.
2. **Upload to the target server.** Upload the restore script and the backup zip file together to the target server to be recovered.
3. **Run the recovery command and verify.** On Windows, run `restore-backup.ps1` in PowerShell. On Linux, run `restore-backup.sh` in Bash; root or Docker permissions are required. The page provides example commands for a full recovery, recovery of selected components, and prechecks. The script performs a full recovery of H2, TSDB, and the file system; then sign in to verify the data.

The page also lists all parameters and their descriptions. For example, `-DryRun` on Windows (`--dry-run` on Linux) only validates the backup package and performs restore prechecks without changing any data. A full recovery stops IDMP, restores all components, and restarts IDMP. To restore only some components, use the options that skip H2, TSDB, the file system, or stream computations.
