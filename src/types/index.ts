// Core types for FidduPay SDK

export type CryptoType = 'SOL' | 'ETH' | 'BNB' | 'MATIC' | 'ARB' | 'USDT_ETH' | 'USDT_BEP20' | 'USDT_POLYGON' | 'USDT_ARBITRUM' | 'USDT_SPL' | 'BTC' | 'BUSD_BEP20' | 'WSOL' | 'USDC_ETH' | 'USDC_SOL' | 'USDC_POLYGON';

export type PaymentStatus = 'PENDING' | 'CONFIRMING' | 'CONFIRMED' | 'FAILED' | 'EXPIRED' | 'REFUNDED' | 'SELECTION_REQUIRED' | 'CANCELLED';

export type WebhookFormat = 'json' | 'discord' | 'slack';

export type WebhookEventType =
  | 'payment.confirmed'
  | 'payment.expired'
  | 'refund.completed'
  | 'merchant.deposit'
  | 'customer.deposit'
  | 'withdrawal.completed'
  | 'withdrawal.failed'
  | 'withdrawal_failed'
  | 'address_only_payment_status'
  | 'webhook.test';

export interface WebhookDelivery {
  id: number;
  merchant_id: number;
  payment_id?: string;
  event_type: string;
  url: string;
  payload: Record<string, any>;
  status: 'pending' | 'delivered' | 'failed';
  attempts: number;
  last_attempt_at?: string;
  next_retry_at?: string;
  response_status?: number;
  response_body?: string;
  created_at: string;
}

export interface FidduPayConfig {
  apiKey: string;
  apiVersion?: string;
  timeout?: number;
  maxRetries?: number;
  baseURL?: string;
}

export interface MerchantRegistrationRequest {
  email: string;
  business_name: string;
  password: string;
  // Step 1 KYC
  first_name: string;
  last_name: string;
  gender: string;
  phone_number: string;
  country: string;
  applicant_role: string;
  terms_accepted: boolean;
  // Step 2 Business
  business_country: string;
  business_license_number: string;
  business_certificate_url?: string;
  website_url: string;
  // Optional Compliance
  nin_bvn?: string;
  twitter_handle?: string;
  instagram_handle?: string;
}

export interface SystemStatus {
  overall_status: 'operational' | 'degraded' | 'outage' | 'initializing';
  services: ServiceStatus[];
  uptime_stats: UptimeStats;
  last_updated: string;
  system_metrics?: SystemMetrics;
  past_incidents: SystemIncident[];
}

export interface ServiceStatus {
  name: string;
  description: string;
  status: 'operational' | 'degraded' | 'outage';
  response_time?: number;
  last_check: string;
  history: UptimePoint[];
}

export interface UptimePoint {
  date: string;
  status: 'operational' | 'degraded' | 'outage';
}

export interface UptimeStats {
  seven_days: number;
  fourteen_days: number;
  thirty_days: number;
}

export interface SystemMetrics {
  cpu_usage: number;
  memory_usage_percent: number;
}

export interface SystemIncident {
  id: string;
  title: string;
  description: string;
  status: string;
  severity: string;
  created_at: string;
  resolved_at?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  two_factor_code?: string;
  remember_me?: boolean;
}

export interface LoginResponse {
  user?: MerchantProfile;
  dashboard_token?: string;
  session_expires_at?: string;
  otp_required?: boolean;
  totp_required?: boolean;
  setup_required?: boolean;
  challenge_id?: string;
  expires_in?: number;
  message?: string;
}

export interface VerifyLoginOtpRequest {
  challenge_id: string;
  code: string;
  remember_me?: boolean;
}

export interface ResendLoginOtpRequest {
  challenge_id: string;
}

export interface VerifyLoginTotpRequest {
  challenge_id: string;
  code: string;
  remember_me?: boolean;
}

export interface StartTotpSetupRequest {
  challenge_id: string;
}

export interface TotpSetupResponse {
  secret: string;
  otpauth_url: string;
  recovery_codes: string[];
  message: string;
}

