## Why / 為什麼

The current requirement is to build a modern, full-stack Attendance Management System (AMS) that handles employee clock-in/out, flexible approval workflows for leave and overtime, and role-based access control. Spec-driven development will ensure all complex business rules (like proxy permissions and seniority-based leave) are correctly modeled before implementation.
目前的開發需求是建構一個現代化的全棧考勤管理系統 (AMS)，用於處理員工上下班打卡、彈性的請假與加班簽核流程，以及基於角色的存取控制。規格驅動開發 (Spec-driven development) 將確保所有複雜的業務規則（如代理人權限和按年資計假）在實作前都已正確建模。

## What Changes / 變更內容

Starting from an empty project, we will establish:
從空專案開始，我們將建立：
- A Dockerized environment (Postgres, pgAdmin, Backend, Frontend). / Docker 化環境（Postgres, pgAdmin, 後端, 前端）。
- A React-based interface for employees and administrators. / 為員工與管理員設計的 React 介面。
- An Express/TypeScript backend for API and business logic. / 用於 API 和業務邏輯的 Express/TypeScript 後端。
- A PostgreSQL schema supporting flexible workflows and attendance tracking. / 支援彈性工作流與考勤追蹤的 PostgreSQL 綱要。

## Capabilities / 功能特性

### New Capabilities / 新增功能
- `user-management`: Admin CRUD for users with email notifications for passwords. / 使用者管理：管理員對使用者的增刪改查，並附帶密碼郵件通知。
- `authentication`: JWT-based email/password login with future support for OAuth. / 身份驗證：基於 JWT 的電子郵件/密碼登入，未來支援 OAuth。
- `attendance-tracking`: Clock-in/out with GPS and IP range verification. / 考勤追蹤：具備 GPS 和 IP 範圍驗證的上下班打卡。
- `leave-management`: Application and approval for leave with seniority-based annual leave accrual. / 請假管理：請假申請與核准，具備按年資累計的年假制度。
- `overtime-management`: Application and approval for overtime with auto-conversion to compensatory leave. / 加動管理：加班申請與核准，具備自動轉換為補休的功能。
- `flexible-workflow`: Custom multi-level approval stages for requests. / 彈性工作流：自定義的多級申請核准階段。
- `proxy-system`: Permission inheritance for designated proxies during a user's absence. / 代理制度：使用者不在期間，指定代理人的權限繼承。

### Modified Capabilities / 變更功能
- None (Initial setup) / 無（初始設定）

## Impact / 影響範圍

This change initializes the entire project repository structure, database schema, and core service architecture.
此變更將初始化整個專案的存放庫結構、資料庫綱要與核心服務架構。
