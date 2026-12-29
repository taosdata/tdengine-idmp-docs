---
title: Users and User Groups
sidebar_label: Users and User Groups
---

# 14.2.1 Users and User Groups

## 14.2.1.1 Users

TDengine IDMP assigns each account an internal unique identifier (UID) and keeps accounts separate from sign-in identifiers: one account can bind multiple sign-in identifiers, and any one of them signs in to the same account. Email addresses are no longer the primary key.

| Sign-in identifier | Description |
|---|---|
| **Username** | Set when the account is created; used together with a password |
| **Email** | Bound after verification by email code |
| **Third-party platform** | WeCom, WeChat, Feishu, DingTalk, Slack, GitHub; sign in by scanning a code or authorizing in the app |
| **Enterprise SSO** | OAuth 2.0 or LDAP, configured by an administrator; see the single sign-on and LDAP sections of this chapter |

A phone number is not a sign-in method at present. To sign in with a phone number, set the username to that number; the phone number can still be maintained in the user profile and used for verification during password reset.

The first account created automatically becomes the **Super Admin**. Before that first account exists, anyone who can reach the address can create the super administrator account, so create the account immediately and restrict network access to the system until it is created.

### 14.2.1.1.1 First-Time Use

On the first visit after installation, activate the license and then create the first account from the sign-in page. For the complete procedure, see [section 2.4](../../02-get-started/04-activation-and-login.md).

