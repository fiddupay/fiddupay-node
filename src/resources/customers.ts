import { HttpClient } from '../client';
import {
    MerchantCustomer,
    CreateCustomerRequest,
    ProvisionWalletRequest,
    BulkProvisionRequest,
    BulkProvisionResponse,
    CustomerBalanceResponse,
    CustomerSweepRequest,
    ListCustomersParams,
    RequestOptions,
    CustomerTransaction,
    CustomerStatusRequest,
    CustomerPermissionsRequest,
    CustomerWalletsResponse,
    CustomerWallet,
    CustomerPayMerchantRequest,
    CustomerSummaryResponse,
    UnsweptAssetsSummaryResponse,
    BatchSweepRequest,
    BatchSweepResponse,
    UpdateCustomerRequest,
    UnifiedSweepRequest
} from '../types';

/**
 * Customers Resource
 * 
 * Allows merchants to manage their platform users and provision unique
 * designated deposit wallets for them.
 */
export class Customers {
    constructor(private client: HttpClient) { }

    /**
     * Register a new customer in the gateway (auto-provisions designated wallets).
     */
    async register(data: CreateCustomerRequest, options?: RequestOptions): Promise<{ customer: MerchantCustomer; wallets: CustomerWallet[]; message: string }> {
        return this.client.post('/api/v1/merchants/customers', data, options);
    }

    /**
     * Create (register) a new customer. Alias of `register()` for Stripe-consistent ergonomics.
     */
    async create(data: CreateCustomerRequest, options?: RequestOptions): Promise<{ customer: MerchantCustomer; wallets: CustomerWallet[]; message: string }> {
        return this.register(data, options);
    }

    /**
     * Unified customer update: update status, permissions, withdrawal limits, or deactivate
     * in a single `PATCH /api/v1/merchants/customers/:external_id` call.
     */
    async update(externalId: string, data: UpdateCustomerRequest, options?: RequestOptions): Promise<{ customer?: MerchantCustomer; deactivated?: boolean; message: string }> {
        return this.client.patch(`/api/v1/merchants/customers/${externalId}`, data, options);
    }

    /**
     * Provision designated wallets for a customer.
     * You can request "evm" (covers ETH, BSC, Polygon, Arb) and/or "solana".
     */
    async createWallets(externalId: string, data: ProvisionWalletRequest, options?: RequestOptions): Promise<CustomerWalletsResponse & { message: string }> {
        return this.client.post(`/api/v1/merchants/customers/${externalId}/wallets`, data, options);
    }

    /**
     * Retrieve the provisioned designated wallets for a customer.
     */
    async getWallets(externalId: string, options?: RequestOptions): Promise<CustomerWalletsResponse> {
        return this.client.get(`/api/v1/merchants/customers/${externalId}/wallets`, options);
    }

    /**
     * Retrieve the current balances for a customer across all their designated wallets.
     */
    async getBalances(externalId: string, options?: RequestOptions): Promise<CustomerBalanceResponse> {
        return this.client.get(`/api/v1/merchants/customers/${externalId}/balances`, options);
    }

    /**
     * List all registered customers for the merchant with pagination.
     * Pass `include_summary: true` to include aggregate customer counts and balances in one call.
     */
    async list(params?: ListCustomersParams & { include_summary?: boolean }, options?: RequestOptions): Promise<{
        customers: MerchantCustomer[];
        total: number;
        has_more: boolean;
        limit: number;
        offset: number;
        summary?: CustomerSummaryResponse;
    }> {
        const queryParams = new URLSearchParams();

        if (params) {
            for (const [key, value] of Object.entries(params)) {
                if (value !== undefined && value !== null) {
                    queryParams.append(key, value.toString());
                }
            }
        }

        const query = queryParams.toString();
        const path = query ? `/api/v1/merchants/customers?${query}` : '/api/v1/merchants/customers';

        return this.client.get<{
            customers: MerchantCustomer[];
            total: number;
            has_more: boolean;
            limit: number;
            offset: number;
            summary?: CustomerSummaryResponse;
        }>(path, options);
    }

