# `@fiddupay/node-sdk` v2.8.0 — Complete Method Index

Starting in **v2.8.0**, `@fiddupay/node-sdk` organizes its API surface into two tiers so most merchant integrations only need **6 core resources**, while operational diagnostics and dashboard/account lifecycle helpers live under `client.ops` and `client.account`.

> All legacy top-level aliases remain operational in v2.8.0 for backward compatibility and are scheduled for removal in **v3.0**.

---

## Tier 1: Core Merchant Integration Surface (6 Resources)

### 1. Payments (`client.payments`)
Unified checkout, invoice, address-only, and cross-chain quote operations.
- `client.payments.create(data, options?)` — `POST /api/v1/merchants/payments` (supports `mode: 'checkout' | 'invoice' | 'address_only'`)
- `client.payments.list(params?, options?)` — `GET /api/v1/merchants/payments` (supports `mode?: 'checkout' | 'invoice'`, `status`, `crypto_type`, `blockchain`, `from_date`, `to_date`, `page`, `page_size`)
- `client.payments.retrieve(paymentId, options?)` — `GET /api/v1/merchants/payments/:payment_id`
- `client.payments.finalizeSelection(paymentId, data, options?)` — `POST /api/v1/merchants/payments/:payment_id/select`
- `client.payments.verify(paymentId, data, options?)` — `POST /api/v1/merchants/payments/:payment_id/verify`
- `client.payments.triggerVerification(paymentId, options?)` — `POST /:payment_id/verify`
- `client.payments.cancel(paymentId, options?)` — `POST /api/v1/merchants/payments/:payment_id/cancel`
- `client.payments.getCrossChainQuote(params, options?)` — `GET /api/v1/payments/cross-chain-quote`
- *Legacy / Address-Only Helpers*:
  - `client.payments.createAddressOnly(data, options?)` *(deprecated — use `payments.create({ mode: 'address_only', ... })`)*
  - `client.payments.retrieveAddressOnly(paymentId, options?)` — `GET /api/v1/merchants/address-only/status`
  - `client.payments.listAddressOnlyCurrencies(options?)` — `GET /api/v1/merchants/address-only/currencies`
  - `client.payments.getAddressOnlyStats(options?)` — `GET /api/v1/merchants/address-only/stats`
  - `client.payments.getAddressOnlyHealth(options?)` — `GET /api/v1/merchants/address-only/health`
  - `client.payments.getFeeSetting(options?)` *(superseded — use `balances.getSettings()`)*
  - `client.payments.updateFeeSetting(data, options?)` *(superseded — use `balances.updateSettings()`)*

### 2. Customers (`client.customers`)
Customer sub-wallets, deposit addresses, internal payments, and PIN-free master-wallet sweeps.
- `client.customers.create(data, options?)` — `POST /api/v1/merchants/customers` (alias of `register()`)
- `client.customers.register(data, options?)` — `POST /api/v1/merchants/customers`
- `client.customers.list(params?, options?)` — `GET /api/v1/merchants/customers` (pass `include_summary: true` to include aggregate counts and total USD balance)
- `client.customers.update(externalId, data, options?)` — `PATCH /api/v1/merchants/customers/:external_id` (unified update for `status`, `reason`, `can_withdraw`, `withdrawal_limit`, `deactivate`)
- `client.customers.getDepositAddress(externalId, cryptoType, options?)` — `GET /api/v1/merchants/customers/:external_id/deposit-address/:crypto_type` (auto-provisions if missing)
- `client.customers.createWallets(externalId, data, options?)` — `POST /api/v1/merchants/customers/:external_id/wallets`
- `client.customers.getWallets(externalId, options?)` — `GET /api/v1/merchants/customers/:external_id/wallets`
- `client.customers.getBalances(externalId, options?)` — `GET /api/v1/merchants/customers/:external_id/balances`
- `client.customers.getTransactions(externalId, params?, options?)` — `GET /api/v1/merchants/customers/:external_id/transactions`
- `client.customers.payMerchant(externalId, data, options?)` — `POST /api/v1/merchants/customers/:external_id/pay-merchant`
- `client.customers.sweep(data, options?)` — `POST /api/v1/merchants/sweeps` (unified single-customer & batch sweep; pass `external_id` for single-customer or omit for batch)
- `client.customers.getUnsweptAssetsSummary(options?)` — `GET /api/v1/merchants/sweeps/summary`
- `client.customers.bulkProvision(data, options?)` — `POST /api/v1/merchants/customers/bulk-provision`
- `client.customers.verifyAndRepairWallets(options?)` — `POST /api/v1/merchants/customers/verify-wallets`
- `client.customers.lookupAddress(address, options?)` — `GET /api/v1/merchants/customers/lookup-address/:address`
- `client.customers.auditWallets(options?)` — `GET /api/v1/merchants/customers/wallets-audit`
- *Legacy / Superseded Helpers*:
  - `client.customers.sweep(externalId, data, options?)` *(legacy 2-arg overload — `POST /api/v1/merchants/customers/:external_id/sweep`)*
  - `client.customers.batchSweep(data, options?)` *(superseded — use 1-arg `customers.sweep({ sweep_scope, crypto_type, all_customers })`)*
  - `client.customers.deactivate(externalId, options?)` *(deprecated — use `customers.update(externalId, { deactivate: true })`)*
  - `client.customers.updateStatus(externalId, data, options?)` *(superseded — use `customers.update(externalId, { status, reason })`)*
  - `client.customers.updatePermissions(externalId, data, options?)` *(superseded — use `customers.update(externalId, { can_withdraw, withdrawal_limit })`)*
  - `client.customers.getSummary(options?)` *(superseded — use `customers.list({ include_summary: true })`)*