Once the first account is created, the system no longer accepts account creation from the sign-in page. For how the remaining users are created, see [section 14.2.1.1.2](#142112-sign-in-methods); integration parameters for third-party platforms and enterprise SSO can only be entered from the sign-in page while the system has no account, and later changes are made in the Admin Console.

### 14.2.1.1.2 Sign-In Methods

The entries shown on the sign-in page depend on the login methods enabled in [Login Management](./03-login-and-identity-access.md#14231-login-management), as well as the single sign-on and third-party platforms configured by an administrator.

| Method | Credentials | Notes |
|---|---|---|
| **Username** | Username + password | Set when the account is created; enter the password on every later sign-in |
| **Email** | Email + password | Email codes are used only for initial binding and password reset |
| **Third-party platform** | Scan a code or authorize in the app | WeCom, WeChat, Feishu, DingTalk, Slack, GitHub |
| **Enterprise SSO** | Redirect to OAuth or LDAP | Configured by an administrator; see the single sign-on and LDAP sections of this chapter |

New users come from three sources:

- **Created by an administrator.** An administrator creates the account in user management, either by email invitation or by adding a username sign-in account, and must assign both roles and the accessible element scope; see [section 14.2.1.1.4](#142114-adding-users).
- **Enterprise SSO.** Once LDAP or OAuth is configured, users in the directory can sign in directly. The first sign-in creates the account automatically without any roles.
- **Third-party platform account.** Once a third-party platform is configured, users on that platform can scan a code or authorize to sign in. The first sign-in creates the account automatically without any roles.

Accounts are provisioned automatically for every third-party platform and OAuth provider. The difference lies in whether the platform enforces enterprise membership: platforms with a boundary only admit members of that enterprise, while platforms without one admit any user on that platform.

| Platform | Enterprise boundary | Notes |
|---|:---:|---|
| Feishu (enterprise self-built app) | Yes | Can only be published and used inside one enterprise; other enterprises cannot authorize |
| WeCom | Yes | Distinguishes enterprise members from non-members |
| DingTalk | Yes | Application visibility can be scoped |
| Slack | Yes | Bounded by workspace |
| WeChat Open Platform (website app) | No | Open to all WeChat users; any WeChat user who scans creates an IDMP account |
| GitHub | Not verified | IDMP does not check GitHub organization membership; any GitHub user who authorizes creates an IDMP account |

For platforms without an enterprise boundary, newly created accounts carry no roles and can only access personal settings. To control the scope of access, restrict it through roles and element permissions, or use such a platform only for binding existing accounts.

An account with no roles assigned can sign in but cannot access anything: it can open the system and personal settings, its asset tree is empty, and pages prompt it to contact an administrator for permissions. Administrators assign roles in user management.

Day-to-day sign-in uses a password. Verification codes appear only in two situations: binding an identity for the first time, and resetting a password. The sending interval for the same phone number is 10 minutes.

The sign-in page provides a **Remember me** option at the bottom.

The sign-in page provides a **Configure mail server** entry; clicking it opens a configuration dialog. Once configured, verification codes and welcome emails are sent from that server's mailbox; if not configured, they are sent through the mail service provided by TDengine. For SMTP fields, see [section 14.3.5](../03-system-configuration.md#1435-email-server-configuration).

### 14.2.1.1.3 Binding and Unbinding Sign-In Identifiers

Sign-in identifiers are bound and unbound in **Personal Settings** (User Profile).

Binding an email address or phone number requires second-factor verification: the system sends a code to the address or number being bound, and the binding completes only after the code is verified. Changing an already bound email address or phone number likewise requires re-verification.

Email addresses and phone numbers returned by third-party platforms and enterprise SSO are always treated as unverified information. They are not written into the account directly and cannot be used for password reset. Only an email address or phone number that has passed code verification can be used to reset a password.

An account created through a third-party platform or OAuth can set a username and password in personal settings and bind verified email addresses and phone numbers. Once that is done, the account can sign in either through the original platform or with the username or email plus password, and a forgotten password can be reset through the verified contact. This step is optional, but without it the account has no local sign-in method, and it becomes inaccessible if the original platform is unavailable.

LDAP accounts have no local password. Their passwords are managed by the enterprise directory; IDMP neither stores nor changes them, and no password-related entries appear in personal settings.

The system enforces uniqueness on external identities: one external ID can bind to only one internal UID, and the same external ID cannot appear on two accounts.

An existing account can bind a third-party platform identity in personal settings, after which that platform can be used to sign in quickly by scanning a code. A platform identity that has never been bound cannot sign in, nor does it create a new account by itself.

The system does not allow unbinding an account's only sign-in method: when a method is the last one remaining, the unbind action is disabled and the page shows **Your only sign-in method**. To unbind, bind another sign-in method first.

When the account has other sign-in methods, a platform binding can be removed. Unbinding clears the association between that platform identity and the account, and the account remains usable through its other methods. If the same platform is authorized again later, the system treats it as a new user and creates a new empty account; the original account's profile and permissions are not restored.

### 14.2.1.1.4 Adding Users

Click **+** in the top-right corner of **Admin Console → User Management → Users**. The tabs at the top list the account creation methods currently available, controlled by the switches in [Login Management](./03-login-and-identity-access.md#14231-login-management); when only one method is available, no tabs are shown:

| Method | Description |
|---|---|
| **Email invitation** | Enter the email and assign roles; the system sends an activation link to that address, and the user sets their own password |
| **Username and password** | The administrator directly creates a local account with a username and initial password; no email is required |

When email sign-in is turned off, **Email invitation** no longer appears; when username sign-in is turned off, **Username and password** no longer appears. When both are off, the page has no available creation method.

LDAP users are imported in bulk on the **Import** sub-page of LDAP, see [section 14.2.3.3.2](./03-login-and-identity-access.md#142332-importing-accounts); accounts created by enterprise SSO or third-party platforms on first sign-in are provisioned automatically and do not need to be added beforehand in user management.

#### Email Invitation

| Field | Description |
|---|---|
| **Email** | The new user's email address |
| **Roles** | One or more roles to assign, each with a configurable set of accessible elements. Required — an account without roles cannot access any resource after signing in |

The invited user receives an email with a link to set their personal information and password. The invitation link is valid for 24 hours from the time it is sent. IDMP first creates the account in the **Invited** state. The account becomes **Active** only after the user completes activation.

A deleted account can be invited again with the same email address; re-inviting clears the previous name, position, avatar, and other profile data and activates the account as a new user.

Apart from the methods above, self-registration is not available.

:::note
Invitation emails are sent through the mail service provided by TDengine by default, which requires the environment hosting IDMP to have internet access. If the deployment is offline, or you want to send mail through your own mail server, configure the mail server first; see [section 14.3.5](../03-system-configuration.md#1435-email-server-configuration). Without that configuration and without internet access, invited users will not receive the invitation email.
:::

#### Username and Password

| Field | Description |
|---|---|
| **Login Name** | Required |
| **Password** | Initial sign-in password. Required when no default login password is configured; when configured, the field may be left blank to use the default login password |
| **First Name**, **Last Name** | Optional user name |
| **Email** | Optional. Required when sign-in MFA or email verification is enabled |
| **User Groups** | Optional. Joining a user group inherits the roles of that group |
| **Roles** | Required. Roles can be assigned directly or inherited from a user group that carries roles |

The account is **Active** right after creation. No email is required and no email is sent; the administrator needs to pass the username and initial password to the user in person.

When the user first signs in with the username and initial password provided by the administrator, the system opens the password change page with the prompt **Update your password to continue signing in**; the user must set a new password before entering the system, and then sign in again with the new password.

The **Default login password** is configured under **User Management → Login Management → Username Login**, see [section 14.2.3.1](./03-login-and-identity-access.md#14231-login-management).

:::note
The initial password can only be set when the account is created. After creation the administrator cannot view it; to set a new local password for a user, an administrator with the **Manage Local Passwords** permission does so in the user details, see [section 14.2.1.1.7](#142117-password-reset-and-change).
:::

### 14.2.1.1.5 User List

The users list shows:

| Column | Description |
|---|---|
| **Login Name** | User login name. Set when a username sign-in account is created; for accounts created by email or OAuth SSO, assigned by the system according to the login name template |
| **First Name** | User's first name |
| **Last Name** | User's last name |
| **Phone Number** | Optional phone number |
| **Email** | Email address, usable as a sign-in identifier once bound |
| **Status** | Account status (e.g., Active, Invited) |
| **Roles** | Assigned roles |
| **Description** | Optional description |

Account status is **Active**, **Invited** (invited but not yet activated), or **Paused** (disabled by an administrator). Deleted accounts are not shown in the list by default.

Deletion does not physically erase the record: the profile is retained, but the account can no longer sign in, and its existing sessions and API keys are invalidated. An administrator can unbind or otherwise handle a deleted account afterwards, and can invite the same email address again.

### 14.2.1.1.6 Controlling Element Access per Role Assignment

When assigning a role to a user, you can also restrict which elements that user can access under that role. This is done through the **Resource Configuration** dialog, opened by clicking the **Elements Allowed to Access** column for a role row.

The dialog shows two panels:

- **Left panel:** The full element tree. Check the top-level element nodes you want to grant access to. Checking a node gives the user access to that node and all elements below it in the hierarchy.
- **Right panel:** A live preview of the selected elements.

**Example:** If you assign a user the *Data Analysts* role and check only **Utilities** in the Resource Configuration dialog, that user will be able to see and work with the entire Utilities element subtree but will have no visibility into other top-level elements such as Oil Field. The unselected elements are completely hidden from the user's asset tree — they will not appear at all in the Explorer or any related dashboards, analyses, or events.

A user can hold multiple roles, each with its own element access configuration. The user's effective element access is the union of all granted top-level nodes across all their roles.

The same role row also provides a **Groups Allowed** column between **Elements Allowed to Access** and **Data Connections Allowed**. Click the column to open the group selector and select one or more groups for the current role. The role then receives View permission on the selected groups and all of their subgroups. This column grants View permission only; to grant Edit or Manage, add a direct grant in the group's permission settings. The group selection is submitted together with the role assignment. For complete information about group permissions and sharing, see [11.5.6 Group Permissions and Sharing](../../11-collaboration/05-group-and-quick-access.md#1156-group-permissions-and-sharing).

For the complete list and purposes of built-in roles, see [section 14.2.2.2 Built-in Roles](./02-roles-and-permissions.md#14222-built-in-roles).

### 14.2.1.1.7 Password Reset and Change

Invited users set their own password during the first sign-in through the invitation link. A username sign-in account created by an administrator must set a new password on first sign-in before entering the system.

If you forget your password, click **Forgot Password** on the sign-in page and reset it after receiving a verification code at your verified email address or phone number. Accounts without a verified email address or phone number cannot recover their password themselves. The passwords of LDAP accounts are managed by the enterprise directory and cannot be reset within IDMP; contact the directory administrator.

A signed-in user can change the password under **Personal Settings → Profile** by entering the current password and a new one. See [section 14.2.4.2.2](./04-profile-settings-and-api-key.md#142422-password-changes).

An administrator with the **Manage Local Passwords** permission can set a new local password for a user when editing the user details; after the new password takes effect, the user must also change it at the next sign-in. Super administrators cannot be reset this way.

## 14.2.1.2 User Groups

User groups are used to manage users as a group and assign roles in bulk. In addition to flat grouping, user groups support tree hierarchies (for example: Group → Division → Plant → Workshop) so you can map real organizational structures and inherit permissions by level.

### 14.2.1.2.1 Creating and Editing User Groups

In **Admin Console → User Management → User Groups**, click **+** to create a user group, or edit an existing group from the list. Common fields are:

| Field | Description |
|---|---|
| **Name** | User group name. Must be unique under the same parent group; identical names are allowed in different branches. |
| **Description** | Optional notes to distinguish business purpose. |
| **Parent Group** | Optional. Used to build the group hierarchy. If left empty, the group is created as a root group. |

When creating or editing a group, you can also maintain members and roles in the same operation. Changes take effect after save. After a child group is created, its members can inherit roles granted to the parent group and upstream groups.

### 14.2.1.2.2 Managing User Group Members

In the members area of the group detail or edit page, you can:

- Add members: add one or more users to the current group.
- Remove members: remove users from the current group.

When membership changes, permissions obtained through that group are updated accordingly.

### 14.2.1.2.3 Managing User Group Roles

In the roles area of the group detail or edit page, you can assign or remove roles for the group:

- After a role is assigned, group members inherit that role.
- After a role is removed, members lose that role if it was inherited from this group.

Users can belong to multiple groups, and their effective permissions are the union of all permission sources.

When the same user gets roles through multiple group paths, the system merges all available permissions.

The user group role table also provides a **Groups Allowed** column. After groups are selected for a role, members of the current user group and its descendant user groups receive View permission on the selected groups and their subgroups through that role. This column grants View permission only. For complete information about group permissions, see [11.5.6 Group Permissions and Sharing](../../11-collaboration/05-group-and-quick-access.md#1156-group-permissions-and-sharing).

### 14.2.1.2.4 Hierarchy and Deletion Rules

User groups support parent-child hierarchies, which are suitable for structures such as enterprise, plant, and workshop. Keep the following in mind:

- Child groups can inherit roles granted by parent groups.
- You can move a user group under a new parent group to match organizational changes.
- You cannot move a user group under itself or any of its descendants.
- Before deleting a group, handle its child groups first; a parent group with children cannot be deleted directly.
- It is recommended to clean up and adjust in this order: children first, then parent.

### 14.2.1.2.5 User-Centric Group Membership View

On the user details page, you can see the user's group memberships, including direct membership and inherited membership. When editing a user, you can add the user to or remove the user from specific groups, so organizational membership and permission sources can be managed from the user perspective.
