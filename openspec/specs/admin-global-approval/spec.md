# admin-global-approval Specification

## Purpose
TBD - created by archiving change fix-auth-ui-visibility. Update Purpose after archive.
## Requirements
### Requirement: 管理員全局審核權限
系統管理員 (ADMIN) SHALL 具備在「審核中心」查閱所有員工 `PENDING` 狀態單據的權限，不論工作流目前處於哪一階段。

#### Scenario: 管理員查看他人假單
- **WHEN** 系統管理員登入並導航至審核中心
- **THEN** 系統列出所有待審核的假單與加班單，包含原本不屬於管理員直屬簽核的項目

### Requirement: 管理員代位核准權限
系統管理員 SHALL 具備核准或駁回任何 `PENDING` 申請單的權限。

#### Scenario: 管理員執行代核准
- **WHEN** 系統管理員針對非直屬申請單點擊「核准」
- **THEN** 系統應處理該請求（流轉至下一階或結案），且不應回傳 403 Forbidden 錯誤

