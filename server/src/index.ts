// 🚨 [核心定錨] 強制注入資料庫 URL
process.env.DATABASE_URL = "postgresql://ams_user:ams_password@localhost:5432/attendance_db";
console.log("🛠️ [System] DATABASE_URL 已完成核心注入。");

import express from 'express';
import type { Request, Response } from 'express';

const app = express();
const port = 3001;

app.use(express.json());

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
});

// ⏳ 動態加載路由，確保資料庫初始化發生在環境變數注入之後
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import leaveRoutes from './routes/leave.routes.js';
import overtimeRoutes from './routes/overtime.routes.js';
import proxyRoutes from './routes/proxy.routes.js';
import departmentRoutes from './routes/department.routes.js';
import systemRoutes from './routes/system.routes.js';

app.get('/', (req: Request, res: Response) => {
  res.send('Attendance API Server is ONLINE / 考勤系統 API 已上線運作');
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/overtime', overtimeRoutes);
app.use('/api/proxies', proxyRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/system', systemRoutes);

app.listen(port, () => {
  console.log(`[🚀 SERVER] AMS PRO 已成功啟動於埠號：${port}。連線狀態：正常。`);
});
