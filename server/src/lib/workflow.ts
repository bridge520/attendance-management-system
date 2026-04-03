import { prisma } from './prisma.js';
import { resolveEffectiveProxy } from '../controllers/proxy.controller.js';

/**
 * 核心權限解析邏輯：獲取所有具備當前審核權限的人員 ID
 * 此函數會遞迴解析代理人 (Proxy)，確保如果主管請假，其代理人能正確出現在核准名單中。
 */
export async function getEffectiveApproverIds(targetUserId: string | null, targetRole: string | null): Promise<string[]> {
  const approverIds: string[] = [];
  
  // 1. 處理指定單一審核人的情況 (如：指定部門經理 ID)
  if (targetUserId) {
    // 透過代理人邏輯解析出實際具備簽核權的人
    const effectiveId = await resolveEffectiveProxy(targetUserId);
    approverIds.push(effectiveId);
  }
  
  // 2. 處理指定職位/角色的情況 (如：所有 ADMIN 角色皆可核准)
  if (targetRole) {
    const usersWithRole = await prisma.user.findMany({
      where: { role: targetRole as any },
      select: { id: true }
    });
    
    // 對於該角色下的每一位使用者，也要考慮其是否已指派代理人
    for (const u of usersWithRole) {
      const effectiveId = await resolveEffectiveProxy(u.id);
      approverIds.push(effectiveId);
    }
  }
  
  // 3. 去除重複 ID 並回傳集
  return [...new Set(approverIds)];
}

/**
 * 輔助函數：檢查特定使用者在此階段是否具備審核職權
 */
export async function canUserApprove(userId: string, targetUserId: string | null, targetRole: string | null): Promise<boolean> {
  const allowedApproverIds = await getEffectiveApproverIds(targetUserId, targetRole);
  return allowedApproverIds.includes(userId);
}

/**
 * 策略搜尋：根據請求類型 (請假/加班) 尋找適用的多級工作流政策
 */
export async function findApplicablePolicy(type: 'LEAVE' | 'OVERTIME'): Promise<any> {
  // 目前預設取第一筆相符的有效政策，包含所有關聯的關卡 (Stages) 並按序排列
  return await prisma.workflowPolicy.findFirst({
    where: { requestType: type },
    include: { stages: { orderBy: { sequence: 'asc' } } }
  });
}
