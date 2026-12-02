import axios from 'axios';
import { FidduPayClient } from '../src';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('v2.8.1 SODAX Cross-Chain Master Wallet Sweep SDK Methods', () => {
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

  it('fetches SODAX config via wallets.getSodaxConfig()', async () => {
    await client.wallets.getSodaxConfig();
    expect(mockAxiosInstance.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: '/api/v1/merchants/wallets/sodax/config',
      })
    );
  });

  it('requests a verified SODAX quote via wallets.createSodaxQuote()', async () => {
    await client.ops.wallets.createSodaxQuote({
      source_crypto: 'ETH',
      dest_crypto: 'USDT_SPL',
      amount: '0.25',
      slippage_bps: 50,
    });
    expect(mockAxiosInstance.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        url: '/api/v1/merchants/wallets/sodax/quote',
        data: expect.objectContaining({
          source_crypto: 'ETH',
          dest_crypto: 'USDT_SPL',
          amount: '0.25',
          slippage_bps: 50,
        }),
      })
    );
  });

  it('submits a source tx hash via wallets.submitSodaxTx()', async () => {
    await client.wallets.submitSodaxTx('sdx_abc123', '0xdeadbeef');
    expect(mockAxiosInstance.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        url: '/api/v1/merchants/wallets/sodax/sdx_abc123/submit-tx',
        data: { source_tx_hash: '0xdeadbeef' },
      })
    );
  });

  it('lists SODAX swaps with pagination via wallets.listSodaxSwaps()', async () => {
    await client.wallets.listSodaxSwaps({ limit: 20, offset: 40 });
    expect(mockAxiosInstance.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: '/api/v1/merchants/wallets/sodax/swaps?limit=20&offset=40',
      })
    );
  });

  it('fetches a single SODAX swap via wallets.getSodaxSwap()', async () => {
    await client.wallets.getSodaxSwap('sdx_abc123');
    expect(mockAxiosInstance.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: '/api/v1/merchants/wallets/sodax/swaps/sdx_abc123',
      })
    );
  });
});
