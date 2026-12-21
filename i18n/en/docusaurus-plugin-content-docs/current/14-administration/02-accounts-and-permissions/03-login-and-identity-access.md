---
title: Login and Identity Access
sidebar_label: Login and Identity Access
---

# 14.2.3 Login and Identity Access

IDMP supports four sign-in methods: single sign-on (OAuth 2.0), LDAP, Email Login, and Username Login. Each method has a global enabled state, controlled by an administrator under **Admin Console → User Management → Login Management**. Single sign-on is enabled when at least one OAuth provider is enabled.

Only a sign-in method enabled by an administrator appears on the sign-in page for users, and only such a method can be used to create the corresponding account or configure account information for that method. A disabled method provides no sign-in entry, and sign-in attempts made with that method are rejected. For the status of each method, the location of its switch, and its effect on account creation, see [section 14.2.3.1 Login Management](#14231-login-management).

## 14.2.3.1 Login Management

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

The **Email Login** page contains the sign-in switch and the mail server configuration used for verification code emails; see [section 14.3.5](../03-system-configuration.md#1435-email-server-configuration). Click the edit button to enter editing mode, switch the toggle, and save.

The **Username Login** page is also edited in editing mode and contains two further items besides the switch:

- **Default login password**: Optional. Once configured, [Username and password](./01-users-and-user-groups.md#142114-adding-users) can leave the password blank and the new account uses this default password; when not configured, a new account must set an initial password.
- **Login Name Template**: assigns IDMP login names to accounts created via email or OAuth SSO; supports the placeholders `{firstname}`, `{lastname}`, and `{uid}`.

:::note
If turning off a sign-in method would leave no super administrator able to sign in, the system refuses to save and reports that at least one sign-in method must be kept.
:::

## 14.2.3.2 Single Sign-On (OAuth 2.0)

IDMP supports OAuth 2.0 SSO. OAuth configurations are managed under **Admin Console → User Management → OAuth**. On the login page, IDMP reads the configured provider list from the backend and starts authorization with each provider's authorization URL, client ID, redirect URL, and scope.

### 14.2.3.2.1 Creating an OAuth Configuration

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

### 14.2.3.2.2 How Each Provider Type Works

| Type | Source of user information | Special requirements |
|---|---|---|
| **GitHub** | Calls `User Info URL` and parses the response with the built-in GitHub logic. | `User Info URL` is required. |
| **Lark** | Calls `User Info URL` and parses the response with the built-in Lark logic. | `User Info URL` is required. When the token URL uses Feishu's newer endpoint (`.../authen/v2/oauth/token`), the response is parsed according to the newer protocol. |
| **ADFS** | Reads claims from the token response `id_token` and validates it through OIDC discovery and JWKS. | Leave `User Info URL` empty; `Scope` must include `openid`. |
| **Custom** | Calls `User Info URL` and extracts fields using custom JSONPath rules. | `User Info URL` and `Custom Mapping Rules` are required. The mapping rules must include `subject`. |

### 14.2.3.2.3 Custom Mapping Rules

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

### 14.2.3.2.4 ADFS Configuration Notes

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

### 14.2.3.2.5 OAuth Login and Automatic User Provisioning

OAuth login works as follows in the current implementation:

- The login page builds the authorization request from `authorize_url`, `client_id`, `redirect_url`, and `scope`.
- After the provider redirects back to `redirect_url`, the IDMP front end extracts `code` and `state`, then calls the IDMP backend to complete sign-in.
- IDMP looks up the linked account by OAuth provider and `subject`.
- If automatic provisioning is allowed for an unlinked identity, IDMP creates an **Active** OAuth user and grants the roles configured for the provider. The new user is prompted to confirm their profile at first login.
- Deleted or disabled users cannot log in through OAuth.

### 14.2.3.2.6 Optional Deployment Settings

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

### 14.2.3.2.7 Setup Steps

1. Register your application in the OAuth provider's developer console and obtain the Client ID, Client Secret, and configure the Redirect URL.
2. Set the Redirect URL to the IDMP front-end callback page, for example `https://<idmp-host>/login/back`, and make sure it exactly matches the value registered with the provider.
3. In IDMP, go to **Admin Console → User Management → OAuth** and click **+**.
4. Choose the correct type and fill in the configuration:
   - `ADFS`: leave `User Info URL` empty and make sure `Scope` contains `openid`
   - `Custom`: fill in both `User Info URL` and `Custom Mapping Rules`
5. Upload an icon, assign roles, and save the configuration.
6. Sign out and verify that the new login option appears on the login page, and that the first OAuth login creates the account as expected with the configured roles.

## 14.2.3.3 LDAP

IDMP supports integrating with enterprise directory services (such as Active Directory or OpenLDAP) through the LDAP protocol for user import and unified authentication. LDAP configuration is managed under **Admin Console → User Management → LDAP**, which has two sub-pages: **Configuration** and **Import**. Establish the connection on the Configuration page, import directory accounts on the Import page, and those accounts can then sign in with their directory passwords.

### 14.2.3.3.1 Configuring the LDAP Connection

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
Roles are not set on the connection configuration page. When importing accounts, assign a default role in the import step; see [section 14.2.3.3.2](#142332-importing-accounts).
:::

### 14.2.3.3.2 Importing Accounts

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

### 14.2.3.3.3 LDAP User Login

LDAP users enter their login name (or email) and password on the login page. IDMP handles the login as follows:

1. Looks up the IDMP user by login name.
2. If not found and the input contains `@`, looks up an LDAP-type user by email.
3. Once the user is found and the login type is LDAP, IDMP binds to the LDAP server using the supplied credentials.
4. If LDAP authentication succeeds, IDMP issues a JWT token to complete the login.

LDAP user passwords are stored on the LDAP server; IDMP does not store LDAP user passwords.

## 14.2.3.4 Third-Party Platform Accounts

Third-party platform accounts let users sign in to IDMP with an existing social or workplace identity. Configuration is under **Admin Console → User Management → OAuth**, sharing the same form as 14.2.3.2; the difference is that **Type** selects a specific platform instead of `ADFS` or `Custom`.

Supported platforms and the required application type:

| Platform | Application type | Notes |
|---|---|---|
| **WeCom** | Internal enterprise application | Create the app in the WeCom admin console and obtain the Corp ID and application secret |
| **WeChat** | WeChat Open Platform website app | Requires enterprise qualification, and the callback domain must match the authorization callback domain registered on the open platform |
| **Feishu** | Enterprise self-built app | The token URL uses Feishu's newer endpoint `.../authen/v2/oauth/token` |
| **DingTalk** | Internal enterprise application | Application visibility can be scoped |
| **Slack** | Slack App | Bounded by workspace |
| **GitHub** | GitHub OAuth App | IDMP does not check organization membership; any GitHub user who authorizes creates an account |

### 14.2.3.4.1 Configuration Notes

1. Create an application in the platform's developer console and obtain the client ID and client secret.
2. Register the callback URL on the platform, with the value `https://<idmp-host>/login/back`. It must exactly match the **Redirect URL** entered in IDMP, including protocol, port, and path, with no trailing slash.
3. In IDMP, click **+**, choose the platform as **Type**, and fill in the client ID, secret, authorize URL, token URL, and user info URL.
4. To scope the permissions of new accounts, select roles under **Roles**. When left empty, accounts created automatically carry no roles.
5. Save the configuration, sign out, and confirm on the sign-in page that the platform entry appears.

The authorization and user info URLs are fixed by each platform; refer to the platform documentation. For Feishu, the authorization URL is `https://accounts.feishu.cn/open-apis/authen/v1/authorize` and the user info URL is `https://open.feishu.cn/open-apis/authen/v1/user_info`.

### 14.2.3.4.2 Automatic Provisioning and Enterprise Boundaries

On the first sign-in through a third-party platform, IDMP automatically creates an **Active** account with no roles; permissions are assigned later by an administrator. This behavior applies to every third-party platform and there is no per-platform switch.

The difference lies in whether the platform enforces enterprise membership — platforms with a boundary only admit members of that enterprise, while platforms without one admit any user on that platform:

- **With an enterprise boundary:** Feishu enterprise self-built apps, WeCom, DingTalk, and Slack. The authorization scope is determined by the app's publication scope or the workspace membership on the platform side.
- **Without an enterprise boundary:** WeChat Open Platform is open to all WeChat users; GitHub is the same — IDMP reads only the user ID, login name, and primary email, and does not check organization membership. Once such a platform is configured and enabled, any user on that platform can authorize and create an IDMP account.

Accounts created by platforms without a boundary carry no roles and can only access personal settings, with no assets visible, until an administrator assigns roles and element permissions. When configuring such a platform, plan the roles and permissions in advance, or use it only for binding existing accounts — that is, have an administrator create the account first and let the user bind the platform identity in personal settings.

### 14.2.3.4.3 Binding and Unbinding

An existing account can bind a third-party platform identity in **Personal Settings**, after which that platform can be used to sign in quickly by scanning a code. A platform identity that has never been bound cannot sign in, nor does it create a new account by itself.

The system does not allow unbinding an account's only sign-in method. For the impact of unbinding, see [section 14.2.1.1.3](./01-users-and-user-groups.md#142113-binding-and-unbinding-sign-in-identifiers).