### 3. Withdrawals (`client.withdrawals`)
Merchant withdrawals from main balance to external destinations (for customer sub-wallets, use `client.customers.sweep()`).
- `client.withdrawals.preflight(params?)` — `GET /api/v1/merchants/withdrawals/preflight` (unified capability check, gas balance validation, and live gas estimates)
- `client.withdrawals.create(data)` — `POST /api/v1/merchants/withdrawals`
- `client.withdrawals.list(params?)` — `GET /api/v1/merchants/withdrawals`
- `client.withdrawals.retrieve(withdrawalId)` — `GET /api/v1/merchants/withdrawals/:withdrawal_id` (alias of `get()`)
- `client.withdrawals.get(withdrawalId)` — `GET /api/v1/merchants/withdrawals/:withdrawal_id`
- `client.withdrawals.cancel(withdrawalId)` — `POST /api/v1/merchants/withdrawals/:withdrawal_id/cancel`
- `client.withdrawals.process(withdrawalId, encryptionPassword)` — `POST /api/v1/merchants/withdrawals/:withdrawal_id/process`
- *Legacy / Superseded Helpers*:
  - `client.withdrawals.validateGas(cryptoType, amount)` *(superseded — use `withdrawals.preflight({ crypto_type, amount })`)*
  - `client.withdrawals.getGasEstimates()` *(superseded — use `withdrawals.preflight()`)*
  - `client.withdrawals.checkCapability(cryptoType)` *(superseded — use `withdrawals.preflight({ crypto_type })`)*

### 4. Refunds (`client.refunds`)
Refunds against confirmed payments.
- `client.refunds.create(data, options?)` — `POST /api/v1/merchants/refunds`
- `client.refunds.list(params?, options?)` — `GET /api/v1/merchants/refunds`
- `client.refunds.retrieve(refundId, options?)` — `GET /api/v1/merchants/refunds/:refund_id`
- `client.refunds.complete(refundId, transactionHash, options?)` — `POST /api/v1/merchants/refunds/:refund_id/complete`

### 5. Webhooks (`client.webhooks` / `Webhooks`)
HMAC-SHA256 webhook signature verification, event parsing, and delivery management.
- `client.webhooks.constructEvent(payload, signature, secret, tolerance?)` (also static `Webhooks.constructEvent`)
- `client.webhooks.verifySignature(payload, signature, secret, tolerance?)` (also static `Webhooks.verifySignature`)
- `client.webhooks.generateSignature(payload, secret, timestamp?)` (also static `Webhooks.generateSignature`)
- `Webhooks.parseSignatureHeader(header)` (static utility)
- `client.webhooks.listDeliveries(params?, options?)` — `GET /api/v1/merchants/webhooks/deliveries`
- `client.webhooks.retryDelivery(deliveryId, options?)` — `POST /api/v1/merchants/webhooks/deliveries/:delivery_id/retry`

### 6. Balances (`client.balances`)
Balances, unified transaction ledger, enabled currencies, and consolidated merchant settings.
- `client.balances.get()` — `GET /api/v1/merchants/balance`
- `client.balances.getHistory(params?)` — `GET /api/v1/merchants/balance/history`
- `client.balances.listTransactions(params?, options?)` — `GET /api/v1/merchants/transactions`
- `client.balances.listCurrencies(options?)` — `GET /api/v1/merchants/currencies`
- `client.balances.getSettings(options?)` — `GET /api/v1/merchants/settings`
- `client.balances.updateSettings(data, options?)` — `PATCH /api/v1/merchants/settings`

