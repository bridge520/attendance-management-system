# overtime-my-history Specification

## Purpose
TBD - created by archiving change fix-auth-ui-visibility. Update Purpose after archive.
## Requirements
### Requirement: 個人加班歷史紀錄查詢
系統 SHALL 提供 API 讓登入使用者查詢自己的加班申請歷史紀錄。

#### Scenario: 使用者查看個人加班紀錄
- **WHEN** 登入使用者連線至 「/api/overtime/my」
- **THEN** 系統回傳該使用者所有已提交的加班申請紀錄，且不應回傳 404 錯誤

### Requirement: 加班紀錄清單 UI 顯示
前端介面 SHALL 在「加班紀錄」頁面呈現所有已完成或待審核的個人加班紀錄。

#### Scenario: 加班紀錄頁面列表顯示
- **WHEN** 導航至加班紀錄頁面
- **THEN** 系統應向 API 請求資料並渲染表格，且不應產生 JSON 解析報錯