    /**
     * Unified sweep:
     * - 1-arg form `sweep({ external_id?, sweep_mode?, sweep_scope?, crypto_type?, all_customers? })`
     *   calls `POST /api/v1/merchants/sweeps` (handles both single-customer and batch sweeps).
     * - Legacy 2-arg form `sweep(externalId, data)` remains supported for backward compatibility.
     */
    async sweep(
        data: UnifiedSweepRequest,
        options?: RequestOptions
    ): Promise<{ sweeps?: { crypto_type: string; amount: string }[]; status?: string; swept_wallets_count?: number; message: string }>;
    async sweep(
        externalId: string,
        data: CustomerSweepRequest,
        options?: RequestOptions
    ): Promise<{ sweeps: { crypto_type: string; amount: string }[]; message: string }>;
    async sweep(
        externalIdOrData: string | UnifiedSweepRequest,
        dataOrOptions?: CustomerSweepRequest | RequestOptions,
        maybeOptions?: RequestOptions
    ): Promise<any> {
        if (typeof externalIdOrData === 'string') {
            return this.client.post(
                `/api/v1/merchants/customers/${externalIdOrData}/sweep`,
                dataOrOptions as CustomerSweepRequest,
                maybeOptions
            );
        }
        return this.client.post(
            '/api/v1/merchants/sweeps',
            externalIdOrData,
            dataOrOptions as RequestOptions | undefined
        );
    }

    /**
     * @deprecated Use `customers.update(externalId, { deactivate: true })` instead.
     */
    async deactivate(externalId: string, options?: RequestOptions): Promise<{ message: string }> {
        return this.client.post(`/api/v1/merchants/customers/${externalId}/deactivate`, {}, options);
    }

