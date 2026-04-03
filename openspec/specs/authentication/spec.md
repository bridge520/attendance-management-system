# authentication

## Purpose
TBD

## Requirements

### Requirement: Email/Password Login / 電子郵件/密碼登入
Users shall be able to login to the system using their email address and the password generated during creation. / 使用者應能使用其電子郵件地址與建立時產生的密碼登入系統。

#### Scenario: User logs in successfully / 使用者登入成功
- **WHEN** user provides correct email and password / 當使用者提供正確的電子郵件與密碼
- **THEN** system returns a secure JWT and allows access to the dashboard. / 系統傳回安全的 JWT 並允許進入儀表板。

### Requirement: Future OAuth Extensibility / 未來 OAuth 擴充性
The authentication architecture shall support adding Google and GitHub OAuth providers in the future. / 身份驗證架構應支援未來增加 Google 與 GitHub OAuth 提供商。

#### Scenario: Backend authentication middleware is provider-agnostic / 後端驗證中間件無關提供商
- **WHEN** a request arrives with a valid identity token (JWT) / 當請求附帶有效的身份令牌 (JWT) 到達時
- **THEN** system identifies the user regardless of the original login source. / 不論原始登入來源為何，系統皆應識別使用者身份。

### Requirement: Email/Password Login / 電子郵件/密碼登入
Users shall be able to login to the system using their email address and the password generated during creation. / 使用者應能使用其電子郵件地址與建立時產生的密碼登入系統。

#### Scenario: User logs in successfully / 使用者登入成功
- **WHEN** user provides correct email and password / 當使用者提供正確的電子郵件與密碼
- **THEN** system returns a secure JWT and allows access to the dashboard. / 系統傳回安全的 JWT 並允許進入儀表板。

### Requirement: Future OAuth Extensibility / 未來 OAuth 擴充性
The authentication architecture shall support adding Google and GitHub OAuth providers in the future. / 身份驗證架構應支援未來增加 Google 與 GitHub OAuth 提供商。

#### Scenario: Backend authentication middleware is provider-agnostic / 後端驗證中間件無關提供商
- **WHEN** a request arrives with a valid identity token (JWT) / 當請求附帶有效的身份令牌 (JWT) 到達時
- **THEN** system identifies the user regardless of the original login source. / 不論原始登入來源為何，系統皆應識別使用者身份。