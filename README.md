# AMS PRO - 考勤管理系統 (Attendance Management System)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.x-blue.svg)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/database-PostgreSQL-blue.svg)](https://www.postgresql.org/)

這是一個基於 **React + Express + PostgreSQL** 構建的全功能考勤管理系統，專為現代企業設計，支援彈性工作流、地理圍欄驗證與多樣化的請假/加班管理。

---

## 🌟 核心特色 (Key Features)

### 1. 智慧打卡與驗證 (Smart Clock-in)
- **地理圍欄 (Geofencing)**：支援指定地點的 GPS 經緯度範圍驗證。
- **IP 限制**：可設定僅允許特定 IP 網段進行打卡。
- **即時記錄**：自動判斷遲到、早退與異常狀態。

### 2. 靈活的行政管理 (Administrative Flexibility)
- **特休/年假計算**：系統整合入職年資自動計算假期額度。
- **加班轉補休**：支援加班時數自動轉換為補休或申請加班費。
- **補卡申請 (Make-up Punch)**：員工可針對遺漏的打卡進行補登並提交理由，經主管審查後生效。

### 3. 多層級審核工作流 (Workflow & Proxy)
- **彈性審核階層**：支援多級審核（如部門主管 -> HR -> 經理）。
- **職務代理人系統 (Proxy)**：當審核人不在職時，自動依據代理人協議轉授審核權限。

### 4. 數據看板 (Dashboard)
- 管理者可即時監測全公司的出勤概況。
- 員工可即時檢視個人假期餘額與打卡歷史。

---

## 🛠 核心技術棧 (Tech Stack)

- **Frontend**: React 18 (Vite), Lucide Icons, Vanilla CSS (Glassmorphism & Dark Mode).
- **Backend**: Node.js, Express, TypeScript.
- **ORM**: Prisma (Support for PostgreSQL).
- **Database**: PostgreSQL 15.
- **Infrastructure**: Docker & Docker Compose.

---

## 🚀 快速開始 (Quick Start)

### 1. 環境需求
- [Node.js](https://nodejs.org/) (v18.x+)
- [Docker & Docker Compose](https://www.docker.com/)

### 2. 下載與安裝
```bash
git clone https://github.com/bridge520/attendance-management-system.git
cd attendance-management-system
```

### 3. 啟動資料庫服務
使用 Docker 一鍵啟動 PostgreSQL 與 pgAdmin：
```bash
docker-compose up -d
```
註：預設資料庫密碼設定在 `docker-compose.yml` 中。

### 4. 後端設定與數據遷移
```bash
cd server
npm install
# 設定環境變數 (複製 .env.example)
# 執行 Prisma 遷移以建立資料表
npx prisma migrate dev --name init
# 啟動開發者模式
npm run dev
```

### 5. 前端設定
```bash
cd ../client
npm install
npm run dev
```
瀏覽器訪問：`http://localhost:5173`

---

## 📁 專案架構 (Project Structure)

```text
├── client/              # React 前端應用程式
├── server/              # Express 後端 API 服務
│   ├── prisma/          # 資料庫模型與遷移腳本
│   └── src/             # 後端原始碼 (TypeScript)
├── openspec/            # 專案規範與功能設計文件 (AI 驅動開發)
└── docker-compose.yml   # 基礎設施容器定義
```

---

## 🤝 貢獻指南
歡迎通過 Pull Requests 或 Issues 提出改進建議。

## 📜 授權條款
本專案採用 [MIT License](LICENSE) 授權。
