import React, { useState, useEffect, useMemo } from 'react';
import { 
  LogOut, Users, Settings, CheckCircle, 
  PlusCircle, Clock, Calendar, List, Briefcase, 
  AlertCircle, ChevronLeft, ChevronRight, Download
} from 'lucide-react';
import './index.css';

const STATUS_MAP: Record<string, string> = {
  NORMAL_IN: '正常上班',
  LATE: '上班遲到',
  NORMAL_OUT: '正常下班',
  EARLY_LEAVE: '提早下班',
  ABNORMAL: '出勤異常',
  PENDING: '審核中',
  APPROVED: '已核准',
  REJECTED: '已駁回'
};

interface User { id: string; email: string; name: string; role: string; seniority?: number; employeeNo?: string; status?: string; departmentId?: string; department?: { name: string }; }
interface LeaveRequest { id: string; type: string; startDate: string; endDate: string; reason: string; status: string; user: { name: string; email: string }; }
interface AttendanceRecord { id: string; clockIn: string; clockOut: string | null; isManual: boolean; status?: string; }
interface Department { id: string; name: string; }

// 視圖枚舉：定義系統中所有的主介面切換點
type View = 'CLOCK' | 'ATT_LOG' | 'MAKEUP_LOG' | 'LEAVE_APPLY' | 'LEAVE_LOG' | 'APPROVE_CENTER' | 'USER_MGMT' | 'OT_APPLY' | 'OT_LOG' | 'PROXY_MGMT' | 'ADMIN_SETTINGS' | 'APPROVE_LOGS';