    /**
     * Get transaction history for a specific customer.
     */
    async getTransactions(externalId: string, params?: { limit?: number; offset?: number }, options?: RequestOptions): Promise<{
        transactions: CustomerTransaction[];
        total: number;
        limit: number;
        offset: number;
        external_id: string;
    }> {
        const queryParams = new URLSearchParams();

        if (params) {
            for (const [key, value] of Object.entries(params)) {
                if (value !== undefined && value !== null) {
                    queryParams.append(key, value.toString());
                }
            }
        }
        
        const path = `/api/v1/merchants/customers/${externalId}/transactions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
        return this.client.get<{
            transactions: CustomerTransaction[];
            total: number;
            limit: number;
            offset: number;
            external_id: string;
        }>(path, options);
    }

    /**
     * Update customer status (active, suspended, inactive).
     */
    async updateStatus(externalId: string, data: CustomerStatusRequest, options?: RequestOptions): Promise<{ message: string }> {
        return this.client.patch(`/api/v1/merchants/customers/${externalId}/status`, data, options);
    }

    /**
     * Update customer-specific permissions and limits.
     */
    async updatePermissions(externalId: string, data: CustomerPermissionsRequest, options?: RequestOptions): Promise<{ message: string }> {
        return this.client.patch(`/api/v1/merchants/customers/${externalId}/permissions`, data, options);
    }

    /**
     * Get the specific deposit address for a customer for a given cryptocurrency.
     * 
     * If the customer does not have an existing wallet linked to your merchant account
     * for the requested network, one will be **automatically provisioned** and returned.
     * Check `provisioned === true` to know if a new wallet was just created.
     */
    async getDepositAddress(
        externalId: string,
        cryptoType: string,
        options?: RequestOptions
    ): Promise<{ address: string; crypto_type: string; external_id: string; provisioned: boolean }> {
        const response = await this.client.get<{
            deposit_address: string;
            crypto_type: string;
            external_id: string;
            provisioned: boolean;
        }>(`/api/v1/merchants/customers/${externalId}/deposit-address/${cryptoType}`, options);
        return {
            address: response.deposit_address,
            crypto_type: response.crypto_type,
            external_id: response.external_id,
            provisioned: response.provisioned ?? false,
        };
    }


    /**
     * Initiate an internal payment from a customer's designated wallet balance to the merchant's master balance.
     * This is useful for charging users for services on your platform.
     */
    async payMerchant(externalId: string, data: CustomerPayMerchantRequest, options?: RequestOptions): Promise<{ transaction: any; message: string }> {
        return this.client.post(`/api/v1/merchants/customers/${externalId}/pay-merchant`, data, options);
    }

    /**
     * Bulk provision (or regenerate) wallets for multiple customers at once.
     * 
     * Pass `customer_ids` to target specific customers, or set `all_customers: true`
     * to provision wallets for every registered customer under this merchant.
     * 
     * Each customer receives one shared key per network family:
     * - 1 key for all EVM chains (ETH, BSC, Polygon, Arbitrum)
     * - 1 key for Solana
     * - 1 key for Bitcoin
     */
    async bulkProvision(data: BulkProvisionRequest, options?: RequestOptions): Promise<BulkProvisionResponse> {
        return this.client.post('/api/v1/merchants/customers/bulk-provision', data, options);
    }

    /**
     * Get aggregate summary of all customers for the merchant.
     * Includes total/active/flagged counts and total balance in USD.
     */
    async getSummary(options?: RequestOptions): Promise<CustomerSummaryResponse> {
        return this.client.get('/api/v1/merchants/customers/summary', options);
    }

    /**
     * Verify and repair wallets for all registered customers.
     * Checks if any customer is missing wallets for enabled networks,
     * and automatically provisions them to prevent loss of funds.
     */
    async verifyAndRepairWallets(options?: RequestOptions): Promise<{
        status: string;
        checked_customers: number;
        repaired_wallets: number;
    }> {
        return this.client.post('/api/v1/merchants/customers/verify-wallets', {}, options);
    }

    /**
     * Look up a specific wallet address to see if it belongs to any customer (active or historical).
     */
    async lookupAddress(address: string, options?: RequestOptions): Promise<{
        found: boolean;
        status: 'ACTIVE' | 'HISTORICAL';
        customer: {
            id: number;
            external_id: string;
            email: string;
        };
        wallet: {
            address: string;
            crypto_type: string;
            network: string;
            sandbox_mode: boolean;
            reason?: string;
            created_at: string;
        };
    }> {
        return this.client.get(`/api/v1/merchants/customers/lookup-address/${address}`, options);
    }

    /**
     * Perform a wallet audit of all customer wallets (both active and historical).
     */
    async auditWallets(options?: RequestOptions): Promise<{
        active: Array<{
            external_id: string;
            email: string;
            address: string;
            crypto_type: string;
            network: string;
            sandbox_mode: boolean;
            status: string;
            created_at: string;
        }>;
        historical: Array<{
            external_id: string;
            email: string;
            address: string;
            crypto_type: string;
            network: string;
            sandbox_mode: boolean;
            status: string;
            reason: string;
            created_at: string;
        }>;
    }> {
        return this.client.get('/api/v1/merchants/customers/wallets-audit', options);
    }

    /**
     * Get aggregate summary of all unswept customer on-chain funds categorized by currency and network.
     */
    async getUnsweptAssetsSummary(options?: RequestOptions): Promise<UnsweptAssetsSummaryResponse> {
        return this.client.get('/api/v1/merchants/sweeps/summary', options);
    }

    /**
     * Initiate a single-click batch on-chain sweep for a specific currency/network or across all customer deposit wallets.
     */
    async batchSweep(data: BatchSweepRequest, options?: RequestOptions): Promise<BatchSweepResponse> {
        return this.client.post('/api/v1/merchants/sweeps/batch', data, options);
    }
}

