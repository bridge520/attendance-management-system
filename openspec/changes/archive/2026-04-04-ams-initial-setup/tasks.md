## 1. Project Infrastructure / 專案基礎建設

- [x] 1.1 Create `docker-compose.yml` with PostgreSQL, pgAdmin, Backend, and Frontend services. / 建立包含 PostgreSQL、pgAdmin、後端及前端服務的 `docker-compose.yml`。
- [x] 1.2 Initialize Backend: Express with TypeScript, basic folder structure. / 初始化後端：使用 TypeScript 的 Express 框架，建立基本資料夾結構。
- [x] 1.3 Initialize Frontend: React with Vite and basic styling setup. / 初始化前端：使用 Vite 的 React 框架及基本樣式設定。
- [x] 1.4 Setup Database: Define migration scripts for core tables. / 設置資料庫：定義核心資料表的遷移（Migration）腳本。

## 2. Authentication & User Management / 身份驗證與使用者管理

- [x] 2.1 Implement `User` model and initial roles migration. / 實作 `User` 模型及初始角色遷移。
- [x] 2.2 Implement JWT Authentication and Login endpoint. / 實作 JWT 身份驗證與登入 API。
- [x] 2.3 Implement User CRUD for Administrators. / 為管理員實作使用者增刪改查功能。
- [x] 2.4 Setup `EmailService` with console log provider. / 設置具備主控台日誌提供者的 `EmailService`。

## 3. Attendance Tracking / 考勤追蹤

- [x] 3.1 Implement `Attendance` model and migration. / 實作 `Attendance` 模型與遷移。
- [x] 3.2 Implement Clock-in/out API with IP and GPS validation. / 實作具備 IP 與 GPS 驗證的上下班打卡 API。
- [x] 3.3 Create simple React Clock-in dashboard. / 建立簡單的 React 打卡儀表板。

## 4. Flexible Workflow & Leave / 彈性工作流與請假

- [x] 4.1 Implement `WorkflowPolicies` tables for custom approval flows. / 實作彈性簽核流程所需的 `WorkflowPolicies` 等資料表。
- [x] 4.2 Implement `LeaveRequest` and `OvertimeRequest` models. / 實作 `LeaveRequest` 與 `OvertimeRequest` 模型。
- [x] 4.3 Implement Leave Accrual and OT Auto-conversion logic. / 實作計假與加班自動轉換邏輯。

## 5. Proxy & Permissions / 代理人與權限

- [x] 5.1 Implement `UserProxies` table and inheritance logic. / 實作 `UserProxies` 資料表與繼承邏輯。
- [x] 5.2 Implement Proxy management UI. / 實作代理人管理介面。
