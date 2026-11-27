# FidduPay Node.js SDK & API Reference — v2.8.0

Official reference for `@fiddupay/node-sdk` **v2.8.0** and the underlying FidduPay Merchant REST API.

> **v2.8.0 Architecture**: The SDK surface is organized into **Tier 1 (6 Core Resources)** for day-to-day merchant integrations (`payments`, `customers`, `withdrawals`, `refunds`, `webhooks`, `balances`) and **Tier 2 (`client.ops` & `client.account`)** for operational diagnostics and dashboard/account lifecycle flows. Legacy top-level aliases remain functional in v2.8.0 and emit RFC 8594 `Deprecation: true` / `Link` headers where routes have been consolidated.

---

## Quick Setup & Authentication

```typescript
import FidduPayClient from '@fiddupay/node-sdk';

const client = new FidduPayClient({
  apiKey: process.env.FIDDUPAY_API_KEY!, // sk_... (sandbox) or live_... (production)
  baseURL: process.env.FIDDUPAY_BASE_URL, // optional override
  timeout: 30000,                         // 1000..60000 ms
  maxRetries: 3,                          // 0..10
});
```

### Base URLs
- **Production**: `https://api.fiddupay.com`
- **Sandbox**: `https://api-sandbox.fiddupay.com`

### Authentication Header
All authenticated endpoints require a Bearer token:
```http
Authorization: Bearer <your_api_key>
```
- **Sandbox keys**: `sk_` prefix (e.g., `sk_sandbox_...`)
- **Production keys**: `live_` or `sk_live_` prefix (SDK accepts `sk_` and `live_`; `registration_key` is reserved for public merchant registration)

### Daily Volume Limits
- **Non-KYC Merchants**: $1,000 USD daily combined volume limit (resets at midnight UTC; returns `DAILY_VOLUME_EXCEEDED` when reached).
- **KYC Verified Merchants**: No daily volume limits.

---

## Tier 1: Core Merchant Integration Surface (6 Resources)

### 1. Payments (`client.payments`)

Unified checkout, invoice, address-only, and cross-chain quote workflows.

#### `client.payments.create(data, options?)`
`POST /api/v1/merchants/payments` — Creates a payment in `checkout` (default), `invoice`, or `address_only` mode.

```typescript
// Standard / multi-currency checkout (default mode: 'checkout')
const checkout = await client.payments.create({
  amount_usd: '50.00',
  description: 'Order #1042',
  expiration_minutes: 30, // 5..1440
  metadata: { order_id: '1042' },
});

// Invoice payment (replaces POST /api/v1/merchants/invoices)
const invoice = await client.payments.create({
  mode: 'invoice',
  amount_usd: '150.00',
  customer_email: 'customer@example.com',
  customer_name: 'Jane Doe',
  items: [{ description: 'Consulting', quantity: 1, unit_price: '150.00', amount: '150.00' }],
  tax: '0.00',
  notes: 'Net 30',
});

// Address-only / forwarding payment (replaces POST /api/v1/merchants/address-only/create)
const forwarding = await client.payments.create({
  mode: 'address_only',
  requested_amount: '1.5',
  crypto_type: 'SOL',
  merchant_address: 'YourSolanaWalletAddress...',
});
```

**Field & Mode Policies**:
- Provide **either** `amount` (crypto quantity for native/volatile assets like `SOL`, `ETH`, `BTC`) **or** `amount_usd` (1:1 for stablecoins or multi-currency selection), never both.
- Minimum amount: `$0.01`. Description max length: `500` characters.
- For `mode: 'address_only'`, `requested_amount` (or `amount`), `crypto_type`, and `merchant_address` are required.
- Settlement mode is enforced server-side (`403 Forbidden` if standard checkout is called in `forwarding` mode or vice versa).

#### `client.payments.list(params?, options?)`
`GET /api/v1/merchants/payments` — Lists payments with optional filters: `mode?: 'checkout' | 'invoice'`, `status`, `crypto_type`, `blockchain`, `from_date`, `to_date`, `page`, `page_size`.

```typescript
const { data, pagination } = await client.payments.list({
  mode: 'invoice',
  status: 'CONFIRMED',
  page: 1,
  page_size: 20,
});
```

#### `client.payments.retrieve(paymentId, options?)`
`GET /api/v1/merchants/payments/:payment_id` — Returns the `Payment` record.

