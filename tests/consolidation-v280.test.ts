import axios from 'axios';
import { FidduPayClient } from '../src';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('v2.8.0 Consolidated 6-Resource API & Backward Compatibility', () => {
  let client: FidduPayClient;
  let mockAxiosInstance: any;

  beforeEach(() => {
    mockAxiosInstance = {
      request: jest.fn().mockResolvedValue({ data: { ok: true } }),
      get: jest.fn().mockResolvedValue({ data: { ok: true } }),
      post: jest.fn().mockResolvedValue({ data: { ok: true } }),
      put: jest.fn().mockResolvedValue({ data: { ok: true } }),
      patch: jest.fn().mockResolvedValue({ data: { ok: true } }),
      delete: jest.fn().mockResolvedValue({ data: { ok: true } }),
      interceptors: {
        request: { use: jest.fn() },
        response: { use: jest.fn() },
      },
    };
    mockedAxios.create.mockReturnValue(mockAxiosInstance);
    client = new FidduPayClient({ apiKey: 'sk_test_1234567890' });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('2-Tier Namespace Structure', () => {
    it('exposes the 6 core integration resources plus ops and account namespaces', () => {
      // Tier 1: 6 Core Resources
      expect(client.payments).toBeDefined();
      expect(client.customers).toBeDefined();
      expect(client.withdrawals).toBeDefined();
      expect(client.refunds).toBeDefined();
      expect(client.webhooks).toBeDefined();
      expect(client.balances).toBeDefined();

      // Tier 2: Separated Namespaces
      expect(client.ops.wallets).toBe(client.wallets);
      expect(client.ops.analytics).toBe(client.analytics);
      expect(client.ops.auditLogs).toBe(client.auditLogs);
      expect(client.ops.websockets).toBe(client.websockets);
      expect(client.ops.crossChain).toBe(client.crossChain);
      expect(client.ops.addressOnly).toBe(client.addressOnly);

      expect(client.account.merchants).toBe(client.merchants);
      expect(client.account.security).toBe(client.security);
      expect(client.account.notifications).toBe(client.notifications);
      expect(client.account.contact).toBe(client.contact);
      expect(client.account.public).toBe(client.public);
    });
  });

  describe('Unified Payments (checkout | invoice | address_only)', () => {
    it('creates an invoice payment via payments.create({ mode: "invoice" })', async () => {
      await client.payments.create({
        mode: 'invoice',
        amount_usd: '120.00',
        customer_name: 'Alice',
        customer_email: 'alice@example.com',
      });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: '/api/v1/merchants/payments',
          data: expect.objectContaining({ mode: 'invoice', amount_usd: '120.00' }),
        })
      );
    });

    it('creates an address-only payment via payments.create({ mode: "address_only" })', async () => {
      await client.payments.create({
        mode: 'address_only',
        crypto_type: 'ETH',
        requested_amount: '0.5',
        merchant_address: '0x1234567890abcdef1234567890abcdef12345678',
      });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: '/api/v1/merchants/payments',
          data: expect.objectContaining({
            mode: 'address_only',
            crypto_type: 'ETH',
            requested_amount: '0.5',
          }),
        })
      );
    });

    it('lists invoices via payments.list({ mode: "invoice" })', async () => {
      await client.payments.list({ mode: 'invoice', page: 1 });
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          url: '/api/v1/merchants/payments?mode=invoice&page=1',
        })
      );
    });

    it('fetches cross-chain quote via payments.getCrossChainQuote()', async () => {
      await client.payments.getCrossChainQuote({
        link_id: 'lnk_123',
        sender_address: '0xabc',
        origin_chain_id: 137,
        origin_currency: 'USDC',
      });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          url: '/api/v1/payments/cross-chain-quote?link_id=lnk_123&sender_address=0xabc&origin_chain_id=137&origin_currency=USDC',
        })
      );
    });
  });

  describe('Unified Customers & Sweeps', () => {
    it('supports customers.create() as alias of register()', async () => {
      await client.customers.create({ external_id: 'cust_1', email: 'c1@example.com' });
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: '/api/v1/merchants/customers',
          data: { external_id: 'cust_1', email: 'c1@example.com' },
        })
      );
    });

    it('updates status, permissions, or deactivation via PATCH /customers/:external_id', async () => {
      await client.customers.update('cust_1', {
        status: 'active',
        can_withdraw: true,
        withdrawal_limit: '5000.00',
      });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'PATCH',
          url: '/api/v1/merchants/customers/cust_1',
          data: { status: 'active', can_withdraw: true, withdrawal_limit: '5000.00' },
        })
      );
    });

    it('supports include_summary=true on customers.list()', async () => {
      await client.customers.list({ include_summary: true, limit: 20 });
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          url: '/api/v1/merchants/customers?include_summary=true&limit=20',
        })
      );
    });

    it('supports unified 1-arg customers.sweep() calling POST /merchants/sweeps', async () => {
      await client.customers.sweep({ external_id: 'cust_1', sweep_mode: 'ALL' });
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: '/api/v1/merchants/sweeps',
          data: { external_id: 'cust_1', sweep_mode: 'ALL' },
        })
      );
    });

    it('preserves legacy 2-arg customers.sweep(externalId, data)', async () => {
      await client.customers.sweep('cust_1', { sweep_mode: 'STABLE_ONLY' });
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: '/api/v1/merchants/customers/cust_1/sweep',
          data: { sweep_mode: 'STABLE_ONLY' },
        })
      );
    });
  });

  describe('Unified Withdrawals Preflight & Balances', () => {
    it('calls GET /merchants/withdrawals/preflight with query params', async () => {
      await client.withdrawals.preflight({ crypto_type: 'USDT_BEP20', amount: '250' });
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          url: '/api/v1/merchants/withdrawals/preflight?crypto_type=USDT_BEP20&amount=250',
        })
      );
    });

    it('supports withdrawals.retrieve() as alias of get()', async () => {
      await client.withdrawals.retrieve('wd_99');
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          url: '/api/v1/merchants/withdrawals/wd_99',
        })
      );
    });

    it('exposes listTransactions, listCurrencies, getSettings, updateSettings on balances', async () => {
      await client.balances.listTransactions({ category: 'DEPOSIT', page: 1 });
      await client.balances.listCurrencies();
      await client.balances.getSettings();
      await client.balances.updateSettings({ webhook_url: 'https://example.com/hook' });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'GET',
          url: '/api/v1/merchants/transactions?category=DEPOSIT&page=1',
        })
      );
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({ method: 'GET', url: '/api/v1/merchants/currencies' })
      );
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({ method: 'GET', url: '/api/v1/merchants/settings' })
      );
      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'PATCH',
          url: '/api/v1/merchants/settings',
          data: { webhook_url: 'https://example.com/hook' },
        })
      );
    });
  });
});
