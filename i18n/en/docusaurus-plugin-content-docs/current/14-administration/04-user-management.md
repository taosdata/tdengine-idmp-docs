---
title: User Management
sidebar_label: User Management
---

# 14.4 User Management

User management is accessed from **Admin Console → User Management**. It covers users, user groups, roles, login management, single sign-on (OAuth 2.0), LDAP, and third-party platform accounts.

## 14.4.1 Users

TDengine IDMP assigns each account an internal unique identifier (UID) and keeps accounts separate from sign-in identifiers: one account can bind multiple sign-in identifiers, and any one of them signs in to the same account. Email addresses are no longer the primary key.

| Sign-in identifier | Description |
|---|---|
| **Username** | Set when the account is created; used together with a password |
| **Email** | Bound after verification by email code |
| **Third-party platform** | WeCom, WeChat, Feishu, DingTalk, Slack, GitHub; sign in by scanning a code or authorizing in the app |
| **Enterprise SSO** | OAuth 2.0 or LDAP, configured by an administrator; see the single sign-on and LDAP sections of this chapter |

A phone number is not a sign-in method at present. To sign in with a phone number, set the username to that number; the phone number can still be maintained in the user profile and used for verification during password reset.

The first account created automatically becomes the **Super Admin**. Before that first account exists, anyone who can reach the address can create the super administrator account, so create the account immediately and restrict network access to the system until it is created.

### 14.4.1.1 First-Time Use

On the first visit after installation, activate the license and then create the first account from the sign-in page. For the complete procedure, see [section 2.4](../02-get-started/04-activation-and-login.md).