#### `client.payments.finalizeSelection(paymentId, data, options?)`
`POST /api/v1/merchants/payments/:payment_id/select` — Finalizes `crypto_type` for a multi-currency payment in `SELECTION_REQUIRED` status.

#### `client.payments.verify(paymentId, { transaction_hash }, options?)`
`POST /api/v1/merchants/payments/:payment_id/verify` — Verifies a payment against an on-chain transaction hash; returns `{ confirmed: boolean }`.

#### `client.payments.triggerVerification(paymentId, options?)`
`POST /:payment_id/verify` — Triggers background on-chain verification without supplying a transaction hash; returns `{ status: string }`.

#### `client.payments.cancel(paymentId, options?)`
`POST /api/v1/merchants/payments/:payment_id/cancel` — Cancels a pending payment.

#### `client.payments.getCrossChainQuote(params, options?)`
`GET /api/v1/payments/cross-chain-quote` — Fetches a Delora cross-chain swap quote (`link_id`, `sender_address`, `origin_chain_id`, `origin_currency`).

```typescript
const quote = await client.payments.getCrossChainQuote({
  link_id: 'pay_abc123',
  sender_address: '0x1234...abcd',
  origin_chain_id: 137,
  origin_currency: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
});
```

---

### 2. Customers (`client.customers`)

Manage platform sub-accounts, auto-provisioned designated deposit wallets, internal merchant payments, and PIN-free master-wallet sweeps.

> **Security Model**: Customer sweeps strictly transfer funds to your registered active Master Wallet (PIN-free manual auto-settlement). External sweep destinations are prohibited.

#### `client.customers.create(data, options?)` / `register(data, options?)`
`POST /api/v1/merchants/customers` — Registers a customer and auto-provisions designated deposit wallets. Returns `{ customer, wallets, message }`.

```typescript
const { customer, wallets } = await client.customers.create({
  external_id: 'user_12345',
  email: 'user@example.com',
  metadata: { tier: 'pro' },
});
```

#### `client.customers.list(params?, options?)`
`GET /api/v1/merchants/customers` — Paginated list (`limit`, `offset`, `search`, `status`). Pass `include_summary: true` to return aggregate counts and `total_balance_usd` in a single request (replaces separate `GET /customers/summary`).

```typescript
const { customers, total, has_more, summary } = await client.customers.list({
  limit: 25,
  offset: 0,
  status: 'active',
  include_summary: true,
});
```

#### `client.customers.update(externalId, data, options?)`
`PATCH /api/v1/merchants/customers/:external_id` — **v2.8.0 Unified Update**. Consolidates status updates, withdrawal permissions/limits, and deactivation into one atomic call.

```typescript
await client.customers.update('user_12345', {
  status: 'active',          // 'active' | 'flagged' | 'suspended' | 'blocked'
  reason: 'KYC approved',
  can_withdraw: true,
  withdrawal_limit: '500.00',
  deactivate: false,         // set true to deactivate deposits
});
```

#### `client.customers.getDepositAddress(externalId, cryptoType, options?)`
`GET /api/v1/merchants/customers/:external_id/deposit-address/:crypto_type` — Returns `{ address, crypto_type, external_id, provisioned }`. Automatically provisions a wallet for the requested network if one does not yet exist (`provisioned === true`).

#### `client.customers.createWallets(externalId, data, options?)` & `getWallets(externalId, options?)`
- `POST /api/v1/merchants/customers/:external_id/wallets` — Provisions wallets (e.g., `networks: ['evm', 'solana']`).
- `GET /api/v1/merchants/customers/:external_id/wallets` — Lists provisioned wallets.

#### `client.customers.getBalances(externalId, options?)` & `getTransactions(externalId, params?, options?)`
- `GET /api/v1/merchants/customers/:external_id/balances` — Returns balances across all customer wallets.
- `GET /api/v1/merchants/customers/:external_id/transactions` — Paginated customer transaction history (`limit`, `offset`).

#### `client.customers.payMerchant(externalId, data, options?)`
`POST /api/v1/merchants/customers/:external_id/pay-merchant` — Initiates an internal payment from a customer's designated balance to the merchant's master balance.

#### `client.customers.sweep(data, options?)`
`POST /api/v1/merchants/sweeps` — **v2.8.0 Unified Sweep**. Handles both single-customer sweeps (when `external_id` is provided) and batch sweeps across customers (when `external_id` is omitted).

