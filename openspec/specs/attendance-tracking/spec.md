# attendance-tracking

## Purpose
TBD

## Requirements

### Requirement: Clock-in/out / 上下班打卡
Employees shall be able to register their start and end of work for the day. / 員工應能登記當日的上下班時間。

#### Scenario: User registers daily clock-in / 使用者日常上班打卡
- **WHEN** user clicks "Clock-in" at their job-site within the allowed IP range / 當使用者在允許的 IP 範圍內且於工作地點點擊「上班打卡」
- **THEN** system logs a record with timestamp, GPS coordinates, and IP address. / 系統記錄一筆包含時間戳記、GPS 座標及 IP 地址的記錄。

### Requirement: GPS Verification / GPS 驗證
The system shall verify the user's location against the allowed coordinates for their job site. / 系統應根據工作地點的允許座標驗證使用者位置。

#### Scenario: User clock-in fails due to distance / 使用者因距離過遠打卡失敗
- **WHEN** user clicks "Clock-in" while outside the allowed geofence perimeter / 當使用者在允許的地理圍欄外點擊「上班打卡」
- **THEN** system denies the clock-in attempt with an informative error message. / 系統拒絕打卡嘗試，並提供具體的錯誤訊息。

### Requirement: IP Verification / IP 驗證
The system shall check the user's incoming IP address against a list of approved network ranges. / 系統應根據核准的網路範圍清單檢查使用者的連入 IP 地址。

#### Scenario: User clock-in fails due to unauthorized network / 使用者因未授權網路打卡失敗
- **WHEN** user clicks "Clock-in" while connected to a non-company network / 當使用者連接到非公司網路並點擊「上班打卡」
- **THEN** system blocks the attempt and logs it for auditing. / 系統封鎖該嘗試並記錄以供審計。

### Requirement: Clock-in/out / 上下班打卡
Employees shall be able to register their start and end of work for the day. / 員工應能登記當日的上下班時間。

#### Scenario: User registers daily clock-in / 使用者日常上班打卡
- **WHEN** user clicks "Clock-in" at their job-site within the allowed IP range / 當使用者在允許的 IP 範圍內且於工作地點點擊「上班打卡」
- **THEN** system logs a record with timestamp, GPS coordinates, and IP address. / 系統記錄一筆包含時間戳記、GPS 座標及 IP 地址的記錄。

### Requirement: GPS Verification / GPS 驗證
The system shall verify the user's location against the allowed coordinates for their job site. / 系統應根據工作地點的允許座標驗證使用者位置。

#### Scenario: User clock-in fails due to distance / 使用者因距離過遠打卡失敗
- **WHEN** user clicks "Clock-in" while outside the allowed geofence perimeter / 當使用者在允許的地理圍欄外點擊「上班打卡」
- **THEN** system denies the clock-in attempt with an informative error message. / 系統拒絕打卡嘗試，並提供具體的錯誤訊息。

### Requirement: IP Verification / IP 驗證
The system shall check the user's incoming IP address against a list of approved network ranges. / 系統應根據核准的網路範圍清單檢查使用者的連入 IP 地址。

#### Scenario: User clock-in fails due to unauthorized network / 使用者因未授權網路打卡失敗
- **WHEN** user clicks "Clock-in" while connected to a non-company network / 當使用者連接到非公司網路並點擊「上班打卡」
- **THEN** system blocks the attempt and logs it for auditing. / 系統封鎖該嘗試並記錄以供審計。