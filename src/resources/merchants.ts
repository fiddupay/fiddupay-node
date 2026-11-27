import { HttpClient } from '../client';
import {
  AuditLog,
  Balance,
  BalanceHistory,
  ConfirmTotpSetupRequest,
  ExecutePayTransferRequest,
  ExecutePayTransferResponse,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  Merchant,
  MerchantProfile,
  MerchantReadiness,
  MerchantRegistrationRequest,
  MerchantSettingsUpdateResponse,
  PricingResponse,
  RequestOptions,
  ResendLoginOtpRequest,
  ResendVerificationRequest,
  ResetPasswordRequest,
  StartTotpSetupRequest,
  SupportedCurrenciesResponse,
  SystemStatus,
  TotpSetupResponse,
  UnifiedSettingsRequest,
  VerifyLoginOtpRequest,
  VerifyLoginTotpRequest,
} from '../types';

export class Merchants {
  constructor(private client: HttpClient) {}

  /**
   * Register new merchant
   */
  async register(
    data: MerchantRegistrationRequest,
    options?: RequestOptions
  ): Promise<LoginResponse> {
    if (options) {
      return this.client.request('POST', '/api/v1/merchants/register', data, options);
    }
    return this.client.request('POST', '/api/v1/merchants/register', data);
  }

  /**
   * Login merchant (public endpoint - no auth required).
   * May return an authenticated session or a multi-factor challenge (`otp_required`, `totp_required`, or `setup_required`).
   */
  async login(data: LoginRequest, options?: RequestOptions): Promise<LoginResponse> {
    return this.client.request('POST', '/api/v1/merchants/login', data, options);
  }

  /**
   * Verify emailed 6-digit login OTP code
   */
  async verifyLoginOtp(data: VerifyLoginOtpRequest, options?: RequestOptions): Promise<LoginResponse> {
    return this.client.request('POST', '/api/v1/merchants/login/verify-otp', data, options);
  }

  /**
   * Resend login OTP code for an active challenge
   */
  async resendLoginOtp(
    data: ResendLoginOtpRequest,
    options?: RequestOptions
  ): Promise<{ challenge_id?: string; expires_in?: number; message: string }> {
    return this.client.request('POST', '/api/v1/merchants/login/resend-otp', data, options);
  }

  /**
   * Verify 6-digit authenticator (TOTP) code during login
   */
  async verifyLoginTotp(data: VerifyLoginTotpRequest, options?: RequestOptions): Promise<LoginResponse> {
    return this.client.request('POST', '/api/v1/merchants/login/verify-totp', data, options);
  }

  /**
   * Start mandatory authenticator (TOTP) setup during login
   */
  async startTotpSetup(
    data: StartTotpSetupRequest,
    options?: RequestOptions
  ): Promise<TotpSetupResponse> {
    return this.client.request('POST', '/api/v1/merchants/login/setup-2fa', data, options);
  }

  /**
   * Confirm authenticator (TOTP) setup with a 6-digit code and complete login
   */
  async confirmTotpSetup(
    data: ConfirmTotpSetupRequest,
    options?: RequestOptions
  ): Promise<LoginResponse> {
    return this.client.request('POST', '/api/v1/merchants/login/setup-2fa/confirm', data, options);
  }

  /**
   * Request a single-use password reset link via email (public endpoint)
   */
  async requestPasswordReset(
    data: ForgotPasswordRequest,
    options?: RequestOptions
  ): Promise<{ message: string }> {
    return this.client.request('POST', '/api/v1/merchants/forgot-password', data, options);
  }

  /**
   * Reset merchant password using a single-use reset token (public endpoint)
   */
  async resetPassword(
    data: ResetPasswordRequest,
    options?: RequestOptions
  ): Promise<{ message: string }> {
    return this.client.request('POST', '/api/v1/merchants/reset-password', data, options);
  }

  /**
   * Resend account email verification link (public endpoint)
   */
  async resendVerificationEmail(
    data: ResendVerificationRequest,
    options?: RequestOptions
  ): Promise<{ message: string }> {
    return this.client.request('POST', '/api/v1/merchants/resend-verification', data, options);
  }

  /**
   * Logout merchant
   */
  async logout(options?: RequestOptions): Promise<{ message: string }> {
    return this.client.request('POST', '/api/v1/merchants/logout', {}, options);
  }

  /**
   * Get current merchant profile
   */
  async retrieve(options?: RequestOptions): Promise<MerchantProfile> {
    const response = await this.client.request<{ user: MerchantProfile }>('GET', '/api/v1/merchants/profile');
    return response.user;
  }

  /**
   * Get merchant readiness status (Checks KYC, wallet setup, etc.)
   */
  async getReadiness(options?: RequestOptions): Promise<MerchantReadiness> {
    return this.client.get('/api/v1/merchants/status', options);
  }

  /**
   * Get merchant readiness status (legacy)
   * @deprecated Use getReadiness() instead
   */
  async getStatus(options?: RequestOptions): Promise<MerchantReadiness> {
    return this.getReadiness(options);
  }

  async switchEnvironment(data: {
    environment: 'sandbox' | 'production'
  }, options?: RequestOptions): Promise<{ message: string; environment: string }> {
    const requestData = { to_live: data.environment === 'production' };
    return this.client.request('POST', '/api/v1/merchants/environment/switch', requestData);
  }