```typescript
// Single-customer sweep
await client.customers.sweep({
  external_id: 'user_12345',
  sweep_mode: 'ALL', // 'ALL' | 'NATIVE_ONLY' | 'STABLE_ONLY' | 'SPECIFIC'
});

// Batch sweep across all customers for a specific asset
await client.customers.sweep({
  sweep_scope: 'NETWORK_CURRENCY', // 'ALL' | 'NETWORK_CURRENCY'
  crypto_type: 'USDT_SPL',
});
```
*(The legacy 2-argument form `client.customers.sweep(externalId, data, options?)` calling `POST /api/v1/merchants/customers/:external_id/sweep` remains supported for backward compatibility.)*

#### Fleet & Audit Helpers on `client.customers`
- `getUnsweptAssetsSummary(options?)` — `GET /api/v1/merchants/sweeps/summary`
- `bulkProvision(data, options?)` — `POST /api/v1/merchants/customers/bulk-provision`
- `verifyAndRepairWallets(options?)` — `POST /api/v1/merchants/customers/verify-wallets`
- `lookupAddress(address, options?)` — `GET /api/v1/merchants/customers/lookup-address/:address`
- `auditWallets(options?)` — `GET /api/v1/merchants/customers/wallets-audit`

---

### 3. Withdrawals (`client.withdrawals`)

Withdraw funds from your merchant main balance to an external wallet address.

#### `client.withdrawals.preflight(params?)`
`GET /api/v1/merchants/withdrawals/preflight` — **v2.8.0 Unified Preflight**. Combines withdrawal capability, gas balance validation, and live gas estimates in one request.

```typescript
const check = await client.withdrawals.preflight({
  crypto_type: 'USDT_ETH',
  amount: '250.00',
});
// {
//   crypto_type: 'USDT_ETH',
//   can_withdraw: true,
//   wallet_ready: true,
//   gas_status: 'sufficient', // 'sufficient' | 'insufficient' | 'unchecked' | 'unknown'
//   gas_message: '...',
//   gas_estimates: { ... }
// }
```
Call `client.withdrawals.preflight()` with no arguments to fetch live `gas_estimates` across all supported networks.

#### `client.withdrawals.create(data)`
`POST /api/v1/merchants/withdrawals` — Creates a withdrawal request (`amount`, `crypto_type`, `destination_address`, and security authorization as configured).

#### `client.withdrawals.list(params?)`
`GET /api/v1/merchants/withdrawals` — Lists merchant withdrawals with optional filters.

#### `client.withdrawals.retrieve(withdrawalId)` / `get(withdrawalId)`
`GET /api/v1/merchants/withdrawals/:withdrawal_id` — Retrieves a single withdrawal.

#### `client.withdrawals.cancel(withdrawalId)`
`POST /api/v1/merchants/withdrawals/:withdrawal_id/cancel` — Cancels a pending withdrawal.

#### `client.withdrawals.process(withdrawalId, encryptionPassword)`
`POST /api/v1/merchants/withdrawals/:withdrawal_id/process` — Triggers on-chain processing in managed mode.

---

### 4. Refunds (`client.refunds`)

Issue and track refunds against confirmed payments.

- `client.refunds.create({ payment_id, amount?, reason? }, options?)` — `POST /api/v1/merchants/refunds`
- `client.refunds.list(params?, options?)` — `GET /api/v1/merchants/refunds` — returns `{ refunds, total, has_more }`
- `client.refunds.retrieve(refundId, options?)` — `GET /api/v1/merchants/refunds/:refund_id`
- `client.refunds.complete(refundId, transactionHash, options?)` — `POST /api/v1/merchants/refunds/:refund_id/complete` — returns `{ success: boolean }`

---

### 5. Webhooks (`client.webhooks` / `Webhooks`)

Verify HMAC-SHA256 webhook signatures, parse events, and manage historic deliveries.

#### Signature Verification & Event Parsing
Available both on `client.webhooks` and as static methods on the exported `Webhooks` class.

```typescript
import express from 'express';
import { Webhooks } from '@fiddupay/node-sdk';

app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  try {
    const event = Webhooks.constructEvent(
      req.body,
      req.headers['signature'] as string,
      process.env.FIDDUPAY_WEBHOOK_SECRET!,
      300 // replay tolerance in seconds (default: 300)
    );
    // event.type / event.event_type:
    // 'payment.confirmed' | 'payment.expired' | 'refund.completed' |
    // 'merchant.deposit' | 'customer.deposit' | 'withdrawal.completed' |
    // 'withdrawal.failed' | 'withdrawal_failed' | 'address_only_payment_status' | 'webhook.test'
    res.json({ received: true });
  } catch (err: any) {
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});
```

