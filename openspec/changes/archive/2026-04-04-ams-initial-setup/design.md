## Context / 背景

The Attendance Management System (AMS) needs a robust foundation to handle employee requests, multi-level approvals, and strictly verified clock-ins. This design sets up the core architecture using a Dockerized micro-stack: React (Frontend), Express (Backend), and PostgreSQL (Database).
考勤管理系統 (AMS) 需要一個穩定的架構來處理員工請求、多級簽核與嚴格驗證的打卡。此設計使用 Docker 化微型技術棧：React（前端）、Express（後端）與 PostgreSQL（資料庫）來建立核心架構。

## Goals / Non-Goals / 目標與非目標

**Goals / 目標:**
- Establish a scalable 3-tier architecture with Docker Compose. / 透過 Docker Compose 建立可調整規模的三層式架構。
- Implement a flexible, table-driven approval workflow engine. / 實作靈活、表驅動的簽核流程引擎。
- Define a secure authentication system with JWT. / 定義基於 JWT 的安全身份驗證系統。
- Provide a responsive UI for both mobile (clock-in) and desktop (admin) users. / 為行動端（打卡）與桌面端（管理）使用者提供響應式介面。
- Support proxying of permissions for approval workflows. / 支援簽核流程中的權限代理。

**Non-Goals / 非目標:**
- External OAuth provider implementation (architected for but not implemented in this phase). / 外部 OAuth 提供商實作（已預留架構但不在此階段實作）。
- Real email delivery (simulated via console logs). / 實際的電子郵件寄送（此階段僅透過 Console Log 模擬）。
- Mobile native application (using responsive web instead). / 行動原生應用程式（改採響應式網頁佈局）。

## Decisions / 決策

- **Database / 資料庫**: PostgreSQL for strong consistency and relational modeling of complex workflows/permissions. / 使用 PostgreSQL 以確保複雜工作流與權限建模的強一致性。
- **Workflow Engine / 工作流引擎**: A state-machine approach where "Requests" move through "WorkflowStages" defined by "WorkflowPolicies". This allows the "customizable workflow" requirement. / 採用狀態機方法，由 "WorkflowPolicies" 定義 "Requests" 在 "WorkflowStages" 之間的流轉，實現「可自定義流程」的需求。
- **Authentication / 身份驗證**: JWT stored in HttpOnly cookies for security. Role-based access control (RBAC) middleware in Express. / 使用儲存於 HttpOnly Cookie 的 JWT，以及 Express 中的 RBAC 中間件。
- **Clock-in Verification / 打卡驗證**: 
    - **IP Check / IP 檢查**: Backend validation against a configurable `AllowedIPRanges` table. / 後端根據可設定的 `AllowedIPRanges` 表進行驗證。
    - **Geo Check / 地理位置檢查**: Frontend uses Geolocation API; backend validates coordinates against `JobSite` perimeters. / 前端使用 Geolocation API，後端驗證座標是否在 `JobSite` 的地理圍欄內。
- **Email / 電子郵件**: Abstracted `EmailService` interface with a `ConsoleEmailProvider` for the initial phase. / 初始化階段採用 `ConsoleEmailProvider` 的抽象 `EmailService` 介面。
- **Frontend State Management / 前端狀態管理**: React Context or Zustand for simplicity in the initial phase. / 初期考量簡單性，採用 React Context 或 Zustand。

## Risks / Trade-offs / 風險與權衡

- **Risk / 風險**: Browser geolocation can be spoofed. / 瀏覽器地理位置可被偽造。
  - **Mitigation / 緩解**: Combine with IP-based check and store both GPS and IP for auditing. / 與 IP 檢查結合，並儲存 GPS 和 IP 以供審計。
- **Risk / 風險**: Complexity of "flexible workflow" logic. / 「彈性流程」邏輯的複雜度。
  - **Mitigation / 緩解**: Use a simple state-transition table rather than a full workflow engine (like Temporal) to keep it manageable. / 使用簡單的狀態轉換表，而非像 Temporal 那樣完整的引擎，以保持易管理性。
- **Trade-off / 權衡**: Using responsive web instead of a mobile app for clock-in to save development time. / 使用響應式網頁而非行動 App 來節省開發時間。