---

## Tier 2: Operational (`client.ops`) & Account/Dashboard (`client.account`) Namespaces

### Operational Namespace (`client.ops`)

#### Wallets (`client.ops.wallets`)
- `client.ops.wallets.setup(data, options?)` — `POST /api/v1/merchants/wallets` (`mode: 'generate' | 'address'`)
- `client.ops.wallets.getConfigurations(options?)` — `GET /api/v1/merchants/wallets`
- `client.ops.wallets.getBalances(params?, options?)` — `GET /api/v1/merchants/wallets/balances`
- `client.ops.wallets.revoke(cryptoType, options?)` — `DELETE /api/v1/merchants/wallets/:crypto_type`
- `client.ops.wallets.generate(data, options?)` *(deprecated — use `setup({ mode: 'generate' })`)*
- `client.ops.wallets.configureAddress(data, options?)` *(deprecated — use `setup({ mode: 'address' })`)*
- `client.ops.wallets.checkGasRequirements(params, options?)` *(superseded — use `withdrawals.preflight()`)*
- `client.ops.wallets.getGasEstimates(options?)` *(superseded — use `withdrawals.preflight()`)*
- `client.ops.wallets.checkWithdrawalCapability(cryptoType, options?)` *(superseded — use `withdrawals.preflight()`)*

#### Analytics (`client.ops.analytics`)
- `client.ops.analytics.retrieve(params?, options?)` — `GET /api/v1/merchants/analytics`
- `client.ops.analytics.export(params, options?)` — `GET /api/v1/merchants/analytics/export`
- `client.ops.analytics.listUnifiedTransactions(params?, options?)` — `GET /api/v1/merchants/transactions`
- `client.ops.analytics.getUnifiedTransactions(params?, options?)` *(deprecated alias of `listUnifiedTransactions()`)*
- `client.ops.analytics.getBalances(options?)` — `GET /api/v1/merchants/balance`
- `client.ops.analytics.getBalanceHistory(limit?, options?)` — `GET /api/v1/merchants/balance/history`

#### Audit Logs (`client.ops.auditLogs`)
- `client.ops.auditLogs.list(params?)` — `GET /api/v1/merchants/audit-logs`

#### WebSockets (`client.ops.websockets`)
- `client.ops.websockets.getNotificationUrl()` — builds authenticated `wss://.../api/v1/merchants/ws?token=...`

#### Cross-Chain / Delora (`client.ops.crossChain`)
- `client.ops.crossChain.getQuote(params)` — `GET /api/v1/payments/cross-chain-quote`
- `client.ops.crossChain.registerTx(params)` — `POST /api/v1/payments/cross-chain-register`
- `client.ops.crossChain.getStatus(linkId)` — `GET /api/v1/payments/cross-chain-status/:link_id`
- `client.ops.crossChain.getSupportedChains()` — `GET /api/v1/payments/cross-chain/chains`
- `client.ops.crossChain.getTokensForChain(chainId)` — `GET /api/v1/payments/cross-chain/tokens/:chain_id`

#### Address-Only Diagnostics (`client.ops.addressOnly`)
- `client.ops.addressOnly.create(data)` — `POST /api/v1/merchants/address-only/create`
- `client.ops.addressOnly.getStatus(paymentId)` — `GET /api/v1/merchants/address-only/status`
- `client.ops.addressOnly.getCurrencies()` — `GET /api/v1/merchants/address-only/currencies`
- `client.ops.addressOnly.getStats()` — `GET /api/v1/merchants/address-only/stats`
- `client.ops.addressOnly.getHealth()` — `GET /api/v1/merchants/address-only/health`
- `client.ops.addressOnly.getFeeSetting()` — `GET /api/v1/merchants/address-only/fee-setting`
- `client.ops.addressOnly.updateFeeSetting(customerPaysFee)` — `PUT /api/v1/merchants/address-only/fee-setting`

---

### Account & Dashboard Namespace (`client.account`)

