## 1. 資料庫與認證修復 (Database & Auth Fixes)

- [x] 1.1 在 `lib/prisma.ts` 實作單例模式與 `pg` 適配器
- [x] 1.2 修正所有 Controller 引用 Prisma 單例的方式
- [x] 1.3 同步 `auth.controller.ts` 與 `auth.middleware.ts` 的 `JWT_SECRET`

## 2. 審核中心權限擴增 (Approval Center Enhancement)

- [x] 2.1 修改 `leave.controller.ts` 的 `getPendingLeaves` 支援管理員全局視角
- [x] 2.2 修改 `overtime.controller.ts` 的 `getPendingOvertime` 支援管理員全局視角
- [x] 2.3 修改核准邏輯 (`approveLeave`, `approveOvertime`)，允許管理員角色直接核准

## 3. 功能補全與 UI 視覺優化 (Features & UI Polish)

- [x] 3.1 在 `overtime.controller.ts` 實作 `getMyOvertimeRequests`
- [x] 3.2 在 `overtime.routes.ts` 註冊 `/my` 路由
- [x] 3.3 修改 `index.css` 以修正深色模式下按鈕顏色與日曆圖示反轉
- [x] 3.4 優化 `App.tsx` 中按鈕的 CSS Class (使用 `.btn-secondary`)
