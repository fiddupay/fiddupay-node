import { HttpClient } from '../client';
import {
  Balance,
  BalanceHistory,
  AuditLog,
  ListAuditLogsParams,
  ListBalanceHistoryParams,
  SupportedCurrenciesResponse,
  ListUnifiedTransactionsParams,
  UnifiedTransactionsResponse,
  RequestOptions
} from '../types';

export class Balances {
  constructor(private client: HttpClient) { }

  /**
   * Get current balance
   */
  async get(): Promise<Balance> {
    return this.client.request<Balance>('GET', '/api/v1/merchants/balance');
  }

  /**
   * Get balance history
   */
  async getHistory(params?: ListBalanceHistoryParams): Promise<BalanceHistory> {
    const queryParams = new URLSearchParams();

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      }
    }

    const url = `/api/v1/merchants/balance/history${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.client.request<BalanceHistory>('GET', url);
  }

  /**
   * List unified merchant transactions (payments, withdrawals, refunds, sweeps).
   */
  async listTransactions(
    params?: ListUnifiedTransactionsParams,
    options?: RequestOptions
  ): Promise<UnifiedTransactionsResponse> {
    const queryParams = new URLSearchParams();
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      }
    }
    const qs = queryParams.toString();
    return this.client.get<UnifiedTransactionsResponse>(
      `/api/v1/merchants/transactions${qs ? `?${qs}` : ''}`,
      options
    );
  }

  /**
   * List enabled cryptocurrencies for this merchant account.
   */
  async listCurrencies(options?: RequestOptions): Promise<SupportedCurrenciesResponse> {
    return this.client.get<SupportedCurrenciesResponse>('/api/v1/merchants/currencies', options);
  }

  /**
   * Get consolidated merchant settings (webhook URL, fee payer, settlement mode, IP whitelist).
   */
  async getSettings(options?: RequestOptions): Promise<Record<string, any>> {
    return this.client.get<Record<string, any>>('/api/v1/merchants/settings', options);
  }

  /**
   * Update consolidated merchant settings (webhook URL, fee payer, settlement mode, IP whitelist).
   */
  async updateSettings(
    data: Record<string, any>,
    options?: RequestOptions
  ): Promise<Record<string, any>> {
    return this.client.patch<Record<string, any>>('/api/v1/merchants/settings', data, options);
  }
}

export class AuditLogs {
  constructor(private client: HttpClient) { }

  /**
   * Get audit logs
   */
  async list(params?: ListAuditLogsParams): Promise<AuditLog[]> {
    const queryParams = new URLSearchParams();

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      }
    }

    const url = `/api/v1/merchants/audit-logs${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.client.request<AuditLog[]>('GET', url);
  }
}