#### Merchants (`client.account.merchants`)
- `client.account.merchants.register(data, options?)` — `POST /api/v1/merchants/register`
- `client.account.merchants.login(data, options?)` — `POST /api/v1/merchants/login`
- `client.account.merchants.verifyLoginOtp(data, options?)` — `POST /api/v1/merchants/login/verify-otp`
- `client.account.merchants.resendLoginOtp(data, options?)` — `POST /api/v1/merchants/login/resend-otp`
- `client.account.merchants.verifyLoginTotp(data, options?)` — `POST /api/v1/merchants/login/verify-totp`
- `client.account.merchants.startTotpSetup(data, options?)` — `POST /api/v1/merchants/login/setup-2fa`
- `client.account.merchants.confirmTotpSetup(data, options?)` — `POST /api/v1/merchants/login/setup-2fa/confirm`
- `client.account.merchants.requestPasswordReset(data, options?)` — `POST /api/v1/merchants/forgot-password`
- `client.account.merchants.resetPassword(data, options?)` — `POST /api/v1/merchants/reset-password`
- `client.account.merchants.resendVerificationEmail(data, options?)` — `POST /api/v1/merchants/resend-verification`
- `client.account.merchants.logout(options?)` — `POST /api/v1/merchants/logout`
- `client.account.merchants.retrieve(options?)` — `GET /api/v1/merchants/profile`
- `client.account.merchants.getReadiness(options?)` — `GET /api/v1/merchants/status`
- `client.account.merchants.getStatus(options?)` *(deprecated alias of `getReadiness()`)*
- `client.account.merchants.switchEnvironment(data, options?)` — `POST /api/v1/merchants/environment/switch`
- `client.account.merchants.claimUsername(username, options?)` — `POST /api/v1/merchants/claim-username`
- `client.account.merchants.getCurrencies(options?)` — `GET /api/v1/merchants/currencies`
- `client.account.merchants.executePayTransfer(data, options?)` — `POST /api/v1/merchants/pay/execute`
- `client.account.merchants.updateKycDraft(data, options?)` — `POST /api/v1/merchants/kyc-draft`
- `client.account.merchants.generateApiKey(data?, options?)` — `POST /api/v1/merchants/api-keys/generate`
- `client.account.merchants.rotateApiKey(data?, options?)` — `POST /api/v1/merchants/api-keys/rotate`
- `client.account.merchants.getSettings(options?)` — `GET /api/v1/merchants/settings`
- `client.account.merchants.updateSettings(data, options?)` — `PATCH /api/v1/merchants/settings`
- `client.account.merchants.sendTestWebhook(options?)` — `POST /api/v1/merchants/webhook/test`
- `client.account.merchants.getFeeSetting(options?)` *(superseded — use `getSettings()`)*
- `client.account.merchants.getIpWhitelist(options?)` *(superseded — use `getSettings()`)*
- `client.account.merchants.getBalance(options?)` — `GET /api/v1/merchants/balance`
- `client.account.merchants.getBalanceHistory(params?, options?)` — `GET /api/v1/merchants/balance/history`
- `client.account.merchants.getAuditLogs(params?, options?)` — `GET /api/v1/merchants/audit-logs`
- `client.account.merchants.getSupportedCurrencies(merchantId?)` — `GET /api/v1/currencies/supported`
- `client.account.merchants.getPricing()` — `GET /api/v1/pricing`
- `client.account.merchants.getSystemStatus()` — `GET /api/v1/status`

#### Security (`client.account.security`)
- `client.account.security.getEvents(params?, options?)` — `GET /api/v1/merchants/security/events`
- `client.account.security.getAlerts(params?, options?)` — `GET /api/v1/merchants/security/alerts`
- `client.account.security.acknowledgeAlert(alertId, options?)` — `POST /api/v1/merchants/security/alerts/:alert_id/acknowledge`
- `client.account.security.getBalanceAlerts(options?)` — `GET /api/v1/merchants/security/balance-alerts`
- `client.account.security.resolveBalanceAlert(alertId, options?)` — `POST /api/v1/merchants/security/balance-alerts/:alert_id/resolve`
- `client.account.security.getSettings(options?)` — `GET /api/v1/merchants/security/settings`
- `client.account.security.updateSettings(data, options?)` — `PUT /api/v1/merchants/security/settings`
- `client.account.security.toggleWalletLock(locked, password, options?)` — `POST /api/v1/merchants/security/wallets/lock`
- `client.account.security.toggleCustomerWalletLock(locked, password, options?)` — `POST /api/v1/merchants/security/customers/wallets/lock`
- `client.account.security.setTransactionPin(pin, options?)` — `POST /api/v1/merchants/security/transaction-pin`
- `client.account.security.verifyTransactionPin(pin, options?)` — `POST /api/v1/merchants/security/transaction-pin/verify`
- `client.account.security.updatePassword(data, options?)` — `POST /api/v1/merchants/security/password`
- `client.account.security.listDevices(options?)` — `GET /api/v1/merchants/devices`
- `client.account.security.revokeDevice(deviceId, options?)` — `DELETE /api/v1/merchants/devices/:device_id`
- `client.account.security.checkGasBalances(options?)` *(superseded — use `withdrawals.preflight()`)*

