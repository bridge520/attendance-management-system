# flexible-workflow

## Purpose
TBD

## Requirements

### Requirement: Customizable Approval Workflow / 可自定義簽核流程
Users shall be able to define multi-level approval stages for different request types. / 使用者可為不同請求類型定義多級簽核階段。

#### Scenario: Admin defines a 3-level approval workflow / 管理員定義三級簽核流程
- **WHEN** admin sets up a "Department Manager -> HR -> CEO" sequence for a leave request / 當管理員為請假申請設定「部門經理 -> 人事 -> 執行長」序列
- **THEN** system routes the request sequentially through these actors for approval. / 系統按序將請求傳送給這些參與者進行核准。

### Requirement: Request Status Tracking / 請求狀態追蹤
Users shall be able to track the current status and actor of their requests. / 使用者應能追蹤其請求的目前狀態與執行人。

#### Scenario: User checks request history / 使用者檢查請求歷史
- **WHEN** user views the "My Requests" dashboard / 當使用者查看「我的請求」儀表板時
- **THEN** system displays each request with its status (Pending, Approved, Rejected) and current reviewer. / 系統顯示各項請求及其狀態（待定、核准、駁回）和目前的審核人。

### Requirement: Customizable Approval Workflow / 可自定義簽核流程
Users shall be able to define multi-level approval stages for different request types. / 使用者可為不同請求類型定義多級簽核階段。

#### Scenario: Admin defines a 3-level approval workflow / 管理員定義三級簽核流程
- **WHEN** admin sets up a "Department Manager -> HR -> CEO" sequence for a leave request / 當管理員為請假申請設定「部門經理 -> 人事 -> 執行長」序列
- **THEN** system routes the request sequentially through these actors for approval. / 系統按序將請求傳送給這些參與者進行核准。

### Requirement: Request Status Tracking / 請求狀態追蹤
Users shall be able to track the current status and actor of their requests. / 使用者應能追蹤其請求的目前狀態與執行人。

#### Scenario: User checks request history / 使用者檢查請求歷史
- **WHEN** user views the "My Requests" dashboard / 當使用者查看「我的請求」儀表板時
- **THEN** system displays each request with its status (Pending, Approved, Rejected) and current reviewer. / 系統顯示各項請求及其狀態（待定、核准、駁回）和目前的審核人。