export default function App() {
  // 驗證狀態：優先從 localStorage 恢復 token 與使用者資訊
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch { return null; }
  });

  // UI 切換與導覽狀態
  const [currentView, setCurrentView] = useState<View>('CLOCK'); // 當前顯示的畫面 (Dashboard, History, etc.)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); // 側邊欄是否縮放
  const [loading, setLoading] = useState(false); // 控制全域按鈕或數據加載的加載中狀態
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null); // 頂部的橫幅訊息提示
  const [currentTime, setCurrentTime] = useState(new Date()); // 每秒更新一次，用來顯示大時鐘

  // 業務數據清單 (Array States)
  const [userList, setUserList] = useState<User[]>([]); // 員工管理列表
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]); // 待審核假單
  const [attHistory, setAttHistory] = useState<AttendanceRecord[]>([]); // 個人出勤歷史
  const [leaveHistory, setLeaveHistory] = useState<LeaveRequest[]>([]); // 個人請假歷史
  const [leaveBalances, setLeaveBalances] = useState<any>(null); // 特休與補休餘額
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null); // 今日是否已打卡的紀錄
  const [otHistory, setOtHistory] = useState<any[]>([]); // 個人加班歷史
  const [pendingOTs, setPendingOTs] = useState<any[]>([]); // 待審核加班
  const [pendingMakeUps, setPendingMakeUps] = useState<any[]>([]); // 待審核補卡
  const [approvalLogs, setApprovalLogs] = useState<any[]>([]); // 歷史審核紀錄紀錄

  // 彈窗狀態
  const [showUserModal, setShowUserModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [showMakeUpModal, setShowMakeUpModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [adjustingUserId, setAdjustingUserId] = useState<string | null>(null); // 保存管理員手動維護時的對象 ID

  // 表單數據
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'USER', seniority: '0', employeeNo: '', status: 'ACTIVE', departmentId: '' });
  const [leaveForm, setLeaveForm] = useState({ type: 'ANNUAL', startDate: '', endDate: '', reason: '' });
  const [otForm, setOtForm] = useState({ date: '', hours: '', reason: '', convertTo: 'COMPENSATORY_LEAVE' });
  const [proxyForm, setProxyForm] = useState({ proxyUserId: '', startDate: '', endDate: '' });
  const [jobSiteForm, setJobSiteForm] = useState({ name: '', latitude: '', longitude: '', radius: '500' });
  const [ipRangeForm, setIpRangeForm] = useState({ ipPattern: '', description: '' });
  const [adjustForm, setAdjustForm] = useState({ clockIn: '', clockOut: '', jobSiteId: '' });
  const [makeUpForm, setMakeUpForm] = useState({ date: '', inChecked: false, outChecked: false, clockInTime: '', clockOutTime: '', reason: '' });
  const [makeUpHistory, setMakeUpHistory] = useState<any[]>([]);
  const [deptForm, setDeptForm] = useState({ name: '' });
  const [workingHoursForm, setWorkingHoursForm] = useState({ start: '09:00', end: '18:00', gracePeriodMinutes: '10', maxMakeupPunches: '3', enableGps: true, enableIp: true });
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    // 啟動系統時鐘：每秒更新一次 currentTime 狀態，帶動儀表板時間跳動
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  /**
   * 核心資料抓取邏輯：依據當前視圖載入對應 API 數據
   */
  const fetchData = async () => {
    if (!token) return;
    const h = { Authorization: `Bearer ${token}` };
    
    // 首頁/打卡視圖：載入假單餘額與今日出勤
    if (currentView === 'CLOCK') {
      fetch('http://localhost:3001/api/overtime/balances', { headers: h }).then(r => r.json()).then(d => setLeaveBalances(d));
      fetch('http://localhost:3001/api/system/WORKING_HOURS', { headers: h }).then(r => r.json()).then(d => {
        if (d?.value) setWorkingHoursForm(prev => ({ ...prev, ...JSON.parse(d.value) }));
      });
      fetch('http://localhost:3001/api/attendance/my', { headers: h }).then(r => r.json()).then(d => {
        if (Array.isArray(d)) {
          setAttHistory(d);
          const today = new Date().toLocaleDateString();
          const found = d.find(r => new Date(r.clockIn).toLocaleDateString() === today);
          setTodayRecord(found || null);
        }
      });
    }

    // 各視圖對應之資料載入
    if (currentView === 'ATT_LOG' || currentView === 'MAKEUP_LOG') fetch('http://localhost:3001/api/attendance/my', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setAttHistory(d));
    if (currentView === 'MAKEUP_LOG') fetch('http://localhost:3001/api/attendance/makeup/my', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setMakeUpHistory(d));
    if (currentView === 'LEAVE_LOG' || currentView === 'LEAVE_APPLY') fetch('http://localhost:3001/api/leave/my', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setLeaveHistory(d));
    if (currentView === 'USER_MGMT' || currentView === 'PROXY_MGMT') fetch('http://localhost:3001/api/users', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setUserList(d));
    if (currentView === 'USER_MGMT' || currentView === 'PROXY_MGMT') fetch('http://localhost:3001/api/users', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setUserList(d));
    if (currentView === 'OT_LOG' || currentView === 'OT_APPLY') fetch('http://localhost:3001/api/overtime/my', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setOtHistory(d));
    
    // 管理員/系統設定視圖
    if (currentView === 'ADMIN_SETTINGS' || currentView === 'USER_MGMT') {
      fetch('http://localhost:3001/api/departments', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setDepartments(d));
      fetch('http://localhost:3001/api/system/WORKING_HOURS', { headers: h }).then(r => r.json()).then(d => {
        if (d?.value) setWorkingHoursForm(prev => ({ ...prev, ...JSON.parse(d.value) }));
      });
    }

    if (currentView === 'APPROVE_CENTER') {
      fetch('http://localhost:3001/api/leave/pending', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setPendingLeaves(d));
      fetch('http://localhost:3001/api/overtime/pending', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setPendingOTs(d));
      fetch('http://localhost:3001/api/attendance/makeup/pending', { headers: h }).then(r => r.json()).then(d => Array.isArray(d) && setPendingMakeUps(d));
    }

    // 審核紀錄：僅限管理員
    if (currentView === 'APPROVE_LOGS') {
      console.log('Fetching approval logs...');
      fetch('http://localhost:3001/api/system/approval-logs', { headers: h })
        .then(r => {
          console.log('Logs response status:', r.status);
          return r.json();
        })
        .then(d => {
          console.log('Logs data received:', d);
          if (Array.isArray(d)) {
            setApprovalLogs(d);
          } else {
            console.error('Logs data is not an array:', d);
          }
        })
        .catch(err => console.error('Fetch logs error:', err));
    }
  };

  useEffect(() => { fetchData(); }, [token, currentView]);

  /**
   * 登入處理：提交電郵與密碼，獲取 JWT Token 並儲存於本地快取
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setActionMessage(null);
    try {
      const res = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      // 成功後將憑證存入 localStorage
      localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token); setUser(data.user);
    } catch (e: any) { setActionMessage({ type: 'error', text: e.message }); } finally { setLoading(false); }
  };

  /**
   * 上下班打卡處理：支援 GPS 定位驗證 (若系統有開啟)
   */
  const handleClockAction = async (type: 'in' | 'out') => {
    setLoading(true); setActionMessage(null);

    // 實際呼叫後端 API 的閉包函式
    const hitApi = async (lat?: number, lng?: number) => {
      try {
        const res = await fetch(`http://localhost:3001/api/attendance/clock-${type}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ lat, lng })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setActionMessage({ type: 'success', text: `打卡成功！已完成${type === 'in' ? '簽到' : '簽退'}` });
        fetchData();
      } catch (err: any) { setActionMessage({ type: 'error', text: err.message }); } finally { setLoading(false); }
    };

    // 如果系統開啟 GPS 驗證，則先嘗試獲取瀏覽器定位
    if (workingHoursForm.enableGps !== false) {
      if (!navigator.geolocation) {
        hitApi(); // 不支援則直接呼叫 (由後端決定是否放行)
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => hitApi(pos.coords.latitude, pos.coords.longitude),
        () => { hitApi(); }, // 定位失敗的降級處理 (Fallback)
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      hitApi();
    }
  };

  /**
   * 導出 CSV 工具：將表格數據轉換為 CSV 檔案下載
   */
  const handleExportCSV = (data: any[], fileName: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(',');
    const csvContent = data.map(row => Object.values(row).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + headers + '\n' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
    link.download = `${fileName}_${new Date().toLocaleDateString()}.csv`; link.click();
  };

  /**
   * 提交請假單：選擇假別、起訖時間與理由，送入審核流程
   */
  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/api/leave', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(leaveForm)
      });
      if (!res.ok) throw new Error('申請失敗');
      setActionMessage({ type: 'success', text: '請假單已提交審核！' });
      setLeaveForm({ type:'ANNUAL', startDate:'', endDate:'', reason:'' }); setCurrentView('LEAVE_LOG');
    } catch (err: any) { setActionMessage({ type: 'error', text: err.message }); } finally { setLoading(false); }
  };

  /**
   * 假單核准處理：管理者針對待審核假單進行核准或駁回
   */
  const handleApprove = async (leaveId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch('http://localhost:3001/api/leave/approve', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ leaveId, status })
      });
      if (!res.ok) throw new Error('操作失敗');
      setActionMessage({ type: 'success', text: `假單已${status === 'APPROVED' ? '核准' : '駁回'}` }); fetchData();
    } catch (err: any) { setActionMessage({ type: 'error', text: err.message }); }
  };

  const handleOtSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/api/overtime', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(otForm)
      });
      if (!res.ok) throw new Error('申請失敗');
      setActionMessage({ type: 'success', text: '加班申請已提交審核！' });
      setOtForm({ date: '', hours: '', reason: '', convertTo: 'COMPENSATORY_LEAVE' }); setCurrentView('OT_LOG');
    } catch (err: any) { setActionMessage({ type: 'error', text: err.message }); } finally { setLoading(false); }
  };

  const handleApproveMakeUp = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch(`http://localhost:3001/api/attendance/makeup/${id}/approve`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('操作失敗');
      setActionMessage({ type: 'success', text: `補卡單已${status === 'APPROVED' ? '核准並修正時數' : '駁回'}` });
      fetchData();
    } catch (err: any) { setActionMessage({ type: 'error', text: err.message }); }
  };

  const handleApproveOt = async (otId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch('http://localhost:3001/api/overtime/approve', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ otId, status })
      });
      if (!res.ok) throw new Error('操作失敗');
      setActionMessage({ type: 'success', text: `加班單已${status === 'APPROVED' ? '核准' : '駁回'}` }); fetchData();
    } catch (err: any) { setActionMessage({ type: 'error', text: err.message }); }
  };

  const handleProxySubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/api/proxies', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(proxyForm)
      });
      if (!res.ok) throw new Error('設定失敗');
      setActionMessage({ type: 'success', text: '代理人已成功指派！' });
      setProxyForm({ proxyUserId: '', startDate: '', endDate: '' }); fetchData();
    } catch (err: any) { setActionMessage({ type: 'error', text: err.message }); } finally { setLoading(false); }
  };

  const handleJobSiteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/api/users/jobsites', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...jobSiteForm, latitude: Number(jobSiteForm.latitude), longitude: Number(jobSiteForm.longitude), radius: Number(jobSiteForm.radius) })
      });
      if (!res.ok) throw new Error('儲存失敗');
      setJobSiteForm({ name: '', latitude: '', longitude: '', radius: '500' });
      setActionMessage({ type: 'success', text: '工作地點已更新' }); fetchData();
    } catch (e: any) { setActionMessage({ type: 'error', text: e.message }); }
  };

  const handleIpRangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/api/users/ipranges', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(ipRangeForm)
      });
      if (!res.ok) throw new Error('儲存失敗');
      setIpRangeForm({ ipPattern: '', description: '' });
      setActionMessage({ type: 'success', text: 'IP 範圍已更新' }); fetchData();
    } catch (e: any) { setActionMessage({ type: 'error', text: e.message }); }
  };

  const handleDeptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    const url = editingDept ? `http://localhost:3001/api/departments/${editingDept.id}` : 'http://localhost:3001/api/departments';
    try {
      const res = await fetch(url, { method: editingDept ? 'PATCH' : 'POST', headers: h, body: JSON.stringify(deptForm) });
      if (!res.ok) throw new Error('儲存失敗');
      setDeptForm({ name: '' }); setEditingDept(null);
      setActionMessage({ type: 'success', text: '部門資訊已更新' }); fetchData();
    } catch (e: any) { setActionMessage({ type: 'error', text: e.message }); }
  };

  const handleWorkingHoursSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { start, end, gracePeriodMinutes, maxMakeupPunches, enableGps, enableIp } = workingHoursForm;
      const res = await fetch('http://localhost:3001/api/system/WORKING_HOURS', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ value: JSON.stringify({ start, end, enableGps, enableIp, gracePeriodMinutes: parseInt(String(gracePeriodMinutes)) }) })
      });
      if (!res.ok) throw new Error('儲存工時設定失敗');

      const res2 = await fetch('http://localhost:3001/api/system/MAX_MAKEUP_PUNCHES', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ value: JSON.stringify({ count: parseInt(String(maxMakeupPunches||'3')) }) })
      });
      if (!res2.ok) throw new Error('儲存補卡次數失敗');

      setActionMessage({ type: 'success', text: '考勤規則與補卡上限已更新' }); fetchData();
    } catch (e: any) { setActionMessage({ type: 'error', text: e.message }); }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    const url = editingUser ? `http://localhost:3001/api/users/${editingUser.id}` : 'http://localhost:3001/api/users';
    try {
      const res = await fetch(url, { method: editingUser ? 'PATCH' : 'POST', headers: h, body: JSON.stringify(userForm) });
      if (!res.ok) throw new Error('儲存失敗');
      setShowUserModal(false); setActionMessage({ type: 'success', text: '帳號資訊已成功儲存' }); fetchData();
    } catch (e: any) { setActionMessage({ type: 'error', text: e.message }); }
  };

  
  const handleMakeUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    try {
      setLoading(true);
      const payload = {
        date: makeUpForm.date,
        clockInTime: makeUpForm.inChecked && makeUpForm.clockInTime ? `${makeUpForm.date}T${makeUpForm.clockInTime}` : undefined,
        clockOutTime: makeUpForm.outChecked && makeUpForm.clockOutTime ? `${makeUpForm.date}T${makeUpForm.clockOutTime}` : undefined,
        reason: makeUpForm.reason
      };
      const res = await fetch('http://localhost:3001/api/attendance/makeup', {
        method: 'POST', headers: h, body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '申請失敗');
      setActionMessage({ type: 'success', text: '補卡申請已送出！' });
      setShowMakeUpModal(false);
      setMakeUpForm({ date: '', clockInTime: '', clockOutTime: '', reason: '', inChecked: false, outChecked: false });
      fetchData();
    } catch (err: any) { setActionMessage({ type: 'error', text: err.message }); } finally { setLoading(false); }
  };

  const toggleUserStatus = async (u: User) => {
    const newStatus = u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      const res = await fetch(`http://localhost:3001/api/users/${u.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('更新失敗');
      setActionMessage({ type: 'success', text: `帳號已${newStatus === 'ACTIVE' ? '啟用' : '停用'}` }); fetchData();
    } catch (e: any) { setActionMessage({ type: 'error', text: e.message }); }
  };

  /**
   * 管理員手動補卡維護：直接為指定員工建立一筆出勤紀錄
   */
  const handleManualAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/api/attendance/adjust', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ userId: adjustingUserId, ...adjustForm })
      });
      if (!res.ok) throw new Error('補卡失敗');
      setShowAdjustModal(false); setActionMessage({ type: 'success', text: '補卡紀錄已成功儲存' }); fetchData();
    } catch (e: any) { setActionMessage({ type: 'error', text: e.message }); }
  };

  const groupedAttHistory = useMemo(() => {
    const map = new Map();
    attHistory.forEach((h: any) => {
       const dateStr = new Date(h.clockIn).toLocaleDateString();
       if (!map.has(dateStr)) {
         map.set(dateStr, { date: dateStr, in: h.clockIn, out: h.clockOut, status: h.status, isManual: h.isManual, all: [h] });
       } else {
         const existing = map.get(dateStr);
         existing.all.push(h);
         if (new Date(h.clockIn) < new Date(existing.in)) existing.in = h.clockIn;
         if (h.clockOut) {
           if (!existing.out || new Date(h.clockOut) > new Date(existing.out)) existing.out = h.clockOut;
         }
       }
    });
    return Array.from(map.values()).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [attHistory]);

  // 若未登入，顯示登入介面
  if (!token) return (
    <div className="modal-overlay" style={{ background: 'var(--bg-color)' }}>
       <div className="card animate-fade-up" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
          <h1 className="section-head" style={{ marginBottom: '1rem' }}>AMS PRO 簽到</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>請輸入您的企業帳號進行登入</p>
          <form onSubmit={handleLogin}>
             <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}><label className="nav-label" style={{ padding: 0 }}>登入郵箱 (EMAIL)</label><input className="input-field" type="email" value={loginForm.email} onChange={e=>setLoginForm({...loginForm, email:e.target.value})} required /></div>
             <div style={{ textAlign: 'left', marginBottom: '2rem' }}><label className="nav-label" style={{ padding: 0 }}>安全密碼 (PASSWORD)</label><input className="input-field" type="password" value={loginForm.password} onChange={e=>setLoginForm({...loginForm, password:e.target.value})} required /></div>
             <button className="btn btn-primary" type="submit" style={{ width: '100%' }} disabled={loading}>{loading ? '驗證中...' : '立即登入'}</button>
          </form>
          {actionMessage && <div style={{ color: 'var(--danger)', marginTop: '1.5rem', fontSize: '0.875rem' }}><AlertCircle size={14} style={{ marginRight: '4px' }} />{actionMessage.text}</div>}
       </div>
    </div>
  );

  return (
    <div className="app-layout">
      {/* 側邊導覽列 */}
      <aside className="sidebar" style={{ width: isSidebarCollapsed ? '80px' : '260px', transition: 'width 0.3s ease' }}>
        <div className="logo-area" style={{ justifyContent: isSidebarCollapsed ? 'center' : 'flex-start' }}><Briefcase size={22} style={{ color: 'var(--primary)' }} /> {!isSidebarCollapsed && 'AMS PRO'}</div>
        <div className="nav-group">
          {!isSidebarCollapsed && <div className="nav-label">個人與出勤</div>}
          <div className={`nav-item ${currentView === 'CLOCK' ? 'active' : ''}`} onClick={() => setCurrentView('CLOCK')}><Clock size={19}/> {!isSidebarCollapsed && '打卡簽到'}</div>
          <div className={`nav-item ${currentView === 'ATT_LOG' ? 'active' : ''}`} onClick={() => setCurrentView('ATT_LOG')}><List size={19}/> {!isSidebarCollapsed && '出勤紀錄'}</div>
          <div className={`nav-item ${currentView === 'MAKEUP_LOG' ? 'active' : ''}`} onClick={() => setCurrentView('MAKEUP_LOG')}><List size={19}/> {!isSidebarCollapsed && '補卡紀錄'}</div>
          <div className={`nav-item ${currentView === 'LEAVE_APPLY' ? 'active' : ''}`} onClick={() => setCurrentView('LEAVE_APPLY')}><Calendar size={19}/> {!isSidebarCollapsed && '申請請假'}</div>
          <div className={`nav-item ${currentView === 'LEAVE_LOG' ? 'active' : ''}`} onClick={() => setCurrentView('LEAVE_LOG')}><List size={19}/> {!isSidebarCollapsed && '假單紀錄'}</div>
          <div className={`nav-item ${currentView === 'OT_APPLY' ? 'active' : ''}`} onClick={() => setCurrentView('OT_APPLY')}><PlusCircle size={19}/> {!isSidebarCollapsed && '申請加班'}</div>
          <div className={`nav-item ${currentView === 'OT_LOG' ? 'active' : ''}`} onClick={() => setCurrentView('OT_LOG')}><List size={19}/> {!isSidebarCollapsed && '加班紀錄'}</div>
          <div className={`nav-item ${currentView === 'PROXY_MGMT' ? 'active' : ''}`} onClick={() => setCurrentView('PROXY_MGMT')}><Users size={19}/> {!isSidebarCollapsed && '代理人設定'}</div>
        </div>
        {user?.role === 'ADMIN' && (
          <div className="nav-group">
            {!isSidebarCollapsed && <div className="nav-label">主管與管理</div>}
            <div className={`nav-item ${currentView === 'APPROVE_CENTER' ? 'active' : ''}`} onClick={() => setCurrentView('APPROVE_CENTER')}><CheckCircle size={19}/> {!isSidebarCollapsed && '審核中心'}</div>
            <div className={`nav-item ${currentView === 'APPROVE_LOGS' ? 'active' : ''}`} onClick={() => setCurrentView('APPROVE_LOGS')}><List size={19}/> {!isSidebarCollapsed && '審核紀錄'}</div>
            <div className={`nav-item ${currentView === 'USER_MGMT' ? 'active' : ''}`} onClick={() => setCurrentView('USER_MGMT')}><Users size={19}/> {!isSidebarCollapsed && '員工管理'}</div>
            <div className={`nav-item ${currentView === 'ADMIN_SETTINGS' ? 'active' : ''}`} onClick={() => setCurrentView('ADMIN_SETTINGS')}><Settings size={19}/> {!isSidebarCollapsed && '系統設定'}</div>
          </div>
        )}
        <div style={{ marginTop: 'auto', padding: '1rem', display: 'flex', justifyContent: 'center' }}><button className="btn" style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem' }} onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>{isSidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}</button></div>
      </aside>

      <div className="main-wrapper">
        <header className="top-header">
           <div className="user-badge"><div style={{ background: 'var(--glass-bg)', width: '36.5px', height: '36.5px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--glass-border)' }}>👤</div><div><strong style={{ display: 'block', fontSize: '0.9rem' }}>{user?.name}</strong> <span style={{ opacity: 0.5, fontSize: '0.75rem' }}>{user?.role} 權限</span></div></div>
           <button onClick={() => { localStorage.clear(); location.reload(); }} className="btn btn-danger" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}><LogOut size={14} /> 登出</button>
        </header>

        <main className="content-body" style={{ maxWidth: isSidebarCollapsed ? '1600px' : '1400px', transition: 'max-width 0.3s ease' }}>
           {actionMessage && <div className={`badge ${actionMessage.type === 'success' ? 'badge-approved' : 'badge-pending'}`} style={{ marginBottom: '2rem', padding: '1rem 1.5rem', width: '100%', borderRadius: '12px' }}>{actionMessage.text}</div>}
           {currentView === 'CLOCK' && (
             <div className="animate-fade-up" style={{ textAlign: 'center' }}>
                <h1 className="section-head" style={{ textAlign: 'left' }}>個人儀表板 / Dashboard</h1>
                <div className="card" style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                   <div style={{ background: 'rgba(255,255,255,0.03)', padding: '2.5rem', borderRadius: '40px', border: '1px solid var(--glass-border)', display: 'inline-block', marginBottom: '1.5rem' }}>
                      <div style={{ fontSize: '4.5rem', fontWeight: 800, color: 'white', letterSpacing: '0.05em' }}>{currentTime.toLocaleTimeString('zh-TW', { hour12: false })}</div>
                      <div style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{currentTime.toLocaleDateString('zh-TW', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                   </div>
                   <div className="grid-cols-2" style={{ width: '100%', maxWidth: '500px' }}>
                      <button className="btn btn-success" style={{ height: '3.5rem' }} onClick={() => handleClockAction('in')} disabled={loading}>上班簽到</button>
                      <button className="btn btn-danger" style={{ height: '3.5rem' }} onClick={() => handleClockAction('out')} disabled={loading}>下班簽退</button>
                   </div>
                </div>
                <div className="grid-cols-2" style={{ maxWidth: '800px', margin: '2rem auto' }}>
                   <div className="card" style={{ textAlign: 'left' }}><h3>特休假餘額</h3><div style={{ fontSize: '2rem', fontWeight: 700 }}>{leaveBalances?.annualLeave?.remainingHours || 0} hr</div><div style={{ background: 'rgba(255,255,255,0.05)', height: '8px', borderRadius: '4px', marginTop: '1rem', overflow: 'hidden' }}><div style={{ background: 'var(--success)', width: `${(leaveBalances?.annualLeave?.usedHours / leaveBalances?.annualLeave?.totalHours) * 100 || 0}%`, height: '100%' }}></div></div><div style={{ marginTop: '0.5rem', fontSize: '0.75rem', opacity: 0.5 }}>已用 {leaveBalances?.annualLeave?.usedHours || 0} / 總額 {leaveBalances?.annualLeave?.totalHours || 0}</div></div>
                   <div className="card" style={{ textAlign: 'left' }}><h3>加班補休餘額</h3><div style={{ fontSize: '2rem', fontWeight: 700 }}>{leaveBalances?.compensatoryLeave?.remainingHours || 0} hr</div><div style={{ background: 'rgba(255,255,255,0.05)', height: '8px', borderRadius: '4px', marginTop: '1rem', overflow: 'hidden' }}><div style={{ background: 'var(--primary)', width: `${(leaveBalances?.compensatoryLeave?.usedHours / leaveBalances?.compensatoryLeave?.earnedHours) * 100 || 0}%`, height: '100%' }}></div></div><div style={{ marginTop: '0.5rem', fontSize: '0.75rem', opacity: 0.5 }}>已用 {leaveBalances?.compensatoryLeave?.usedHours || 0} / 總額 {leaveBalances?.compensatoryLeave?.earnedHours || 0}</div></div>
                </div>
                <div className="card" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'left' }}><h3 style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>今日出勤統計</h3><div className="grid-cols-2"><div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '16px' }}><span>上班時間</span><div style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0.5rem 0' }}>{todayRecord?.clockIn ? new Date(todayRecord.clockIn).toLocaleTimeString() : '--:--:--'}</div></div><div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '16px' }}><span>下班時間</span><div style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0.5rem 0' }}>{todayRecord?.clockOut ? new Date(todayRecord.clockOut).toLocaleTimeString() : '--:--:--'}</div></div></div></div>
             </div>
           )}
           {currentView === 'ATT_LOG' && (
             <div className="animate-fade-up">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 className="section-head" style={{ margin: 0 }}>出勤明細紀錄</h1>
                    <div>
                       <button className="btn btn-secondary" style={{ marginRight: '1rem' }} onClick={() => setShowMakeUpModal(true)}>申請補卡</button>
                       <button className="btn btn-primary" onClick={() => handleExportCSV(attHistory, '我的出勤報表')}><Download size={16}/> 導出 CSV</button>
                    </div>
                </div>
                <div className="card" style={{ padding: '0.5rem' }}>
                    <table className="data-table">
                       <thead><tr><th>日期</th><th>上班</th><th>下班</th><th>打卡次數</th><th>狀態</th></tr></thead>
                       <tbody>{groupedAttHistory.map(h => (
                           <tr key={h.date}>
                             <td><strong>{h.date}</strong></td>
                             <td><div style={{ color: 'var(--success)', fontWeight: 700 }}>{new Date(h.in).toLocaleTimeString('zh-TW', {hour12:false})}</div></td>
                             <td><div style={{ opacity: h.out ? 1 : 0.5 }}>{h.out ? new Date(h.out).toLocaleTimeString('zh-TW', {hour12:false}) : '---'}</div></td>
                             <td>{h.all.length} 次 {h.isManual && '(含補登)'}</td>
                             <td><span className={`badge ${h.status === 'LATE' || h.status === 'EARLY_LEAVE' || h.status === 'ABNORMAL' ? 'badge-pending' : 'badge-approved'}`}>{h.status ? (STATUS_MAP[h.status] || h.status) : (h.out ? '已結案' : '處理中')}</span></td>
                           </tr>
                       ))}</tbody>
                    </table>
                </div>
             </div>
           )}
           {currentView === 'MAKEUP_LOG' && (
             <div className="animate-fade-up">
                <h1 className="section-head">補卡紀錄</h1>
                <div className="card" style={{ padding: '0.5rem' }}>
                    <table className="data-table">
                       <thead><tr><th>日期</th><th>申請上班時間</th><th>申請下班時間</th><th>理由</th><th>狀態</th></tr></thead>
                       <tbody>{makeUpHistory.map((m: any) => (
                           <tr key={m.id}>
                             <td><strong>{new Date(m.date).toLocaleDateString()}</strong></td>
                             <td><div style={{ color: 'var(--success)' }}>{m.clockInTime ? new Date(m.clockInTime).toLocaleTimeString('zh-TW', {hour12:false}) : '---'}</div></td>
                             <td><div style={{ opacity: m.clockOutTime ? 1 : 0.5 }}>{m.clockOutTime ? new Date(m.clockOutTime).toLocaleTimeString('zh-TW', {hour12:false}) : '---'}</div></td>
                             <td>{m.reason}</td>
                             <td><span className={`badge ${m.status === 'APPROVED' ? 'badge-approved' : (m.status === 'REJECTED' ? 'badge-rejected' : 'badge-pending')}`}>{STATUS_MAP[m.status] || m.status}</span></td>
                           </tr>
                       ))}</tbody>
                    </table>
                </div>
             </div>
           )}
           {currentView === 'USER_MGMT' && (
             <div className="animate-fade-up">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}><h1 className="section-head" style={{ margin: 0 }}>員工管理</h1><button className="btn btn-primary" onClick={() => { setEditingUser(null); setUserForm({name:'', email:'', password:'', role:'USER', seniority:'0', employeeNo: '', status: 'ACTIVE', departmentId: ''}); setShowUserModal(true); }}>新增員工</button></div>
                <div className="card" style={{ padding: 0 }}><table className="data-table"><thead><tr><th>員工編號</th><th>姓名</th><th>部門</th><th>Email</th><th>角色</th><th>狀態</th><th>操作</th></tr></thead><tbody>{userList.map(u => (<tr key={u.id}><td>{u.employeeNo || '---'}</td><td><strong>{u.name}</strong></td><td>{u.department?.name || '---'}</td><td>{u.email}</td><td>{u.role === 'ADMIN' ? '管理者' : '員工'}</td><td><span className={`badge ${u.status === 'ACTIVE' ? 'badge-approved' : 'badge-pending'}`} style={{ background: u.status === 'ACTIVE' ? '' : 'rgba(255,100,100,0.1)', color: u.status === 'ACTIVE' ? '' : '#ff6b6b' }}>{u.status === 'ACTIVE' ? '啟用' : '停用'}</span></td><td><button className="btn btn-secondary" onClick={() => { setEditingUser(u); setUserForm({name:u.name, email:u.email, role:u.role, seniority:String(u.seniority||0), password:'', employeeNo: u.employeeNo || '', status: u.status || 'ACTIVE', departmentId: u.departmentId || ''}); setShowUserModal(true); }}>編輯</button><button className="btn btn-secondary" style={{ marginLeft: '1rem' }} onClick={() => { setAdjustingUserId(u.id); setAdjustForm({clockIn:'', clockOut:'', jobSiteId:''}); setShowAdjustModal(true); }}>維護</button><button className="btn btn-danger" style={{ marginLeft: '1rem' }} onClick={() => toggleUserStatus(u)}>{u.status === 'ACTIVE' ? '停用' : '啟用'}</button></td></tr>))}</tbody></table></div>
             </div>
           )}
           {currentView === 'LEAVE_APPLY' && (
             <div className="animate-fade-up">
                <h1 className="section-head">申請請假</h1>
                <div className="card" style={{ maxWidth: '800px' }}><form onSubmit={handleLeaveSubmit}><div className="grid-cols-2"><div><label className="nav-label">假別</label><select className="input-field" value={leaveForm.type} onChange={e=>setLeaveForm({...leaveForm, type:e.target.value})}><option value="ANNUAL">年假</option><option value="SICK">病假</option><option value="PERSONAL">事假</option></select></div><div><label className="nav-label">事由備註</label><input className="input-field" value={leaveForm.reason} onChange={e=>setLeaveForm({...leaveForm, reason:e.target.value})} required /></div></div><div className="grid-cols-2"><div><label className="nav-label">開始時間</label><input className="input-field" type="datetime-local" value={leaveForm.startDate} onChange={e=>setLeaveForm({...leaveForm, startDate:e.target.value})} required /></div><div><label className="nav-label">結束時間</label><input className="input-field" type="datetime-local" value={leaveForm.endDate} onChange={e=>setLeaveForm({...leaveForm, endDate:e.target.value})} required /></div></div><button className="btn btn-primary" type="submit">送出申請</button></form></div>
             </div>
           )}
           {currentView === 'LEAVE_LOG' && (
             <div className="animate-fade-up">
                <h1 className="section-head">歷史請假單</h1>
                 <div className="card" style={{ padding: 0 }}><table className="data-table"><thead><tr><th>假別</th><th>時段</th><th>狀態</th></tr></thead><tbody>{leaveHistory.map(l => (<tr key={l.id}><td><strong>{l.type === 'ANNUAL' ? '年假' : (l.type === 'SICK' ? '病假' : '事假')}</strong></td><td>{new Date(l.startDate).toLocaleString()} ~ {new Date(l.endDate).toLocaleString()}</td><td><span className={`badge ${l.status === 'APPROVED' ? 'badge-approved' : (l.status === 'REJECTED' ? 'badge-rejected' : 'badge-pending')}`}>{STATUS_MAP[l.status] || l.status || '審核中'}</span></td></tr>))}</tbody></table></div>
             </div>
           )}
           {currentView === 'APPROVE_CENTER' && (
              <div className="animate-fade-up">
                 <h1 className="section-head">審核中心</h1>
                 <h3 className="nav-label">待審核假單 ({pendingLeaves.length})</h3>
                 {pendingLeaves.map(l => (<div key={l.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}><div><strong>{l.user.name}</strong> - {l.reason}</div><div><button className="btn btn-success" onClick={() => handleApprove(l.id, 'APPROVED')}>核准</button><button className="btn btn-danger" style={{ marginLeft: '0.5rem' }} onClick={() => handleApprove(l.id, 'REJECTED')}>駁回</button></div></div>))}
                 <h3 className="nav-label" style={{ marginTop: '2rem' }}>待審核加班 ({pendingOTs.length})</h3>
                 {pendingOTs.map(o => (<div key={o.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}><div><strong>{o.user.name}</strong> - 加班 {o.hours} hr</div><div><button className="btn btn-success" onClick={() => handleApproveOt(o.id, 'APPROVED')}>核准</button><button className="btn btn-danger" style={{ marginLeft: '0.5rem' }} onClick={() => handleApproveOt(o.id, 'REJECTED')}>駁回</button></div></div>))}
                 <h3 className="nav-label" style={{ marginTop: '2rem' }}>待審核補卡 ({pendingMakeUps.length})</h3>
                 {pendingMakeUps.map(m => (<div key={m.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}><div><strong>{m.user?.name}</strong> - 申請補卡 ({new Date(m.date).toLocaleDateString()})<br/><span style={{opacity:0.6, fontSize:'0.85rem'}}>理由：{m.reason}</span></div><div><button className="btn btn-success" onClick={() => handleApproveMakeUp(m.id, 'APPROVED')}>核准</button><button className="btn btn-danger" style={{ marginLeft: '0.5rem' }} onClick={() => handleApproveMakeUp(m.id, 'REJECTED')}>駁回</button></div></div>))}
              </div>
           )}
           {currentView === 'OT_APPLY' && (
              <div className="animate-fade-up">
                 <h1 className="section-head">申請加班</h1>
                 <div className="card"><form onSubmit={handleOtSubmit}><div className="grid-cols-2"><div><label className="nav-label">日期</label><input className="input-field" type="date" value={otForm.date} onChange={e=>setOtForm({...otForm, date:e.target.value})} required /></div><div><label className="nav-label">時數</label><input className="input-field" type="number" step="0.5" value={otForm.hours} onChange={e=>setOtForm({...otForm, hours:e.target.value})} required /></div></div><button className="btn btn-primary" type="submit">送出加班單</button></form></div>
              </div>
           )}
           {currentView === 'OT_LOG' && (
              <div className="animate-fade-up">
                 <h1 className="section-head">加班紀錄</h1>
                  <div className="card"><table className="data-table"><thead><tr><th>日期</th><th>時數</th><th>狀態</th></tr></thead><tbody>{otHistory.map(o => (<tr key={o.id}><td>{new Date(o.date).toLocaleDateString()}</td><td>{o.hours} hr</td><td><span className={`badge ${o.status === 'APPROVED' ? 'badge-approved' : (o.status === 'REJECTED' ? 'badge-rejected' : 'badge-pending')}`}>{STATUS_MAP[o.status] || o.status}</span></td></tr>))}</tbody></table></div>
              </div>
           )}
           {currentView === 'APPROVE_LOGS' && (
               <div className="animate-fade-up">
                  <h1 className="section-head">審核紀錄 (History)</h1>
                  <div className="card" style={{ padding: 0 }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>申請者</th>
                          <th>類型</th>
                          <th>內容</th>
                          <th>審核人</th>
                          <th>結果</th>
                          <th>時間</th>
                          <th>備註</th>
                        </tr>
                      </thead>
                      <tbody>
                        {approvalLogs.map(log => {
                          const requester = log.leaveRequest?.user?.name || log.otRequest?.user?.name || log.makeUpRequest?.user?.name || '未知';
                          const type = log.leaveRequestId ? '請假' : (log.makeUpRequestId ? '補卡' : '加班');
                          const detail = log.leaveRequestId ? `${log.leaveRequest?.type} (${new Date(log.leaveRequest?.startDate).toLocaleDateString()})` : (log.makeUpRequestId ? `日期: ${new Date(log.makeUpRequest?.date).toLocaleDateString()}` : `時數: ${log.otRequest?.hours} hr`);
                          return (
                            <tr key={log.id}>
                              <td><strong>{requester}</strong></td>
                              <td>{type}</td>
                              <td>{detail}</td>
                              <td>{log.approver?.name}</td>
                              <td><span className={`badge ${log.status === 'APPROVED' ? 'badge-approved' : 'badge-rejected'}`}>{STATUS_MAP[log.status] || log.status}</span></td>
                              <td>{new Date(log.createdAt).toLocaleString()}</td>
                              <td>{log.comment || '---'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
               </div>
            )}
           {currentView === 'PROXY_MGMT' && (
              <div className="animate-fade-up">
                 <h1 className="section-head">代理人設定</h1>
                 <div className="card"><form onSubmit={handleProxySubmit}><label className="nav-label">選擇代理人</label><select className="input-field" value={proxyForm.proxyUserId} onChange={e=>setProxyForm({...proxyForm, proxyUserId:e.target.value})} required><option value="">-- 請選擇 --</option>{userList.map(u=>(<option key={u.id} value={u.id}>{u.name}</option>))}</select><button className="btn btn-primary" style={{ marginTop: '1rem' }}>儲存</button></form></div>
              </div>
           )}
           {currentView === 'ADMIN_SETTINGS' && (
              <div className="animate-fade-up">
                 <h1 className="section-head">管理設定</h1>
                 <div className="grid-cols-2">
                   <div className="card"><h3>部門管理</h3>
                     <form onSubmit={handleDeptSubmit} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}><input className="input-field" placeholder="部門名稱" value={deptForm.name} onChange={e=>setDeptForm({name:e.target.value})} required /><button className="btn btn-primary">{editingDept ? '修改' : '新增'}</button>{editingDept && <button type="button" className="btn btn-secondary" onClick={()=>{setEditingDept(null); setDeptForm({name:''})}}>取消</button>}</form>
                     <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                       {departments.map(d => (<div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', borderBottom: '1px solid var(--glass-border)' }}><span>{d.name}</span><button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }} onClick={()=>{setEditingDept(d); setDeptForm({name:d.name})}}>編輯</button></div>))}
                     </div>
                   </div>
                   <div className="card"><h3>考勤時間設定</h3>
                     <form onSubmit={handleWorkingHoursSubmit}>
                       <div style={{ marginBottom: '1rem' }}><label className="nav-label">上班時間</label><input type="time" className="input-field" value={workingHoursForm.start} onChange={e=>setWorkingHoursForm({...workingHoursForm, start:e.target.value})} required /></div>
                       <div style={{ marginBottom: '1rem' }}><label className="nav-label">下班時間</label><input type="time" className="input-field" value={workingHoursForm.end} onChange={e=>setWorkingHoursForm({...workingHoursForm, end:e.target.value})} required /></div>
                       <div style={{ marginBottom: '1rem' }}><label className="nav-label">容錯時間 (分鐘)</label><input type="number" className="input-field" value={workingHoursForm.gracePeriodMinutes || 0} onChange={e=>setWorkingHoursForm({...workingHoursForm, gracePeriodMinutes:e.target.value})} required /></div>
                       <div style={{ marginBottom: '1rem' }}><label className="nav-label">每月補卡上限 (次)</label><input type="number" className="input-field" value={workingHoursForm.maxMakeupPunches || 3} onChange={e=>setWorkingHoursForm({...workingHoursForm, maxMakeupPunches:e.target.value})} required /></div>
                       <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                             <input type="checkbox" id="gpsToggle" checked={workingHoursForm.enableGps !== false} onChange={e => setWorkingHoursForm({...workingHoursForm, enableGps: e.target.checked})} style={{ width: '1.2rem', height: '1.2rem' }} />
                             <label htmlFor="gpsToggle" style={{ margin: 0, fontWeight: 'bold' }}>啟用打卡地點審核</label>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                             <input type="checkbox" id="ipToggle" checked={workingHoursForm.enableIp !== false} onChange={e => setWorkingHoursForm({...workingHoursForm, enableIp: e.target.checked})} style={{ width: '1.2rem', height: '1.2rem' }} />
                             <label htmlFor="ipToggle" style={{ margin: 0, fontWeight: 'bold' }}>啟用 IP 限制範圍審核</label>
                          </div>
                       </div>
                       <button className="btn btn-primary" style={{ width: '100%' }}>儲存設定</button>
                     </form>
                   </div>
                 </div>
                 <div className="grid-cols-2" style={{ marginTop: '2rem' }}><div className="card"><h3>打卡地點</h3><form onSubmit={handleJobSiteSubmit}><input className="input-field" placeholder="名稱" value={jobSiteForm.name} onChange={e=>setJobSiteForm({...jobSiteForm, name:e.target.value})} required /><button className="btn btn-primary">新增</button></form></div><div className="card"><h3>IP 限制範圍</h3><form onSubmit={handleIpRangeSubmit}><input className="input-field" placeholder="模式" value={ipRangeForm.ipPattern} onChange={e=>setIpRangeForm({...ipRangeForm, ipPattern:e.target.value})} required /><button className="btn btn-primary">新增</button></form></div></div>
              </div>
           )}
        </main>
      </div>

      {showUserModal && (
        <div className="modal-overlay"><div className="modal-card"><h2>{editingUser ? '編輯員工' : '新增帳戶'}</h2><form onSubmit={handleUserSubmit}>
          <div className="grid-cols-2">
            <div><label className="nav-label">員工編號</label><input className="input-field" value={userForm.employeeNo} onChange={e=>setUserForm({...userForm, employeeNo:e.target.value})} placeholder="例: 0001"/></div>
            <div><label className="nav-label">姓名</label><input className="input-field" value={userForm.name} onChange={e=>setUserForm({...userForm, name:e.target.value})} required/></div>
          </div>
          <div className="grid-cols-2">
            <div><label className="nav-label">EMAIL</label><input className="input-field" type="email" value={userForm.email} onChange={e=>setUserForm({...userForm, email:e.target.value})} required/></div>
            <div><label className="nav-label">角色</label><select className="input-field" value={userForm.role} onChange={e=>setUserForm({...userForm, role:e.target.value})}><option value="USER">員工</option><option value="ADMIN">管理者</option></select></div>
          </div>
          <div className="grid-cols-2">
             <div><label className="nav-label">密碼 {editingUser ? '(留空則不修改)' : ''}</label><input className="input-field" type="password" value={userForm.password} onChange={e=>setUserForm({...userForm, password:e.target.value})} placeholder="******" required={!editingUser}/></div>
             <div><label className="nav-label">狀態</label><select className="input-field" value={userForm.status} onChange={e=>setUserForm({...userForm, status:e.target.value})}><option value="ACTIVE">啟用</option><option value="INACTIVE">停用</option></select></div>
          </div>
          <div className="grid-cols-2">
             <div><label className="nav-label">所屬部門</label><select className="input-field" value={userForm.departmentId || ''} onChange={e=>setUserForm({...userForm, departmentId:e.target.value})}><option value="">無 (保留空白)</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
             <div><label className="nav-label">年資 (年)</label><input className="input-field" type="number" step="0.1" value={userForm.seniority} onChange={e=>setUserForm({...userForm, seniority:e.target.value})} min="0"/></div>
          </div>
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}><button type="submit" className="btn btn-primary" style={{ flex: 1 }}>儲存</button><button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowUserModal(false)}>取消</button></div>
        </form></div></div>
      )}

      
      {showMakeUpModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-scale-up" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>申請補卡 (Make-up Punch)</h2>
              <button className="btn btn-secondary" onClick={() => setShowMakeUpModal(false)} style={{ padding: '0.25rem 0.5rem' }}>✕</button>
            </div>
            <form onSubmit={handleMakeUpSubmit} className="modal-body">
              <div className="form-group">
                <label>選擇補卡日期</label>
                <input type="date" value={makeUpForm.date} onChange={e => setMakeUpForm({...makeUpForm, date: e.target.value})} required />
              </div>
              {makeUpForm.date && groupedAttHistory.find(h => h.date === new Date(makeUpForm.date).toLocaleDateString())?.all.length > 0 && (
                <div style={{ marginTop: '1rem', marginBottom: '1rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                  <div style={{ marginBottom: '0.75rem', opacity: 0.8, fontSize: '0.9rem' }}>快速帶入本機已打卡紀錄（點擊帶入）：</div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {groupedAttHistory.find(h => h.date === new Date(makeUpForm.date).toLocaleDateString())?.all.map((att: any, i: number) => (
                      <button type="button" key={i} className="btn btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.85rem' }} onClick={() => {
                        const timeStr = new Date(att.clockIn).toLocaleTimeString('en-GB', {hour12:false}).slice(0,5);
                        if (!makeUpForm.inChecked) setMakeUpForm({...makeUpForm, inChecked: true, clockInTime: timeStr});
                        else setMakeUpForm({...makeUpForm, outChecked: true, clockOutTime: timeStr});
                      }}>時間：{new Date(att.clockIn).toLocaleTimeString('zh-TW', {hour12:false})}</button>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                  <input type="checkbox" id="checkIn" checked={makeUpForm.inChecked} onChange={e => setMakeUpForm({...makeUpForm, inChecked: e.target.checked})} />
                  <label htmlFor="checkIn" style={{ margin: 0, minWidth: '80px', color: 'var(--text-light)' }}>補上班時間</label>
                  <input type="time" disabled={!makeUpForm.inChecked} value={makeUpForm.clockInTime} onChange={e => setMakeUpForm({...makeUpForm, clockInTime: e.target.value})} className="input-field" style={{ flex: 1, margin: 0 }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                  <input type="checkbox" id="checkOut" checked={makeUpForm.outChecked} onChange={e => setMakeUpForm({...makeUpForm, outChecked: e.target.checked})} />
                  <label htmlFor="checkOut" style={{ margin: 0, minWidth: '80px', color: 'var(--text-light)' }}>補下班時間</label>
                  <input type="time" disabled={!makeUpForm.outChecked} value={makeUpForm.clockOutTime} onChange={e => setMakeUpForm({...makeUpForm, clockOutTime: e.target.value})} className="input-field" style={{ flex: 1, margin: 0 }} />
                </div>
              </div>
              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label>補卡原因</label>
                <textarea className="input-field" rows={3} value={makeUpForm.reason} onChange={e => setMakeUpForm({...makeUpForm, reason: e.target.value})} required placeholder="例如：忘記打卡、外勤未帶手機等..."></textarea>
              </div>
              <div className="form-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowMakeUpModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>送出申請</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAdjustModal && (
        <div className="modal-overlay"><div className="modal-card"><h2>補卡維護</h2><form onSubmit={handleManualAdjust}><div><label className="nav-label">上班時間</label><input className="input-field" type="datetime-local" value={adjustForm.clockIn} onChange={e=>setAdjustForm({...adjustForm, clockIn:e.target.value})} required/></div><button type="submit" className="btn btn-primary">更新</button><button type="button" className="btn btn-secondary" onClick={() => setShowAdjustModal(false)}>返回</button></form></div></div>
      )}
    </div>
  );
}