export interface ConfirmTotpSetupRequest {
  challenge_id: string;
  code: string;
  remember_me?: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface MerchantDevice {
  id: number;
  user_agent?: string | null;
  last_ip?: string | null;
  last_country?: string | null;
  last_city?: string | null;
  first_seen_at: string;
  last_seen_at: string;
  current: boolean;
}

export interface ListDevicesResponse {
  devices: MerchantDevice[];
}

export interface RevokeDeviceResponse {
  status: string;
}

export interface ExecutePayTransferRequest {
  recipient_identifier: string;
  crypto_type: CryptoType | string;
  amount: string | number;
  pin: string;
}

export interface ExecutePayTransferRecipient {
  business_name: string;
  username?: string | null;
  pay_id?: string | null;
}

export interface ExecutePayTransferResponse {
  status: string;
  transaction_id: string;
  recipient: ExecutePayTransferRecipient;
}

export type MerchantRole = 'MERCHANT' | 'ADMIN' | 'MODERATOR' | 'SUPER_ADMIN' | 'USER';

export interface TrustScore {
  score: number;
  tier: string;
  identity_verified: boolean;
  social_verified: boolean;
  business_verified: boolean;
}

export interface MerchantProfile {
  id: number;
  business_name: string;
  email: string;
  role?: MerchantRole;
  created_at: string;
  kyc_verified: boolean;
  daily_limit_usd: string | null;
  daily_volume_remaining: string;
  tier_level?: string;
  kyc_tier?: number;
  compliance_status?: string;
  two_factor_enabled: boolean;
  sandbox_mode: boolean;
  settlement_mode: 'forwarding' | 'managed';
  wallets_locked: boolean;
  customer_wallets_locked: boolean;
  webhook_url?: string;
  webhook_format?: WebhookFormat;
  redirect_url?: string;
  api_key?: string;
  has_transaction_pin: boolean;
  pin_setup_at?: string;
  low_balance_threshold_usd: string;
  low_balance_alerts_enabled: boolean;
  webhook_signing_secret?: string;
  last_login_at?: string;
  username?: string;
  pay_id?: string;
  has_national_id: boolean;
  social_handles?: Record<string, any>;
  managed_mode_only?: boolean;
  withdrawal_enabled?: boolean;
  trust_score?: TrustScore;
  withdrawal_fee_percentage?: number;
  fee_percentage: string;
  customer_pays_fee: boolean;
  business_license_number?: string;
  business_certificate_url?: string;
}

export interface CreatePaymentRequest {
  /** Payment mode: 'checkout' (default), 'invoice', or 'address_only' */
  mode?: 'checkout' | 'invoice' | 'address_only';
  amount?: string;
  amount_usd?: string;
  /** Address-only mode: requested crypto amount (alias of `amount`) */
  requested_amount?: string;
  /** Address-only mode: merchant destination wallet address */
  merchant_address?: string;
  crypto_type?: CryptoType;
  description?: string;
  metadata?: Record<string, any>;
  expiration_minutes?: number;
  expires_in?: number; // seconds, alternative to expiration_minutes
  webhook_url?: string;
  partial_payments_enabled?: boolean;

  // Customer-specific fields (Supported by backend)
  customer_id?: number;
  customer_external_id?: string;

