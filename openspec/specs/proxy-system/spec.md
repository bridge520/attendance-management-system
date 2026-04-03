# proxy-system

## Purpose
TBD

## Requirements

### Requirement: Proxy Designation / 代理人指定
Users shall be able to designate a colleague as their "Proxy" for a specific period of time. / 使用者應能指定同事在特定時段內擔任其「代理人」。

#### Scenario: User sets up a proxy / 使用者設定代理人
- **WHEN** user selects a person and a date range for their absence / 當使用者選擇人員及缺席日期範圍
- **THEN** system saves the proxy relationship for the given duration. / 系統儲存該時段內的代理關係。

### Requirement: Permission Inheritance / 權限繼承
Designated proxies shall inherit the same signing and approval permissions as the user they are representing. / 指定代理人應繼承被代理使用者的相同簽核與核准權限。

#### Scenario: Proxy approves a request on behalf of the original user / 代理人代原使用者核准請求
- **WHEN** a request arrives that requires the original user's approval / 當一項需要原使用者核准的請求到達時
- **THEN** system allows the proxy to approve or reject it, adding a note that it was done by the proxy. / 系統允許代理人核准或駁回，並加註該動作是由代理人完成。

### Requirement: Proxy Designation / 代理人指定
Users shall be able to designate a colleague as their "Proxy" for a specific period of time. / 使用者應能指定同事在特定時段內擔任其「代理人」。

#### Scenario: User sets up a proxy / 使用者設定代理人
- **WHEN** user selects a person and a date range for their absence / 當使用者選擇人員及缺席日期範圍
- **THEN** system saves the proxy relationship for the given duration. / 系統儲存該時段內的代理關係。

### Requirement: Permission Inheritance / 權限繼承
Designated proxies shall inherit the same signing and approval permissions as the user they are representing. / 指定代理人應繼承被代理使用者的相同簽核與核准權限。

#### Scenario: Proxy approves a request on behalf of the original user / 代理人代原使用者核准請求
- **WHEN** a request arrives that requires the original user's approval / 當一項需要原使用者核准的請求到達時
- **THEN** system allows the proxy to approve or reject it, adding a note that it was done by the proxy. / 系統允許代理人核准或駁回，並加註該動作是由代理人完成。