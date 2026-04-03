## Why

修正考勤管理系統 (AMS) 在最終功能測試期間發現的核心異常，包含資料庫聯線初始化失敗、權限驗證不匹配 (403)、以及管理員在審核中心無法看見待審核資料等問題。同時優化暗色模式下的 UI 視覺可讀性。

## What Changes

- **[Prisma]** 實作單例模式並整合 `pg` 適配器，解決 ESM 環境下的 `PrismaClientInitializationError`。
- **[Auth]** 同步 `JWT_SECRET` 配置，修正 Token 簽發與驗證密鑰不一致導致的 `403 Forbidden`。
- **[Approval]** 開放管理員 (ADMIN) 的全局視角，即使非指定審核人亦可看見並核准所有 PENDING 單據。
- **[API]** 補全 `/api/overtime/my` 路徑，修復加班紀錄頁面的 404 報錯。
- **[UI]** 調整「編輯」、「取消」按鈕背景色，以及日曆選擇器小圖示顏色，提升暗色主題下的可見度。

## Capabilities

### New Capabilities
- `overtime-my-history`: 提供個人加班紀錄查詢 API 與清單顯示。
- `admin-global-approval`: 系統管理員具備對所有假單與加班單的直接查閱與決策權限。

### Modified Capabilities
- `core-attendance`: 修正 IP 與 GPS 驗證邏輯中的錯誤處理與顯示。
- `auth-authorization`: 同步 JWT 驗證邏輯與流程。

## Impact

- **Backend**: `auth.controller.ts`, `overtime.controller.ts`, `leave.controller.ts`, `prisma.ts`, `overtime.routes.ts`
- **Frontend**: `App.tsx`, `index.css`
- **Database**: 確保 `Prisma` 連線池在併發環境下的穩定性。