  // Invoice-specific fields (Supported by backend)
  is_invoice?: boolean;
  customer_name?: string;
  customer_email?: string;
  items?: InvoiceItem[];
  tax?: string;
  due_date?: string;
  notes?: string;
}

export interface PublicPaymentRequest {
  publishable_key: string;
  amount?: string;
  amount_usd?: string;
  crypto_type?: CryptoType;
  description?: string;
}

export interface SelectionRequest {
  crypto_type: CryptoType;
}

export interface CreateAddressOnlyPaymentRequest {
  requested_amount: string;
  crypto_type: CryptoType;
  merchant_address: string;
}

export interface Payment {
  payment_id: string;
  amount?: string;           // Crypto amount (optional if status is SELECTION_REQUIRED)
  amount_usd: string;
  crypto_type?: CryptoType;  // Optional if status is SELECTION_REQUIRED
  status: PaymentStatus;
  to_address?: string;       // Backend uses to_address (optional if status is SELECTION_REQUIRED)
  deposit_address?: string; // Also included for convenience
  transaction_hash?: string;
  from_address?: string;
  confirmations: number;
  required_confirmations: number;
  created_at: string;
  confirmed_at?: string;
  expires_at: string;
  description?: string;
  metadata?: Record<string, any>;
  network?: string;
  payment_link?: string;
  qr_code_data?: string;
  fee_percentage?: string;
  fee_amount?: string;
  fee_amount_usd?: string;
  webhook_url?: string;
  customer_external_id?: string;
  partial_payments_enabled?: boolean;
  total_paid?: string;
  remaining_balance?: string;
  is_non_custodial?: boolean;
  block_number?: number;
  sandbox_mode?: boolean;
  partial_payments?: Record<string, any>;
  last_verification_at?: string;
}
/**
 * Address-Only Mode Types
 */
export interface AddressOnlyPaymentResponse {
  payment_id: string;
  gateway_deposit_address: string;
  requested_amount: string;
  customer_amount: string;
  processing_fee: string;
  customer_pays_fee: boolean;
  customer_instructions: string;
  supported_currencies: string[];
}

export interface AddressOnlyPayment {
  payment_id: string;
  requested_amount: string;
  customer_amount: string;
  processing_fee: string;
  crypto_type: CryptoType;
  gateway_deposit_address: string;
  customer_pays_fee: boolean;
  customer_instructions: string;
  supported_currencies: string[];
  expires_at?: string;
  status?: PaymentStatus;
  transaction_hash?: string;
  confirmations?: number;
  created_at?: string;
  confirmed_at?: string;
  description?: string;
  metadata?: Record<string, any>;
  forwarding_amount?: string;
  merchant_destination_address?: string;
}

export interface AddressOnlyStats {
  total_payments: number;
  completed_payments: number;
  pending_payments: number;
  total_volume: string;
  total_fees_collected: string;
}

export interface AddressOnlyHealthStatus {
  database_healthy: boolean;
  monitoring_active: boolean;
  supported_currencies: string[];
}

export interface ListPaymentsRequest {
  page?: number;
  page_size?: number;
  mode?: 'checkout' | 'invoice';
  status?: PaymentStatus;
  crypto_type?: CryptoType;
  blockchain?: string;
  from_date?: string;
  to_date?: string;
  [key: string]: any;
}

export interface PaginationInfo {
  page: number;
  page_size: number;
  total_pages: number;
  total_count: number;
}

export interface ListPaymentsResponse {
  data: Payment[];
  pagination: PaginationInfo;
}

export interface CreateRefundRequest {
  payment_id: string;
  amount?: string;
  reason?: string;
}

export interface Refund {
  refund_id: string;
  payment_id: string;
  amount: string;
  amount_usd: string;
  status: 'pending' | 'completed' | 'failed';
  crypto_type?: CryptoType;
  target_address?: string;
  reason?: string;
  transaction_hash?: string;
  created_at: string;
  completed_at?: string;
}

export interface AnalyticsQuery {
  from_date?: string;
  to_date?: string;
  status?: string;
  blockchain?: string;
  format?: 'csv' | 'json' | 'xlsx';
}

export interface UnifiedSettingsRequest {
  webhook_url?: string;
  redirect_url?: string;
  webhook_format?: WebhookFormat;
  settlement_mode?: 'forwarding' | 'managed';
  customer_pays_fee?: boolean;
  fee_percentage?: number;
  ip_whitelist?: string[];
  sandbox_mode?: boolean;
  rotate_webhook_secret?: boolean;
  low_balance_threshold_usd?: string;
  low_balance_alerts_enabled?: boolean;
  auto_settlement_enabled?: boolean;
  webhook_signing_secret?: string;
}

export interface MerchantSettingsUpdateResponse {
  status: string;
  message: string;
  new_webhook_secret?: string;
}

export interface Merchant {
  merchant_id: string;
  email: string;
  business_name: string;
  status: 'pending_verification' | 'verified' | 'suspended';
  role?: MerchantRole;
  balance: {
    available_usd: string;
    pending_usd: string;
  };
  low_balance_alerts_enabled?: boolean;
  low_balance_threshold_usd?: string;
  created_at: string;
  verified_at?: string;
}

export interface MerchantReadiness {
  is_ready: boolean;
  missing_steps: string[];
  settlement_mode: string;
  sandbox_mode: boolean;
}

export interface WebhookPayload {
  event_type: string;
  payment_id: string;
  merchant_id: number;
  status: string;
  amount: string;
  crypto_type: string;
  transaction_hash?: string | null;
  customer_external_id?: string | null;
  timestamp: number;
  sandbox_mode: boolean;
}

export interface WebhookEvent {
  id: string;
  type: WebhookEventType;
  data: Payment | Refund;
  created_at: string;
  sandbox_mode?: boolean;
}

export interface TimeSeriesPoint {
  date: string;
  volume_usd: string;
  count: number;
}

export interface BlockchainStats {
  volume_usd: string;
  payment_count: number;
  average_value: string;
}

export interface Analytics {
  total_volume_usd: string;
  successful_payments: number;
  failed_payments: number;
  pending_payments: number;
  total_payments: number;
  total_fees_paid: string;
  average_transaction_value: string;
  by_blockchain: Record<string, BlockchainStats>;
  payment_trends: TimeSeriesPoint[];
}

export interface RequestOptions {
  timeout?: number;
  retries?: number;
  idempotencyKey?: string;
}

// Fee Toggle Types
export interface UpdateFeeSettingRequest {
  customer_pays_fee: boolean;
}

export interface FeeSettingResponse {
  customer_pays_fee: boolean;
  fee_percentage: number;
}

export interface UpdateFeeSettingResponse {
  success: boolean;
  customer_pays_fee: boolean;
  message: string;
}

// Wallet Management Types
export interface WalletConfig {
  id: number;
  merchant_id: number;
  crypto_type: CryptoType;
  network: string;
  address: string;
  wallet_mode?: string;
  sandbox_mode?: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MerchantWalletBalance {
  crypto_type: string;
  network: string;
  address: string;
  is_active: boolean;
  available_balance: string;
  available_usd?: string;
  reserved_balance: string;
  reserved_usd?: string;
  total_balance: string;
  total_usd?: string;
  balance_usd?: string; // Legacy compatibility
  transaction_count: number;
  total_volume_crypto: string;
  total_volume_usd?: string;
}

export interface GenerateWalletRequest {
  crypto_type: CryptoType;
  network?: string;
  is_active?: boolean;
}

export interface GeneratedWallet {
  crypto_type: string;
  address: string;
  network: string;
  is_active: boolean;
}

export interface GeneratedWalletResponse {
  wallet: GeneratedWallet;
  mode: string;
  message: string;
}


export interface ConfigureAddressRequest {
  crypto_type: CryptoType;
  address: string; // Changed from wallet_address to match backend and resource
}

export interface GasEstimate {
  crypto_type: CryptoType;
  estimated_gas_fee: string;
  gas_price: string;
  gas_limit: number;
}

export interface WithdrawalCapability {
  crypto_type: CryptoType;
  can_withdraw: boolean;
  reason?: string;
  gas_balance?: string;
  minimum_gas_required?: string;
}

// Withdrawal Types
export interface CreateWithdrawalRequest {
  crypto_type: CryptoType;
  amount: string;
  destination_address: string;
  pin: string;
}

export interface ProcessWithdrawalRequest {
  encryption_password: string;
}

export interface ApproveWithdrawalRequest {
  approved: boolean;
  rejection_reason?: string;
}

export interface Withdrawal {
  id?: number;
  merchant_id?: number;
  withdrawal_id: string;
  crypto_type: CryptoType;
  amount: string;
  amount_usd: string;
  destination_address: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REJECTED';
  fee: string;
  net_amount: string;
  transaction_hash?: string;
  rejection_reason?: string;
  requires_approval: boolean;
  approved_by?: number;
  approved_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ListWithdrawalsParams {
  limit?: number;
  offset?: number;
  status?: string;
  crypto_type?: CryptoType;
  [key: string]: any;
}

// Security Types
export interface SecurityEvent {
  event_id: string;
  event_type: string;
  severity: string; // 'low' | 'medium' | 'high' | 'critical'; - backend uses String but values match
  description: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface SecurityAlert {
  alert_id: string;
  alert_type: string;
  severity: string;
  message: string;
  acknowledged: boolean;
  acknowledged_at?: string;
  created_at: string;
}

export interface BalanceAlert {
  alert_id: string;
  crypto_type: string;
  current_balance: string;
  threshold: string;
  status: 'active' | 'resolved'; // Changed from resolved: bool to match monitoring logic
  resolved_at?: string;
  created_at: string;
}

export interface SecuritySettings {
  enable_notifications: boolean;
  alert_thresholds: {
    low_balance: string;
    failed_transactions: number;
  };
  ip_whitelist_enabled: boolean;
  two_factor_enabled: boolean;
}

export interface UpdateSecuritySettingsRequest {
  enable_notifications?: boolean;
  alert_thresholds?: {
    low_balance?: string;
    failed_transactions?: number;
  };
}

export interface SetLockRequest {
  locked: boolean;
  password?: string; // Required by backend for verification
}

export interface ListSecurityEventsParams {
  limit?: number;
  offset?: number;
  event_type?: string;
}

export interface ListSecurityAlertsParams {
  limit?: number;
  offset?: number;
  severity?: string;
}

export interface UpdatePasswordRequest {
  current_password: string;
  new_password: string;
}

// Balance Types
export interface BalanceEntry {
  crypto_type: string; // Changed to string for flexibility on some endpoints
  available_balance: string;
  available_usd: string;
  reserved_balance: string;
  reserved_usd: string;
  total_balance: string;
  total_usd: string;
  last_updated?: string;
}

export interface BalanceSummary {
  available_usd: string;
  reserved_usd: string;
  total_usd: string;
  balances: BalanceEntry[];
}

export type Balance = BalanceSummary; // The main balance endpoint now returns a summary

export interface NotificationActionResult {
  status: string;
  affected: number;
}

export interface BalanceTrendPoint {
  date: string;
  total_usd: string;
  balances: Record<string, string>; // crypto_type -> amount
}

export interface BalanceHistory {
  points: BalanceTrendPoint[];
}

export type TransactionCategory = 'ALL' | 'DEPOSIT' | 'WITHDRAWAL' | 'SWEEP' | 'REFUND' | string;

export interface ListUnifiedTransactionsParams {
  page?: number;
  page_size?: number;
  limit?: number;
  category?: TransactionCategory;
  crypto_type?: CryptoType | string;
  status?: string;
  from_date?: string;
  to_date?: string;
  [key: string]: any;
}

export interface UnifiedTransaction {
  type: 'payment' | 'refund' | 'withdrawal' | 'deposit' | 'sweep' | string;
  category?: 'deposit' | 'withdrawal' | 'sweep' | 'refund' | 'other' | string;
  id: string;
  crypto_amount: string;
  usd_amount: string;
  crypto_type: string;
  status: string;
  transaction_hash?: string | null;
  destination_address?: string | null;
  source_address?: string | null;
  fee?: string;
  description?: string | null;
  created_at: string;
}

export interface UnifiedTransactionsResponse {
  transactions: UnifiedTransaction[];
  pagination?: PaginationInfo;
}

export interface ListBalanceHistoryParams {
  limit?: number;
}

export interface AuditLog {
  id: number;
  merchant_id?: number;
  action_type: string;
  entity_type?: string;
  entity_id?: string;
  ip_address?: string;
  user_agent?: string;
  details?: Record<string, any>;
  created_at: string;
}

export interface ListAuditLogsParams {
  from?: string;
  to?: string;
  action_type?: string;
  limit?: number;
}

// Invoice Types
export interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: string;
  amount: string;
}

export interface CreateInvoiceRequest {
  customer_email?: string;
  customer_name?: string;
  items: InvoiceItem[];
  tax?: string;
  currency?: string;
  due_date?: string;
  notes?: string;
}

export interface Invoice {
  id: number;
  invoice_id: string;
  merchant_id: number;
  customer_email?: string;
  customer_name?: string;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  items: InvoiceItem[];
  subtotal: string;
  tax: string;
  total: string;
  currency: string;
  payment_id?: string;
  due_date?: string;
  notes?: string;
  created_at: string;
  paid_at?: string;
}

// Generic Types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

// Merchant Customer Types (Sub-Accounts)
export interface ListCustomersParams {
  limit?: number;
  offset?: number;
  search?: string;
  status?: string;
  [key: string]: any;
}

export interface CustomerSweepRequest {
  sweep_mode: 'ALL' | 'NATIVE_ONLY' | 'STABLE_ONLY' | 'SPECIFIC';
  crypto_types?: CryptoType[];
  amount?: string;
  pin?: string;
}

export interface MerchantCustomer {
  id: number;
  merchant_id: number;
  external_id: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  metadata?: any;
  is_active: boolean;
  status: string;
  status_reason?: string;
  can_withdraw: boolean;
  withdrawal_limit?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCustomerRequest {
  external_id: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  metadata?: any;
}

export interface ProvisionWalletRequest {
  networks: ('evm' | 'solana')[];
}

export interface BulkProvisionRequest {
  /** Array of customer external_ids to provision wallets for. Omit if using all_customers. */
  customer_ids?: string[];
  /** Set to true to provision wallets for ALL customers. Overrides customer_ids. */
  all_customers?: boolean;
}

export interface BulkProvisionResponse {
  count: number;
  message: string;
}

export interface CustomerBalance {
  id: number;
  customer_id: number;
  merchant_id: number;
  crypto_type: string;
  available_balance: string;
  available_balance_usd?: string; // Added to match backend
  locked_balance: string;
  locked_balance_usd?: string; // Added to match backend
  total_balance: string;
  total_balance_usd?: string;
  last_updated_at: string;
  sandbox_mode?: boolean;
}

export interface CustomerBalanceResponse {
  external_id: string;
  balances: CustomerBalance[];
}

export interface CustomerWallet {
  crypto_type: string;
  network: string;
  address: string;
  created_at?: string;
  sandbox_mode?: boolean;
}

export interface CustomerWalletsResponse {
  external_id: string;
  wallets: CustomerWallet[];
}

export interface WalletBalancesResponse {
  wallets: BalanceEntry[];
}

export interface CustomerTransaction {
  id: number;
  customer_id: number;
  merchant_id: number;
  type: string; // WITHDRAWAL, MERCHANT_PAYMENT, SWEEP
  crypto_type: string;
  amount: string;
  amount_usd: string;
  fee: string;
  status: string;
  destination_address?: string;
  transaction_hash?: string;
  reference_id?: string;
  description?: string;
  created_at: string;
  updated_at: string;
  sandbox_mode: boolean;
}

export interface CustomerStatusRequest {
  status: 'active' | 'flagged' | 'suspended' | 'blocked';
  reason?: string;
}

export interface CustomerPermissionsRequest {
  can_withdraw?: boolean;
  withdrawal_limit?: string;
}

export interface CustomerSummaryResponse {
  total_customers: number;
  active_customers: number;
  flagged_customers: number;
  recent_customers: number;
  total_balance_usd: number;
}

/**
 * Public Endpoint Types
 */
export interface SupportedCurrencyItem {
  crypto_type: string;
  network: string;
  icon_url?: string;
  confirmations: number;
  price_usd: number;
}

export interface SupportedCurrenciesResponse {
  currency_groups: Record<string, SupportedCurrencyItem[]>;
  description: string;
}

export interface PublicPaymentStatus {
  status: PaymentStatus;
  payment_id: string;
  link_id: string;
  amount_usd: string;
  crypto_type?: CryptoType;
  deposit_address?: string;
  amount_crypto?: string;
  expires_at: string;
  is_expired: boolean;
  redirect_url?: string;
  merchant_name?: string;
  merchant_logo_url?: string;
}

export interface PricingResponse {
  transaction_fee_percentage: string;
  daily_volume_limit_non_kyc_usd: string;
  supported_networks: number;
  supported_cryptocurrencies: string[];
  features: {
    instant_settlements: boolean;
    real_time_notifications: boolean;
    webhook_support: boolean;
    sandbox_testing: boolean;
    api_access: boolean;
    dashboard_analytics: boolean;
  };
  limits: {
    kyc_verified: {
      daily_volume_limit: string;
      transaction_limit: string;
    };
    non_kyc: {
      daily_volume_limit: string;
      transaction_limit: string;
    };
  };
}





/**
 * Notification Types
 */
export interface MerchantNotification {
  id: string;
  title: string;
  message: string;
  notification_type: string;
  event_type: string;
  is_read: boolean;
  sandbox_mode: boolean;
  created_at: string;
  expires_at?: string;
}

export interface NotificationListResponse {
  notifications: MerchantNotification[];
  total: number;
  unread_count: number;
}



/**
 * Customer Internal Payment Request
 */
export interface CustomerPayMerchantRequest {
  crypto_type: string;
  amount: string;
  reference_id?: string;
  description?: string;
}

/**
 * Balance History Entry
 */
export interface BalanceHistoryEntry {
  id: number;
  crypto_type: string;
  amount: string;
  type: string;
  status: string;
  reference_id?: string;
  created_at: string;
}

/**
 * Address-Only Fee Setting Types
 */
export interface AddressOnlyFeeSettingResponse {
  customer_pays_fee: boolean;
  description: string;
}

export interface UpdateAddressOnlyFeeSettingRequest {
  customer_pays_fee: boolean;
}

export interface GasCheckResponse {
  status: 'sufficient' | 'insufficient';
  message: string;
  can_withdraw: boolean;
}

export interface GasEstimatesResponse {
  networks: Record<string, {
    crypto_type: string;
    estimated_gas_fee: string;
    gas_price: string;
    gas_limit: number;
  }>;
  notes: string[];
}

export interface GasBalancesResponse {
  gas_balances: Array<{
    crypto_type: string;
    balance: string;
    balance_usd: string;
    is_sufficient: boolean;
  }>;
  total: number;
}

// ── Delora Cross-Chain Types ────────────────────────────────────────────────

export type CrossChainPaymentStatus =
  | 'quote_requested'
  | 'tx_submitted'
  | 'tx_confirmed'
  | 'bridge_pending'
  | 'bridge_complete'
  | 'completed'
  | 'failed'
  | 'expired';

export interface CrossChainQuoteRequest {
  link_id: string;
  sender_address: string;
  origin_chain_id: number;
  origin_currency: string;
}

export interface CrossChainQuoteResponse {
  quote_id: string;
  origin_chain_id: number;
  destination_chain_id: number;
  origin_currency: CurrencySummary;
  destination_currency: CurrencySummary;
  input_amount: string;
  input_amount_display: string;
  output_amount: string;
  output_amount_display: string;
  min_output_amount: string;
  fees: QuoteFeeBreakdown;
  estimated_time_sec?: number;
  calldata: CrossChainCalldata;
  gas?: CrossChainGasInfo;
  approval_address?: string;
  warnings: DeloraWarning[];
  expires_at: string;
  route?: AdvancedRouteSummary;
}

export interface CrossChainCalldata {
  to: string;
  value: string;
  data: string;
}

export interface CrossChainGasInfo {
  gas_price?: string;
  gas_limit?: string;
  max_fee_per_gas?: string;
  max_priority_fee_per_gas?: string;
}

export interface CurrencySummary {
  symbol: string;
  name: string;
  address: string;
  chain_id: number;
  chain_name: string;
  decimals: number;
}

export interface QuoteFeeBreakdown {
  delora_fee: string;
  delora_fee_usd: string;
  integrator_fee: string;
  integrator_fee_usd: string;
  gas_fee_estimate: string;
  gas_fee_estimate_usd: string;
  total_fee: string;
  total_fee_usd: string;
}

export interface DeloraWarning {
  code: string;
  message: string;
}

export interface AdvancedRouteSummary {
  route_id: string;
  adapter: string;
  is_multistep: boolean;
  steps_count: number;
}

export interface CrossChainRegisterRequest {
  quote_id: string;
  tx_hash: string;
  sender_address: string;
}

export interface CrossChainStatusResponse {
  payment_id: string;
  status: CrossChainPaymentStatus;
  origin_tx_hash?: string;
  destination_tx_hash?: string;
  bridge_scan_url?: string;
  confirmations?: number;
  estimated_completion_sec?: number;
}

export interface ChainSummary {
  chain_id: number;
  name: string;
  native_symbol: string;
  enabled: boolean;
}

export interface TokenSummary {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  chain_id: number;
}

export interface UnsweptAssetItem {
  crypto_type: string;
  currency: string;
  network: string;
  total_crypto_amount: string;
  total_usd_amount: string;
  wallet_count: number;
  target_master_address?: string;
  has_sufficient_gas: boolean;
}

export interface UnsweptAssetsSummaryResponse {
  assets: UnsweptAssetItem[];
  total_unswept_usd: string;
  total_wallets_count: number;
}

export interface BatchSweepRequest {
  sweep_scope: 'NETWORK_CURRENCY' | 'ALL';
  crypto_type?: string;
  pin?: string;
}

export interface BatchSweepResponse {
  status: string;
  swept_wallets_count: number;
  total_crypto_swept: string;
  total_usd_swept: string;
  swept_cryptos: string[];
  message: string;
}

// ── v2.8.0 Consolidated API Types ───────────────────────────────────────────

export interface UpdateCustomerRequest {
  status?: 'active' | 'flagged' | 'suspended' | 'blocked';
  reason?: string;
  can_withdraw?: boolean;
  withdrawal_limit?: string;
  deactivate?: boolean;
}

export interface UnifiedSweepRequest {
  /** Target a single customer sub-wallet; omit for a batch sweep across customers. */
  external_id?: string;
  /** Single-customer sweep mode (`ALL` | `NATIVE_ONLY` | `STABLE_ONLY` | `SPECIFIC`). */
  sweep_mode?: 'ALL' | 'NATIVE_ONLY' | 'STABLE_ONLY' | 'SPECIFIC';
  crypto_types?: string[];
  amount?: string;
  /** Batch sweep scope (`ALL` | `NETWORK_CURRENCY`). */
  sweep_scope?: 'NETWORK_CURRENCY' | 'ALL';
  /** Target crypto type when `sweep_scope` is `NETWORK_CURRENCY`. */
  crypto_type?: string;
  all_customers?: boolean;
  pin?: string;
}

export interface WithdrawalPreflightParams {
  crypto_type?: string;
  amount?: string;
}

export interface WithdrawalPreflightResponse {
  crypto_type?: string;
  can_withdraw?: boolean;
  wallet_ready?: boolean;
  gas_status?: 'sufficient' | 'insufficient' | 'unchecked' | 'unknown';
  gas_message?: string | null;
  gas_estimates?: Record<string, any> | null;
  notes?: string[];
}

export interface SodaxSwapConfig {
  enabled: boolean;
  sodax_protocol_fee_bps: number;
  partner_fee_bps: number;
  max_partner_fee_bps: number;
  max_slippage_bps: number;
  quote_ttl_secs: number;
  min_tx_usd: number;
  max_tx_usd: number;
  merchant_daily_limit_usd: number;
}

export interface SodaxQuoteRequest {
  source_crypto: string;
  dest_crypto: string;
  amount: string;
  partner_fee_bps?: number;
  slippage_bps?: number;
  idempotency_key?: string;
}

export interface SodaxQuoteResponse {
  swap_id: string;
  idempotency_key: string;
  source_chain: string;
  source_asset: string;
  source_address: string;
  source_amount: string;
  dest_chain: string;
  dest_asset: string;
  dest_address: string;
  quoted_dest_amount: string;
  min_dest_amount: string;
  sodax_protocol_fee_bps: number;
  partner_fee_bps: number;
  partner_fee_est_usd: string;
  oracle_reference_usd: string;
  oracle_deviation_bps: number;
  quote_expires_at: string;
  status: string;
}

export interface SodaxSwapRecord {
  swap_id: string;
  merchant_id: number;
  source_chain: string;
  source_asset: string;
  source_amount: string;
  dest_chain: string;
  dest_asset: string;
  dest_address: string;
  quoted_dest_amount: string;
  min_dest_amount: string;
  actual_dest_amount?: string | null;
  sodax_protocol_fee_bps: number;
  partner_fee_bps: number;
  partner_fee_est_usd: string;
  sodax_intent_id?: string | null;
  source_tx_hash?: string | null;
  dest_tx_hash?: string | null;
  status: string;
  failure_reason?: string | null;
  quote_expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface SodaxSwapsListParams {
  limit?: number;
  offset?: number;
}

export interface SodaxSwapsListResponse {
  swaps: SodaxSwapRecord[];
}