- `Webhooks.constructEvent(payload, signature, secret, tolerance = 300): WebhookEvent`
- `Webhooks.verifySignature(payload, signature, secret, tolerance = 300): boolean`
- `Webhooks.generateSignature(payload, secret, timestamp?): string` — generates `t=<ts>,v1=<hex>` for tests
- `Webhooks.parseSignatureHeader(header): WebhookSignatureComponents`

#### Delivery History & Retry
- `client.webhooks.listDeliveries({ limit?, offset? }, options?)` — `GET /api/v1/merchants/webhooks/deliveries`
- `client.webhooks.retryDelivery(deliveryId, options?)` — `POST /api/v1/merchants/webhooks/deliveries/:delivery_id/retry`

---

### 6. Balances (`client.balances`)

Account balances, unified transaction ledger, enabled currencies, and consolidated merchant settings.

- `client.balances.get()` — `GET /api/v1/merchants/balance`
- `client.balances.getHistory(params?)` — `GET /api/v1/merchants/balance/history`
- `client.balances.listTransactions(params?, options?)` — `GET /api/v1/merchants/transactions` (chronological feed of payments, withdrawals, refunds, and sweeps)
- `client.balances.listCurrencies(options?)` — `GET /api/v1/merchants/currencies`
- `client.balances.getSettings(options?)` — `GET /api/v1/merchants/settings`
- `client.balances.updateSettings(data, options?)` — `PATCH /api/v1/merchants/settings`

```typescript
// Atomically update webhook URL, fee payer, settlement mode, and IP whitelist
await client.balances.updateSettings({
  webhook_url: 'https://your-site.com/webhook',
  webhook_format: 'json', // 'json' | 'discord' | 'slack'
  customer_pays_fee: true,
  ip_whitelist: ['203.0.113.10'],
});
```

---

## Tier 2: Operational (`client.ops`) & Account/Dashboard (`client.account`) Namespaces

### Operational Namespace (`client.ops`)

| Resource | Key Methods | HTTP Routes |
|---|---|---|
| `client.ops.wallets` | `setup()`, `getConfigurations()`, `getBalances()`, `revoke()` | `POST/GET /api/v1/merchants/wallets`, `GET /wallets/balances`, `DELETE /wallets/:crypto_type` |
| `client.ops.analytics` | `retrieve()`, `export()`, `listUnifiedTransactions()`, `getBalances()`, `getBalanceHistory()` | `GET /api/v1/merchants/analytics`, `/analytics/export`, `/transactions` |
| `client.ops.auditLogs` | `list(params?)` | `GET /api/v1/merchants/audit-logs` |
| `client.ops.websockets` | `getNotificationUrl()` | `wss://.../api/v1/merchants/ws?token=...` |
| `client.ops.crossChain` | `getQuote()`, `registerTx()`, `getStatus()`, `getSupportedChains()`, `getTokensForChain()` | `GET/POST /api/v1/payments/cross-chain*` |
| `client.ops.addressOnly` | `create()`, `getStatus()`, `getCurrencies()`, `getStats()`, `getHealth()`, `getFeeSetting()`, `updateFeeSetting()` | `/api/v1/merchants/address-only/*` |

### Account & Dashboard Namespace (`client.account`)