#### Notifications (`client.account.notifications`)
- `client.account.notifications.list(params?)` — `GET /api/v1/merchants/notifications`
- `client.account.notifications.markRead(notificationId?)` — `POST /api/v1/merchants/notifications/mark-read` or `POST /api/v1/merchants/notifications/:id/mark-read`
- `client.account.notifications.delete(notificationId?)` — `DELETE /api/v1/merchants/notifications` or `DELETE /api/v1/merchants/notifications/:id`

#### Contact (`client.account.contact`)
- `client.account.contact.submit(data)` — `POST /api/v1/contact`

#### Public (`client.account.public`)
- `client.account.public.createPayment(payload)` — `POST /api/v1/public/payments/create`
- `client.account.public.getCurrencies(params?)` — `GET /api/v1/currencies/supported`
- `client.account.public.getPricing()` — `GET /api/v1/pricing`
- `client.account.public.getStatus()` — `GET /api/v1/status`
- `client.account.public.getPaymentStatus(linkId)` — `GET /:link_id/status`
- `client.account.public.finalizeSelection(linkId, cryptoType)` — `POST /:link_id/select`
- `client.account.public.triggerVerification(linkId)` — `POST /:link_id/verify`
- `client.account.public.cancelPayment(paymentId)` — `POST /:payment_id/cancel`

---

## v2.8.0 Migration & Deprecated Aliases

### Deprecated Top-Level SDK Resource Aliases (Planned Removal in v3.0)

| Legacy Top-Level Alias | v2.8.0 Replacement |
|---|---|
| `client.invoices` | `client.payments.create({ mode: 'invoice', ... })` / `client.payments.list({ mode: 'invoice' })` |
| `client.addressOnly` | `client.payments.create({ mode: 'address_only', ... })` or `client.ops.addressOnly` |
| `client.crossChain` | `client.payments.getCrossChainQuote()` or `client.ops.crossChain` |
| `client.transactions` | `client.balances.listTransactions()` |
| `client.wallets` | `client.ops.wallets` |
| `client.analytics` | `client.ops.analytics` |
| `client.auditLogs` | `client.ops.auditLogs` |
| `client.websockets` | `client.ops.websockets` |
| `client.merchants` | `client.account.merchants` or `client.balances.getSettings()` / `updateSettings()` |
| `client.security` | `client.account.security` |
| `client.notifications` | `client.account.notifications` |
| `client.contact` | `client.account.contact` |
| `client.public` | `client.account.public` |

### Consolidated Methods & Legacy Endpoint Aliases

Superseded legacy HTTP routes remain live in v2.8.0 and emit RFC 8594 `Deprecation: true` and `Link: <successor>; rel="successor-version"` response headers.

| Legacy Method / Route | v2.8.0 Unified Replacement |
|---|---|
| `payments.createAddressOnly(...)` (`POST /merchants/address-only/create`) | `payments.create({ mode: 'address_only', ... })` (`POST /api/v1/merchants/payments`) |
| `invoices.create(...)` / `invoices.list(...)` (`POST/GET /merchants/invoices`) | `payments.create({ mode: 'invoice', ... })` / `payments.list({ mode: 'invoice' })` |
| `customers.updateStatus()` / `updatePermissions()` / `deactivate()` | `customers.update(externalId, { status, reason, can_withdraw, withdrawal_limit, deactivate })` (`PATCH /api/v1/merchants/customers/:external_id`) |
| `customers.getSummary()` (`GET /merchants/customers/summary`) | `customers.list({ include_summary: true })` (`GET /api/v1/merchants/customers?include_summary=true`) |
| `customers.sweep(id, data)` / `customers.batchSweep(data)` | `customers.sweep({ external_id?, sweep_mode?, sweep_scope?, crypto_type?, all_customers? })` (`POST /api/v1/merchants/sweeps`) |
| `withdrawals.validateGas()` / `getGasEstimates()` / `checkCapability()` / `security.checkGasBalances()` | `withdrawals.preflight({ crypto_type?, amount? })` (`GET /api/v1/merchants/withdrawals/preflight`) |
| `payments.getFeeSetting()` / `updateFeeSetting()` / `merchants.getFeeSetting()` / `getIpWhitelist()` | `balances.getSettings()` / `balances.updateSettings()` (`GET/PATCH /api/v1/merchants/settings`) |
