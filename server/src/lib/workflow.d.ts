/**
 * 核心權限解析邏輯：獲取所有具備當前審核權限的人員 ID
 * 此函數會遞迴解析代理人 (Proxy)，確保如果主管請假，其代理人能正確出現在核准名單中。
 */
export declare function getEffectiveApproverIds(targetUserId: string | null, targetRole: string | null): Promise<string[]>;
/**
 * 輔助函數：檢查特定使用者在此階段是否具備審核職權
 */
export declare function canUserApprove(userId: string, targetUserId: string | null, targetRole: string | null): Promise<boolean>;
/**
 * 策略搜尋：根據請求類型 (請假/加班) 尋找適用的多級工作流政策
 */
export declare function findApplicablePolicy(type: 'LEAVE' | 'OVERTIME'): Promise<any>;
//# sourceMappingURL=workflow.d.ts.map