| Resource | Key Methods | HTTP Routes |
|---|---|---|
| `client.account.merchants` | `register()`, `login()`, `verifyLoginOtp()`, `resendLoginOtp()`, `verifyLoginTotp()`, `startTotpSetup()`, `confirmTotpSetup()`, `requestPasswordReset()`, `resetPassword()`, `resendVerificationEmail()`, `logout()`, `retrieve()`, `getReadiness()`, `switchEnvironment()`, `claimUsername()`, `getCurrencies()`, `executePayTransfer()`, `updateKycDraft()`, `generateApiKey()`, `rotateApiKey()`, `getSettings()`, `updateSettings()`, `sendTestWebhook()` | `/api/v1/merchants/*` |
| `client.account.security` | `getEvents()`, `getAlerts()`, `acknowledgeAlert()`, `getBalanceAlerts()`, `resolveBalanceAlert()`, `getSettings()`, `updateSettings()`, `toggleWalletLock()`, `toggleCustomerWalletLock()`, `setTransactionPin()`, `verifyTransactionPin()`, `updatePassword()`, `listDevices()`, `revokeDevice()` | `/api/v1/merchants/security/*`, `/api/v1/merchants/devices*` |
| `client.account.notifications` | `list()`, `markRead(id?)`, `delete(id?)` | `GET/DELETE /api/v1/merchants/notifications`, `POST .../mark-read` |
| `client.account.contact` | `submit(data)` | `POST /api/v1/contact` |
| `client.account.public` | `createPayment()`, `getCurrencies()`, `getPricing()`, `getStatus()`, `getPaymentStatus()`, `finalizeSelection()`, `triggerVerification()`, `cancelPayment()` | `/api/v1/public/payments/create`, `/api/v1/currencies/supported`, `/api/v1/pricing`, `/api/v1/status`, `/:link_id/*` |

---

## v2.8.0 Migration & Deprecated Aliases

### SDK Top-Level Aliases (Deprecated in v2.8.0, Planned Removal in v3.0)

| Deprecated Top-Level Property | v2.8.0 Replacement |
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

### Superseded HTTP Routes (RFC 8594 Deprecation Headers)

All superseded legacy routes remain operational in v2.8.0 and include standard RFC 8594 headers on every response:
```http
Deprecation: true
Link: </api/v1/merchants/successor-route>; rel="successor-version"
```

| Superseded Route | Successor Route |
|---|---|
| `POST/GET /api/v1/merchants/invoices`, `GET /api/v1/merchants/invoices/:id` | `POST/GET /api/v1/merchants/payments` (`mode: "invoice"`) |
| `POST /api/v1/merchants/address-only/create` (and `/address-only/*`) | `POST /api/v1/merchants/payments` (`mode: "address_only"`) |
| `GET/PUT /api/v1/merchants/address-only/fee-setting`, `GET /api/v1/merchants/fee-setting`, `GET /api/v1/merchants/ip-whitelist` | `GET/PATCH /api/v1/merchants/settings` |
| `PATCH /api/v1/merchants/customers/:external_id/status`, `PATCH .../permissions`, `POST .../deactivate` | `PATCH /api/v1/merchants/customers/:external_id` |
| `GET /api/v1/merchants/customers/summary` | `GET /api/v1/merchants/customers?include_summary=true` |
| `POST /api/v1/merchants/customers/:external_id/sweep`, `POST /api/v1/merchants/sweeps/batch` | `POST /api/v1/merchants/sweeps` |
| `GET /api/v1/merchants/security/gas-check`, `GET /api/v1/merchants/wallets/gas-check`, `GET /api/v1/merchants/wallets/gas-estimates`, `GET /api/v1/merchants/wallets/withdrawal-capability/:crypto_type` | `GET /api/v1/merchants/withdrawals/preflight` |

---

## Reference Appendix

### Common Error Codes
| Code | Description |
|---|---|
| `INVALID_API_KEY` | API key is invalid or expired |
| `INSUFFICIENT_BALANCE` | Insufficient balance for transaction |
| `DAILY_VOLUME_EXCEEDED` | Daily volume limit exceeded for non-KYC merchant |
| `INVALID_CRYPTO_TYPE` | Unsupported cryptocurrency |
| `PAYMENT_NOT_FOUND` | Payment ID not found |
| `WITHDRAWAL_FAILED` | Withdrawal processing failed |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `SETTLEMENT_MODE_MISMATCH` | Action forbidden in current settlement mode |

### Supported Cryptocurrencies (`CryptoType`)
- **Bitcoin**: `BTC` (SegWit/Bech32)
- **Solana**: `SOL`, `WSOL`, `USDT_SPL`, `USDC_SOL`
- **Ethereum**: `ETH`, `USDT_ETH`, `USDC_ETH`
- **BNB Smart Chain**: `BNB`, `USDT_BEP20`, `BUSD_BEP20`
- **Polygon**: `MATIC`, `USDT_POLYGON`, `USDC_POLYGON`
- **Arbitrum**: `ARB`, `USDT_ARBITRUM`

### Rate Limits
- **Default**: 60 requests per minute per API key
- **Burst**: Up to 100 requests in 10 seconds
- **Headers**: `X-RateLimit-Remaining`, `X-RateLimit-Reset`
