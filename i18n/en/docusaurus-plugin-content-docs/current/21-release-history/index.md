---
title: Release History
sidebar_label: Release History
---

TDengine IDMP uses a four-part version number in the format `MAJOR.MINOR.PATCH.HOTFIX`:

- **MAJOR:** A major architectural change. Direct upgrade is not supported — contact TDengine support for migration assistance.
- **MINOR:** A significant new feature release. Downgrade after upgrade is not supported.
- **PATCH:** New features or bug fixes. Downgrade after upgrade is supported.
- **Hotfix:** Emergency fix release. Downgrade after upgrade is supported.

## Unreleased

- fix: Restricted the built-in H2 database to `127.0.0.1:6039` and disabled the web console on port 6038.
- fix: New H2 installations accept a custom username (default `admin`) and a supplied or randomly generated password. Upgrades preserve existing credentials.

## Released versions

import DocCardList from '@theme/DocCardList';

<DocCardList />