Once the first account is created, the system no longer accepts account creation from the sign-in page. For how the remaining users are created, see [section 14.4.1.2](#14412-sign-in-methods); integration parameters for third-party platforms and enterprise SSO can only be entered from the sign-in page while the system has no account, and later changes are made in the Admin Console.

### 14.4.1.2 Sign-In Methods

The entries shown on the sign-in page depend on the login methods enabled in [Login Management](#1447-login-management), as well as the single sign-on and third-party platforms configured by an administrator.

| Method | Credentials | Notes |
|---|---|---|
| **Username** | Username + password | Set when the account is created; enter the password on every later sign-in |
| **Email** | Email + password | Email codes are used only for initial binding and password reset |
| **Third-party platform** | Scan a code or authorize in the app | WeCom, WeChat, Feishu, DingTalk, Slack, GitHub |
| **Enterprise SSO** | Redirect to OAuth or LDAP | Configured by an administrator; see the single sign-on and LDAP sections of this chapter |

New users come from three sources:

- **Created by an administrator.** An administrator creates the account in user management, either by email invitation or by adding a username sign-in account, and must assign both roles and the accessible element scope; see [section 14.4.1.4](#14414-adding-users).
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

The sign-in page provides a **Configure mail server** entry; clicking it opens a configuration dialog. Once configured, verification codes and welcome emails are sent from that server's mailbox; if not configured, they are sent through the mail service provided by TDengine. For SMTP fields, see [section 14.5.4](05-system-configuration.md#1454-email-server-configuration).

### 14.4.1.3 Binding and Unbinding Sign-In Identifiers

Sign-in identifiers are bound and unbound in **Personal Settings** (User Profile).

Binding an email address or phone number requires second-factor verification: the system sends a code to the address or number being bound, and the binding completes only after the code is verified. Changing an already bound email address or phone number likewise requires re-verification.

Email addresses and phone numbers returned by third-party platforms and enterprise SSO are always treated as unverified information. They are not written into the account directly and cannot be used for password reset. Only an email address or phone number that has passed code verification can be used to reset a password.

An account created through a third-party platform or OAuth can set a username and password in personal settings and bind verified email addresses and phone numbers. Once that is done, the account can sign in either through the original platform or with the username or email plus password, and a forgotten password can be reset through the verified contact. This step is optional, but without it the account has no local sign-in method, and it becomes inaccessible if the original platform is unavailable.

LDAP accounts have no local password. Their passwords are managed by the enterprise directory; IDMP neither stores nor changes them, and no password-related entries appear in personal settings.

The system enforces uniqueness on external identities: one external ID can bind to only one internal UID, and the same external ID cannot appear on two accounts.

An existing account can bind a third-party platform identity in personal settings, after which that platform can be used to sign in quickly by scanning a code. A platform identity that has never been bound cannot sign in, nor does it create a new account by itself.

The system does not allow unbinding an account's only sign-in method: when a method is the last one remaining, the unbind action is disabled and the page shows **Your only sign-in method**. To unbind, bind another sign-in method first.

When the account has other sign-in methods, a platform binding can be removed. Unbinding clears the association between that platform identity and the account, and the account remains usable through its other methods. If the same platform is authorized again later, the system treats it as a new user and creates a new empty account; the original account's profile and permissions are not restored.

### 14.4.1.4 Adding Users

Click **+** in the top-right corner of **Admin Console → User Management → Users**. The tabs at the top list the account creation methods currently available, controlled by the switches in [Login Management](#1447-login-management); when only one method is available, no tabs are shown:

| Method | Description |
|---|---|
| **Email invitation** | Enter the email and assign roles; the system sends an activation link to that address, and the user sets their own password |
| **Username and password** | The administrator directly creates a local account with a username and initial password; no email is required |

When email sign-in is turned off, **Email invitation** no longer appears; when username sign-in is turned off, **Username and password** no longer appears. When both are off, the page has no available creation method.

LDAP users are imported in bulk on the **Import** sub-page of LDAP, see [section 14.4.5.2](#14452-importing-accounts); accounts created by enterprise SSO or third-party platforms on first sign-in are provisioned automatically and do not need to be added beforehand in user management.

#### Email Invitation

| Field | Description |
|---|---|
| **Email** | The new user's email address |
| **Roles** | One or more roles to assign, each with a configurable set of accessible elements. Required — an account without roles cannot access any resource after signing in |

The invited user receives an email with a link to set their personal information and password. The invitation link is valid for 24 hours from the time it is sent. IDMP first creates the account in the **Invited** state. The account becomes **Active** only after the user completes activation.

A deleted account can be invited again with the same email address; re-inviting clears the previous name, position, avatar, and other profile data and activates the account as a new user.

Apart from the methods above, self-registration is not available.

:::note
Invitation emails are sent through the mail service provided by TDengine by default, which requires the environment hosting IDMP to have internet access. If the deployment is offline, or you want to send mail through your own mail server, configure the mail server first; see [section 14.5.4](05-system-configuration.md#1454-email-server-configuration). Without that configuration and without internet access, invited users will not receive the invitation email.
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

The **Default login password** is configured under **User Management → Login Management → Username Login**, see [section 14.4.7](#1447-login-management).

:::note
The initial password can only be set when the account is created. After creation the administrator cannot view it; to set a new local password for a user, an administrator with the **Manage Local Passwords** permission does so in the user details, see [section 14.4.1.7](#14417-password-reset-and-change).
:::

### 14.4.1.5 User List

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

### 14.4.1.6 Controlling Element Access per Role Assignment

When assigning a role to a user, you can also restrict which elements that user can access under that role. This is done through the **Resource Configuration** dialog, opened by clicking the **Elements Allowed to Access** column for a role row.

The dialog shows two panels:

- **Left panel:** The full element tree. Check the top-level element nodes you want to grant access to. Checking a node gives the user access to that node and all elements below it in the hierarchy.
- **Right panel:** A live preview of the selected elements.

**Example:** If you assign a user the *Data Analysts* role and check only **Utilities** in the Resource Configuration dialog, that user will be able to see and work with the entire Utilities element subtree but will have no visibility into other top-level elements such as Oil Field. The unselected elements are completely hidden from the user's asset tree — they will not appear at all in the Explorer or any related dashboards, analyses, or events.

A user can hold multiple roles, each with its own element access configuration. The user's effective element access is the union of all granted top-level nodes across all their roles.

Built-in roles available for assignment:

| Role | Typical Use |
|---|---|
| **Plant Managers and Supervisors** | Operational oversight across production assets |
| **IT/OT System Administrators** | Infrastructure and system configuration |
| **Maintenance Personnel** | Equipment maintenance and work orders |
| **Data Analysts** | Data exploration, dashboards, and reporting |
| **Operations Personnel** | Day-to-day plant operations |
| **Process Engineers** | Process optimization and analysis |
| **Super Admin** | Full system administration |

### 14.4.1.7 Password Reset and Change

Invited users set their own password during the first sign-in through the invitation link. A username sign-in account created by an administrator must set a new password on first sign-in before entering the system.

If you forget your password, click **Forgot Password** on the sign-in page and reset it after receiving a verification code at your verified email address or phone number. Accounts without a verified email address or phone number cannot recover their password themselves. The passwords of LDAP accounts are managed by the enterprise directory and cannot be reset within IDMP; contact the directory administrator.

A signed-in user can change the password under **Personal Settings → Profile** by entering the current password and a new one. See [section 14.8.2.2](08-profile-settings.md#14822-password-changes).

An administrator with the **Manage Local Passwords** permission can set a new local password for a user when editing the user details; after the new password takes effect, the user must also change it at the next sign-in. Super administrators cannot be reset this way.

## 14.4.2 User Groups

User groups are used to manage users as a group and assign roles in bulk. In addition to flat grouping, user groups support tree hierarchies (for example: Group → Division → Plant → Workshop) so you can map real organizational structures and inherit permissions by level.

### 14.4.2.1 Creating and Editing User Groups

In **Admin Console → User Management → User Groups**, click **+** to create a user group, or edit an existing group from the list. Common fields are:

| Field | Description |
|---|---|
| **Name** | User group name. Must be unique under the same parent group; identical names are allowed in different branches. |
| **Description** | Optional notes to distinguish business purpose. |
| **Parent Group** | Optional. Used to build the group hierarchy. If left empty, the group is created as a root group. |

When creating or editing a group, you can also maintain members and roles in the same operation. Changes take effect after save. After a child group is created, its members can inherit roles granted to the parent group and upstream groups.

### 14.4.2.2 Managing User Group Members

In the members area of the group detail or edit page, you can:

- Add members: add one or more users to the current group.
- Remove members: remove users from the current group.

When membership changes, permissions obtained through that group are updated accordingly.

### 14.4.2.3 Managing User Group Roles

In the roles area of the group detail or edit page, you can assign or remove roles for the group:

- After a role is assigned, group members inherit that role.
- After a role is removed, members lose that role if it was inherited from this group.

Users can belong to multiple groups, and their effective permissions are the union of all permission sources.

When the same user gets roles through multiple group paths, the system merges all available permissions.

### 14.4.2.4 Hierarchy and Deletion Rules

User groups support parent-child hierarchies, which are suitable for structures such as enterprise, plant, and workshop. Keep the following in mind:

- Child groups can inherit roles granted by parent groups.
- You can move a user group under a new parent group to match organizational changes.
- You cannot move a user group under itself or any of its descendants.
- Before deleting a group, handle its child groups first; a parent group with children cannot be deleted directly.
- It is recommended to clean up and adjust in this order: children first, then parent.

### 14.4.2.5 User-Centric Group Membership View

On the user details page, you can see the user's group memberships, including direct membership and inherited membership. When editing a user, you can add the user to or remove the user from specific groups, so organizational membership and permission sources can be managed from the user perspective.

## 14.4.3 Roles

IDMP uses role-based access control (RBAC). Each role grants view, add, delete, and edit permissions on one or more resource types. A user can hold multiple roles; their effective permissions are the union of all assigned roles.

The system includes several built-in roles. You can also create custom roles by clicking **+** on the roles list page.

**Resources covered by role permissions include:** Element Templates, AI features, Event Templates, Enumeration Sets, Analyses, External Tables, Email Configuration, Notification Rule Templates, Dashboard Templates, Data Backup, Dashboards, Elements, OAuth, Users, Roles, UOM, Panel Templates, Data In, and more.

### 14.4.3.1 Element-Level Access Control

Because elements are organized in a tree hierarchy, element access is controlled separately from other permissions. Even if a role grants access to elements in general, each user's element visibility is further narrowed down to specific top-level nodes configured during invitation or user editing.

Elements that a user cannot access are completely invisible in the asset tree — they do not appear even as collapsed nodes. Attributes, analyses, events, panels, and dashboards linked to inaccessible elements are equally hidden, ensuring strong data isolation between teams, sites, or business units.

## 14.4.4 Single Sign-On (OAuth 2.0)

IDMP supports OAuth 2.0 SSO. OAuth configurations are managed under **Admin Console → User Management → OAuth**. On the login page, IDMP reads the configured provider list from the backend and starts authorization with each provider's authorization URL, client ID, redirect URL, and scope.

### 14.4.4.1 Creating an OAuth Configuration

Click **+** to add a new OAuth provider. Fill in the following fields:

| Field | Required | Description |
|---|:---:|---|
| **Icon** | Yes | Provider logo image shown on the login page. Supported formats are `png/jpg/jpeg/gif/webp`, and the file must be smaller than 1 MB. |
| **Name** | Yes | Display name for the OAuth option (for example, `GitHub`, `Lark`, or `ADFS`). |
| **Type (User Info Mapping Type)** | Yes | Choose `GitHub`, `Lark`, `ADFS`, or `Custom`. This field controls how IDMP retrieves and parses user information. |
| **Client ID** | Yes | Application identifier registered with the OAuth provider. |
| **Client Secret** | Yes | Secret key obtained from the OAuth provider's developer console. |
| **Authorize URL** | Yes | The OAuth 2.0 authorization endpoint URL (`http://` or `https://`). |
| **Token URL** | Yes | The token exchange endpoint URL (`http://` or `https://`). |
| **User Info URL** | Required for non-ADFS | Endpoint used to retrieve the user profile. Leave it empty for `ADFS`. |
| **Redirect URL** | Yes | Callback URL registered with the provider. In most deployments this should be the IDMP front-end callback page, for example `https://<idmp-host>/login/back`. |
| **Scope** | No | Requested permission scopes. For `ADFS`, the scope must include `openid`; `openid profile email` is the recommended value. |
| **Custom Mapping Rules** | Required when `Custom` is selected | JSONPath expressions for the stable identifier `subject` and optional profile fields. |
| **Roles** | Yes | Roles assigned to users who log in through this OAuth provider. |

### 14.4.4.2 How Each Provider Type Works

| Type | Source of user information | Special requirements |
|---|---|---|
| **GitHub** | Calls `User Info URL` and parses the response with the built-in GitHub logic. | `User Info URL` is required. |
| **Lark** | Calls `User Info URL` and parses the response with the built-in Lark logic. | `User Info URL` is required. When the token URL uses Feishu's newer endpoint (`.../authen/v2/oauth/token`), the response is parsed according to the newer protocol. |
| **ADFS** | Reads claims from the token response `id_token` and validates it through OIDC discovery and JWKS. | Leave `User Info URL` empty; `Scope` must include `openid`. |
| **Custom** | Calls `User Info URL` and extracts fields using custom JSONPath rules. | `User Info URL` and `Custom Mapping Rules` are required. The mapping rules must include `subject`. |

### 14.4.4.3 Custom Mapping Rules

When **User Info Mapping Type** is `Custom`, provide a JSON object mapping field names to JSONPath expressions:

```json
{
  "subject": "$.sub",
  "name": "$.username",
  "email": "$.email",
  "nickname": "$.display_name",
  "description": "$.bio",
  "phone": "$.contact.mobile"
}
```

`subject` is the only required mapping. Its JSONPath must point to the stable, unique identifier the identity provider assigns to the user, such as a Subject or OpenID. The `name`, `email`, `nickname`, `description`, and `phone` mappings are optional.

### 14.4.4.4 ADFS Configuration Notes

For `ADFS`, use the standard ADFS OAuth/OIDC endpoints under the same base path, for example:

```text
Authorize URL: https://adfs.example.com/adfs/oauth2/authorize
Token URL:     https://adfs.example.com/adfs/oauth2/token
Redirect URL:  https://<idmp-host>/login/back
Scope:         openid profile email
```

The current implementation automatically derives `/.well-known/openid-configuration` from the configured `Authorize URL` or `Token URL`, reads `issuer` and `jwks_uri`, downloads JWKS, and validates the following aspects of the `id_token`:

- Signature
- `iss`
- `aud` (must match `Client ID`)
- `exp`
- Optional `nbf`

ADFS claim mapping is fixed in the current implementation:

- Email: `upn`, with fallback to `email`
- Display name: `given_name + family_name`, with fallback to `unique_name` when `given_name` is missing
- Nickname: `unique_name`

### 14.4.4.5 OAuth Login and Automatic User Provisioning

OAuth login works as follows in the current implementation:

- The login page builds the authorization request from `authorize_url`, `client_id`, `redirect_url`, and `scope`.
- After the provider redirects back to `redirect_url`, the IDMP front end extracts `code` and `state`, then calls the IDMP backend to complete sign-in.
- IDMP looks up the linked account by OAuth provider and `subject`.
- If automatic provisioning is allowed for an unlinked identity, IDMP creates an **Active** OAuth user and grants the roles configured for the provider. The new user is prompted to confirm their profile at first login.
- Deleted or disabled users cannot log in through OAuth.

### 14.4.4.6 Optional Deployment Settings

The following settings affect the final login-page and OAuth behavior:

| Setting | Effect |
|---|---|
| `tda.sso-login-first` | Automatically redirects the login page to the first available OAuth provider. |
| `tda.sso-login-silent` | Adds `prompt=none` during automatic redirection, which is useful for silent SSO attempts. |
| `tda.oauth.tls-configuration-name` | Points to a named `quarkus.tls.<name>` configuration used for OAuth/ADFS HTTPS certificate validation. If unset, IDMP uses the JVM default trust store and hostname verification. |

If the OAuth or ADFS endpoint uses a private CA or self-signed certificate, you can explicitly configure TLS, for example:

```yaml
tda:
  oauth:
    tls-configuration-name: oauth-client

quarkus:
  tls:
    oauth-client:
      trust-all: true
```

:::note
`trust-all: true` is only recommended for test environments. In production, configure a proper trust store instead of disabling certificate validation.
:::

### 14.4.4.7 Setup Steps

1. Register your application in the OAuth provider's developer console and obtain the Client ID, Client Secret, and configure the Redirect URL.
2. Set the Redirect URL to the IDMP front-end callback page, for example `https://<idmp-host>/login/back`, and make sure it exactly matches the value registered with the provider.
3. In IDMP, go to **Admin Console → User Management → OAuth** and click **+**.
4. Choose the correct type and fill in the configuration:
   - `ADFS`: leave `User Info URL` empty and make sure `Scope` contains `openid`
   - `Custom`: fill in both `User Info URL` and `Custom Mapping Rules`
5. Upload an icon, assign roles, and save the configuration.
6. Sign out and verify that the new login option appears on the login page, and that the first OAuth login creates the account as expected with the configured roles.

## 14.4.5 LDAP

IDMP supports integrating with enterprise directory services (such as Active Directory or OpenLDAP) through the LDAP protocol for user import and unified authentication. LDAP configuration is managed under **Admin Console → User Management → LDAP**, which has two sub-pages: **Configuration** and **Import**. Establish the connection on the Configuration page, import directory accounts on the Import page, and those accounts can then sign in with their directory passwords.

### 14.4.5.1 Configuring the LDAP Connection

On the LDAP page, click the edit button and fill in the following fields:

| Field | Required | Description |
|---|:---:|---|
| **Enabled** | — | Turns LDAP authentication on or off. When disabled, both LDAP user import and LDAP login are unavailable. |
| **URL** | Yes | LDAP server address, for example `ldap://localhost:389` or `ldaps://localhost:636`. |
| **Bind DN** | No | LDAP bind account DN used to search for users, for example `cn=admin,dc=taosdata,dc=com`. Leave empty if the LDAP server allows anonymous search. |
| **Password** | No | Password for the Bind DN account. The password is stored encrypted in the database and displayed as a masked value when editing. |
| **Search Base DN** | Yes | The starting node for user search, for example `dc=taosdata,dc=com`. |
| **Login Attribute** | Yes | The LDAP attribute used for login. Defaults to `uid`. If set to `mail`, users can log in directly with their email address. |
| **Search Filter** | Yes | Additional LDAP search criteria, for example `(objectClass=inetOrgPerson)`. |

Click save after completing the configuration. If the password field displays a masked value (`********`), the existing password is retained. Clear the field to remove the password.

:::note
Roles are not set on the connection configuration page. When importing accounts, assign a default role in the import step; see [section 14.4.5.2](#14452-importing-accounts).
:::

### 14.4.5.2 Importing Accounts

Use the **Import** sub-page of the LDAP page to bring directory accounts into IDMP. Enable and save the LDAP connection on the **Configuration** sub-page first; otherwise the import page reports that LDAP is not enabled.

1. Choose the import mode. By default only users are imported; select **Also import user groups and their members** to import by group, creating group members along with the group.
2. Enter a keyword and click **Search**, then select the users or groups to import in the results table. A single search returns at most 200 entries; the page prompts you to narrow the search when the limit is reached.
3. Assign roles to the accounts being imported. In user mode, choose default roles or place the users in a group that already carries roles; in group mode, configure roles and accessible elements for each selected group.
4. Click the import button to submit. The import runs asynchronously; progress and results are available in **Import History** in the upper-right corner.

:::note
Users without roles are not imported. In user mode, the import is rejected when neither default roles are selected nor the user is placed in a group that carries roles.
:::

**LDAP attribute to IDMP user field mapping:**

| LDAP Attribute | IDMP Field | Notes |
|---|---|---|
| Login attribute (e.g. `uid`) | Login Name | Determined by the "Login Attribute" configuration |
| `mail`, or `EmailAddress` | Email | Required; the user is skipped if this attribute is missing |
| `givenName`, `cn`, or login attribute | First Name | Tried in order; falls back to the login name |
| `sn` | Last Name | Optional |
| `mobile`, `Telephone`, or `telephoneNumber` | Phone | Tried in order |
| Distinguished Name (DN) | Description | The user's full DN in the LDAP directory |

**Import rules:**

- Entries without an email address are skipped.
- Entries whose login name already exists in IDMP are skipped; existing accounts are never overwritten.
- After a successful import, the entry is shown as **Imported** in the status column and is recognized on the next search.
- Users removed from LDAP are not automatically deleted from IDMP and must be handled separately.

### 14.4.5.3 LDAP User Login

LDAP users enter their login name (or email) and password on the login page. IDMP handles the login as follows:

1. Looks up the IDMP user by login name.
2. If not found and the input contains `@`, looks up an LDAP-type user by email.
3. Once the user is found and the login type is LDAP, IDMP binds to the LDAP server using the supplied credentials.
4. If LDAP authentication succeeds, IDMP issues a JWT token to complete the login.

LDAP user passwords are stored on the LDAP server; IDMP does not store LDAP user passwords.

## 14.4.6 Third-Party Platform Accounts

Third-party platform accounts let users sign in to IDMP with an existing social or workplace identity. Configuration is under **Admin Console → User Management → OAuth**, sharing the same form as 14.4.4; the difference is that **Type** selects a specific platform instead of `ADFS` or `Custom`.

Supported platforms and the required application type:

| Platform | Application type | Notes |
|---|---|---|
| **WeCom** | Internal enterprise application | Create the app in the WeCom admin console and obtain the Corp ID and application secret |
| **WeChat** | WeChat Open Platform website app | Requires enterprise qualification, and the callback domain must match the authorization callback domain registered on the open platform |
| **Feishu** | Enterprise self-built app | The token URL uses Feishu's newer endpoint `.../authen/v2/oauth/token` |
| **DingTalk** | Internal enterprise application | Application visibility can be scoped |
| **Slack** | Slack App | Bounded by workspace |
| **GitHub** | GitHub OAuth App | IDMP does not check organization membership; any GitHub user who authorizes creates an account |

### 14.4.6.1 Configuration Notes

1. Create an application in the platform's developer console and obtain the client ID and client secret.
2. Register the callback URL on the platform, with the value `https://<idmp-host>/login/back`. It must exactly match the **Redirect URL** entered in IDMP, including protocol, port, and path, with no trailing slash.
3. In IDMP, click **+**, choose the platform as **Type**, and fill in the client ID, secret, authorize URL, token URL, and user info URL.
4. To scope the permissions of new accounts, select roles under **Roles**. When left empty, accounts created automatically carry no roles.
5. Save the configuration, sign out, and confirm on the sign-in page that the platform entry appears.

The authorization and user info URLs are fixed by each platform; refer to the platform documentation. For Feishu, the authorization URL is `https://accounts.feishu.cn/open-apis/authen/v1/authorize` and the user info URL is `https://open.feishu.cn/open-apis/authen/v1/user_info`.

### 14.4.6.2 Automatic Provisioning and Enterprise Boundaries

On the first sign-in through a third-party platform, IDMP automatically creates an **Active** account with no roles; permissions are assigned later by an administrator. This behavior applies to every third-party platform and there is no per-platform switch.

The difference lies in whether the platform enforces enterprise membership — platforms with a boundary only admit members of that enterprise, while platforms without one admit any user on that platform:

- **With an enterprise boundary:** Feishu enterprise self-built apps, WeCom, DingTalk, and Slack. The authorization scope is determined by the app's publication scope or the workspace membership on the platform side.
- **Without an enterprise boundary:** WeChat Open Platform is open to all WeChat users; GitHub is the same — IDMP reads only the user ID, login name, and primary email, and does not check organization membership. Once such a platform is configured and enabled, any user on that platform can authorize and create an IDMP account.

Accounts created by platforms without a boundary carry no roles and can only access personal settings, with no assets visible, until an administrator assigns roles and element permissions. When configuring such a platform, plan the roles and permissions in advance, or use it only for binding existing accounts — that is, have an administrator create the account first and let the user bind the platform identity in personal settings.

### 14.4.6.3 Binding and Unbinding

An existing account can bind a third-party platform identity in **Personal Settings**, after which that platform can be used to sign in quickly by scanning a code. A platform identity that has never been bound cannot sign in, nor does it create a new account by itself.

The system does not allow unbinding an account's only sign-in method. For the impact of unbinding, see [section 14.4.1.3](#14413-binding-and-unbinding-sign-in-identifiers).

## 14.4.7 Login Management

**Admin Console → User Management → Login Management** lists the four sign-in methods supported by the system together with their status; click any method to open its settings page.

| Sign-in method | What it enables | Where to enable or disable |
|---|---|---|
| **OAuth** | Enabled OAuth providers | Providers list, enable or disable each provider |
| **LDAP** | Users in the LDAP directory | **Enabled** switch on the LDAP configuration page |
| **Email Login** | Email + password | Login Management → Email Login |
| **Username Login** | Username + password | Login Management → Username Login |

OAuth shows as **Enabled** when at least one provider is enabled; the status of the other three directly reflects the switch on their own pages.

After a sign-in method is turned off:

- The entry no longer appears on the sign-in page; when all four are off, the sign-in page shows **No sign-in methods available**
- Sign-in attempts with that method are rejected
- The corresponding account creation method becomes unavailable: turning off Email Login removes **Email invitation** from user management; turning off Username Login removes **Username and password**

The **Email Login** page contains the sign-in switch and the mail server configuration used for verification code emails; see [section 14.5.4](05-system-configuration.md#1454-email-server-configuration). Click the edit button to enter editing mode, switch the toggle, and save.

The **Username Login** page is also edited in editing mode and contains two further items besides the switch:

- **Default login password**: Optional. Once configured, [Username and password](#14414-adding-users) can leave the password blank and the new account uses this default password; when not configured, a new account must set an initial password.
- **Login Name Template**: assigns IDMP login names to accounts created via email or OAuth SSO; supports the placeholders `{firstname}`, `{lastname}`, and `{uid}`.

:::note
If turning off a sign-in method would leave no super administrator able to sign in, the system refuses to save and reports that at least one sign-in method must be kept.
:::