  /**
   * Claim a unique merchant username (PayID)
   */
  async claimUsername(username: string, options?: RequestOptions): Promise<{ status: string; message: string }> {
      return this.client.post('/api/v1/merchants/claim-username', { username }, options);
  }

  /**
   * Get enabled currencies for the authenticated merchant
   */
  async getCurrencies(options?: RequestOptions): Promise<SupportedCurrenciesResponse> {
    return this.client.get<SupportedCurrenciesResponse>('/api/v1/merchants/currencies', options);
  }

  /**
   * Execute an ecosystem Pay transfer to another merchant by email, @username, or PayID
   */
  async executePayTransfer(
    data: ExecutePayTransferRequest,
    options?: RequestOptions
  ): Promise<ExecutePayTransferResponse> {
    return this.client.post<ExecutePayTransferResponse>('/api/v1/merchants/pay/execute', data, options);
  }

  async updateKycDraft(data: Record<string, any>, options?: RequestOptions): Promise<{ status: string; message: string }> {
      return this.client.post('/api/v1/merchants/kyc-draft', data, options);
  }

  /**
   * Generate new API key
   */
  async generateApiKey(data?: {
    environment?: 'sandbox' | 'production'
  }, options?: RequestOptions): Promise<{ api_key: string; environment: string }> {
    const requestData = data ? { is_live: data.environment === 'production' } : { is_live: false };
    return this.client.request('POST', '/api/v1/merchants/api-keys/generate', requestData);
  }

  /**
   * Rotate existing API key
   */
  async rotateApiKey(data?: {
    environment?: 'sandbox' | 'production'
  }, options?: RequestOptions): Promise<{ api_key: string }> {
    const requestData = data ? { is_live: data.environment === 'production' } : { is_live: false };
    return this.client.request('POST', '/api/v1/merchants/api-keys/rotate', requestData);
  }

  /**
   * Get current fee setting
   */
  async getFeeSetting(options?: RequestOptions): Promise<{ fee_percentage: number; customer_pays_fee: boolean }> {
    return this.client.request('GET', '/api/v1/merchants/fee-setting');
  }


  /**
   * Update global merchant settings (Unified)
   */
  async updateSettings(data: UnifiedSettingsRequest, options?: RequestOptions): Promise<MerchantSettingsUpdateResponse> {
    return this.client.request('PATCH', '/api/v1/merchants/settings', data);
  }

  /**
   * Get global merchant settings
   */
  async getSettings(options?: RequestOptions): Promise<UnifiedSettingsRequest> {
    return this.client.request<UnifiedSettingsRequest>('GET', '/api/v1/merchants/settings');
  }

  /**
   * Send a test webhook
   */
  async sendTestWebhook(options?: RequestOptions): Promise<{ status: string; message: string }> {
    return this.client.request('POST', '/api/v1/merchants/webhook/test');
  }
  
  /**
   * Get IP whitelist for the merchant
   */
  async getIpWhitelist(options?: RequestOptions): Promise<{ ip_whitelist: string[] }> {
    return this.client.request('GET', '/api/v1/merchants/ip-whitelist');
  }

  /**
   * Get merchant balance
   */
  async getBalance(options?: RequestOptions): Promise<Balance> {
    return this.client.request<Balance>('GET', '/api/v1/merchants/balance');
  }

  /**
   * Get audit logs for the merchant
   */
  async getAuditLogs(params?: {
    limit?: number;
    action_type?: string;
    from?: string;
    to?: string;
  }, options?: RequestOptions): Promise<AuditLog[]> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.action_type) queryParams.append('action_type', params.action_type);
    if (params?.from) queryParams.append('from', params.from);
    if (params?.to) queryParams.append('to', params.to);

    const query = queryParams.toString();
    const path = query ? `/api/v1/merchants/audit-logs?${query}` : '/api/v1/merchants/audit-logs';
    return this.client.request('GET', path);
  }

  /**
   * Get balance history for the merchant
   */
  async getBalanceHistory(params?: {
    limit?: number;
  }, options?: RequestOptions): Promise<BalanceHistory> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const query = queryParams.toString();
    const path = query ? `/api/v1/merchants/balance/history?${query}` : '/api/v1/merchants/balance/history';
    return this.client.request('GET', path);
  }

  // ============================================================================
  // Public Endpoints (no auth required)
  // ============================================================================

  /**
   * Get supported currencies (public endpoint)
   */
  async getSupportedCurrencies(merchantId?: number): Promise<SupportedCurrenciesResponse> {
    const query = merchantId ? `?merchant_id=${merchantId}` : '';
    return this.client.request<SupportedCurrenciesResponse>('GET', `/api/v1/currencies/supported${query}`);
  }

  /**
   * Get pricing information (public endpoint)
   */
  async getPricing(): Promise<PricingResponse> {
    return this.client.request<PricingResponse>('GET', '/api/v1/pricing');
  }

  /**
   * Get system status (public endpoint)
   */
  async getSystemStatus(): Promise<SystemStatus> {
    return this.client.request<SystemStatus>('GET', '/api/v1/status');
  }
}
