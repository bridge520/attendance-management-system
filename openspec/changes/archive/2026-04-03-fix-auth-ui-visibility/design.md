## Context

系統在測試階段發現多個阻礙點：
1. **Prisma 初始化失敗**：在 ESM 環境中，Prisma Client 的單例實例化邏輯不穩定。
2. **Auth 403 報錯**：Controller 與 Middleware 之間的 JWT Secret 存在差異，導致合法使用者無法通過驗證。
3. **資料可見性不足**：管理員無法查看非其名下的待審核假單與加班單。
4. **UI 可讀性問題**：深色模式下部分按鈕與圖示對比度不足。

## Goals / Non-Goals

**Goals:**
- 確保 Prisma 連線穩定且符合 ESM 規範。
- 統一認證機制，修正 403 異常。
- 賦予管理員全局審核權限。
- 修正 UI 視覺缺陷，確保所有按鈕與圖示清晰可見。

**Non-Goals:**
- 不涉及大規模的資料庫 Schema 變動。
- 不修改現有的多級審核演算邏輯，僅增加管理員權限入口。

## Decisions

- **Decision 1: Prisma Singleton Pattern**
  - **Rationale**: 為了避免在多次 API 調用中建立過多連線，且修正 ESM 模組載入時的 `PrismaClient` 報錯，我們將在 `lib/prisma.ts` 中固定使用 `pg` 驅動並導出單例。
- **Decision 2: JWT Secret Synchronization**
  - **Rationale**: 修正 Controller 與 Middleware 預設密鑰不一致的問題。未來統一導向 `process.env.JWT_SECRET`。
- **Decision 3: Admin Override in Controllers**
  - **Rationale**: 管理員應具備對系統內所有待核准項目的查閱與決定權。在 `getPending` 與 `approve` 邏輯中增加 `user.role === 'ADMIN'` 的直接准入路徑。
- **Decision 4: Multi-stage UI Styling**
  - **Rationale**: 使用 `.btn-secondary` (`rgba(255,255,255,0.1)`) 來區分次要動作（如取消、返回），並對日期指示器使用 `filter: invert(1)` 來適配深色主題。

## Risks / Trade-offs

- **[Risk] Admin Override 繞過法理依據** → **Mitigation**: 在 `ApprovalLog` 中詳實紀錄審核人 ID，以便事後追蹤是否由管理員代審。
- **[Risk] JWT Secret 曝光** → **Mitigation**: 在最終生產環境中必須設置環境變數，禁止依賴代碼中的預設值。
