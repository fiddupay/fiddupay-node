import { HttpClient } from '../client';
import {
  RequestOptions,
  WalletBalancesResponse,
  WalletConfig,
  GeneratedWalletResponse,
  GasCheckResponse,
  GasEstimatesResponse,
  WithdrawalCapability,
  SodaxSwapConfig,
  SodaxQuoteRequest,
  SodaxQuoteResponse,
  SodaxSwapRecord,
  SodaxSwapsListParams,
  SodaxSwapsListResponse,
} from '../types';

export class Wallets {
  constructor(private client: HttpClient) { }

  /**
   * Get wallet configurations
   */
  async getConfigurations(options?: RequestOptions): Promise<WalletConfig[]> {
    return this.client.request<WalletConfig[]>('GET', '/api/v1/merchants/wallets');
  }

  /**
   * Get actual wallet balances and volume statistics
   * @param params Optional parameters like exclude_stats to speed up the query
   */
  async getBalances(params?: { exclude_stats?: boolean }, options?: RequestOptions): Promise<WalletBalancesResponse> {
    const query = params?.exclude_stats ? '?exclude_stats=true' : '';
    return this.client.get<WalletBalancesResponse>(`/api/v1/merchants/wallets/balances${query}`, options);
  }

  /**
   * Unified wallet setup (address or generate)
   */
  async setup(data: {
    crypto_type: string;
    mode: 'address' | 'generate';
    address?: string;
    is_active?: boolean;
  }, options?: RequestOptions): Promise<GeneratedWalletResponse> {
    return this.client.request<GeneratedWalletResponse>('POST', '/api/v1/merchants/wallets', data);
  }

  /**
   * Generate a new wallet for a cryptocurrency
   * @deprecated Use setup with mode 'generate' instead
   */
  async generate(data: { crypto_type: string }, options?: RequestOptions): Promise<GeneratedWalletResponse> {
    return this.setup({ crypto_type: data.crypto_type, mode: 'generate' }, options);
  }


  /**
   * Configure a wallet with just an address (no private key)
   * @deprecated Use setup with mode 'address' instead
   */
  async configureAddress(data: {
    crypto_type: string;
    address: string;
    is_active?: boolean;
  }, options?: RequestOptions): Promise<GeneratedWalletResponse> {
    return this.setup({ crypto_type: data.crypto_type, mode: 'address', address: data.address, is_active: data.is_active }, options);
  }


  /**
   * Get gas estimates
   */
  async getGasEstimates(options?: RequestOptions): Promise<GasEstimatesResponse> {
    return this.client.request<GasEstimatesResponse>('GET', '/api/v1/merchants/wallets/gas-estimates');
  }

  /**
   * Check gas requirements (alias for gasCheck with parameters)
   */
  async checkGasRequirements(params: {
    crypto_type: string;
    amount: number;
  }, options?: RequestOptions): Promise<GasCheckResponse> {
    const queryParams = new URLSearchParams();
    queryParams.append('crypto_type', params.crypto_type);
    queryParams.append('amount', params.amount.toString());

    return this.client.request<GasCheckResponse>('GET', `/api/v1/merchants/wallets/gas-check?${queryParams.toString()}`);
  }

  /**
   * Check withdrawal capability for crypto type
   */
  async checkWithdrawalCapability(cryptoType: string, options?: RequestOptions): Promise<WithdrawalCapability> {
    return this.client.request<WithdrawalCapability>('GET', `/api/v1/merchants/wallets/withdrawal-capability/${cryptoType}`);
  }

  /**
   * Revoke/Remove wallet configuration
   */
  async revoke(cryptoType: string, options?: RequestOptions): Promise<{ success: boolean; message: string }> {
    return this.client.request<{ success: boolean; message: string }>('DELETE', `/api/v1/merchants/wallets/${cryptoType}`);
  }

  // ============================================================================
  // SODAX Cross-Chain Master Wallet Sweeps
  // ============================================================================

  /**
   * Retrieve public-safe SODAX cross-chain swap fee & USD guardrail configuration
   */
  async getSodaxConfig(options?: RequestOptions): Promise<SodaxSwapConfig> {
    return this.client.get<SodaxSwapConfig>('/api/v1/merchants/wallets/sodax/config', options);
  }

  /**
   * Request a verified cross-chain sweep quote pinned to the merchant's active Master Wallet
   */
  async createSodaxQuote(
    data: SodaxQuoteRequest,
    options?: RequestOptions
  ): Promise<SodaxQuoteResponse> {
    return this.client.post<SodaxQuoteResponse>('/api/v1/merchants/wallets/sodax/quote', data, options);
  }

  /**
   * Submit a broadcast source-chain transaction hash for a verified SODAX swap quote
   */
  async submitSodaxTx(
    swapId: string,
    sourceTxHash: string,
    options?: RequestOptions
  ): Promise<SodaxSwapRecord> {
    return this.client.post<SodaxSwapRecord>(
      `/api/v1/merchants/wallets/sodax/${encodeURIComponent(swapId)}/submit-tx`,
      { source_tx_hash: sourceTxHash },
      options
    );
  }

  /**
   * List SODAX cross-chain swaps for the authenticated merchant
   */
  async listSodaxSwaps(
    params?: SodaxSwapsListParams,
    options?: RequestOptions
  ): Promise<SodaxSwapsListResponse> {
    const query = new URLSearchParams();
    if (params?.limit !== undefined) query.append('limit', String(params.limit));
    if (params?.offset !== undefined) query.append('offset', String(params.offset));
    const qs = query.toString();
    return this.client.get<SodaxSwapsListResponse>(
      `/api/v1/merchants/wallets/sodax/swaps${qs ? `?${qs}` : ''}`,
      options
    );
  }

  /**
   * Fetch status and settlement lineage for a single SODAX cross-chain swap
   */
  async getSodaxSwap(swapId: string, options?: RequestOptions): Promise<SodaxSwapRecord> {
    return this.client.get<SodaxSwapRecord>(
      `/api/v1/merchants/wallets/sodax/swaps/${encodeURIComponent(swapId)}`,
      options
    );
  }
}
