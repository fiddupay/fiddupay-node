/**
 * Backend v2.7.0 Alignment — Auth MFA/OTP/TOTP, Password Reset, Devices & Unified Transactions Tests
 */

import FidduPay from '../src';
import { HttpClient } from '../src/client';
import { FidduPayAPIError } from '../src/errors';

function buildClient() {
  return new FidduPay({ apiKey: 'sk_sandbox_v270_tests' });
}

describe('v2.7.0 Auth, Devices & Unified Transactions', () => {
  let client: FidduPay;

  beforeEach(() => {
    client = buildClient();
  });

  it('exposes all v2.7.0 auth flow methods on merchants resource', () => {
    expect(typeof client.merchants.verifyLoginOtp).toBe('function');
    expect(typeof client.merchants.resendLoginOtp).toBe('function');
    expect(typeof client.merchants.verifyLoginTotp).toBe('function');
    expect(typeof client.merchants.startTotpSetup).toBe('function');
    expect(typeof client.merchants.confirmTotpSetup).toBe('function');
    expect(typeof client.merchants.requestPasswordReset).toBe('function');
    expect(typeof client.merchants.resetPassword).toBe('function');
    expect(typeof client.merchants.resendVerificationEmail).toBe('function');
  });

  it('exposes device management methods on security resource', () => {
    expect(typeof client.security.listDevices).toBe('function');
    expect(typeof client.security.revokeDevice).toBe('function');
  });

  it('routes OTP/TOTP/reset/verification methods to exact v2.7.0 backend endpoints', async () => {
    const reqSpy = jest
      .spyOn((client.merchants as any).client, 'request')
      .mockResolvedValue({ message: 'ok' } as any);

    await client.merchants.verifyLoginOtp({ challenge_id: 'ch_1', code: '123456', remember_me: true });
    expect(reqSpy).toHaveBeenCalledWith(
      'POST',
      '/api/v1/merchants/login/verify-otp',
      { challenge_id: 'ch_1', code: '123456', remember_me: true },
      undefined
    );

    await client.merchants.resendLoginOtp({ challenge_id: 'ch_1' });
    expect(reqSpy).toHaveBeenCalledWith(
      'POST',
      '/api/v1/merchants/login/resend-otp',
      { challenge_id: 'ch_1' },
      undefined
    );

    await client.merchants.verifyLoginTotp({ challenge_id: 'ch_1', code: '654321' });
    expect(reqSpy).toHaveBeenCalledWith(
      'POST',
      '/api/v1/merchants/login/verify-totp',
      { challenge_id: 'ch_1', code: '654321' },
      undefined
    );

    await client.merchants.startTotpSetup({ challenge_id: 'ch_1' });
    expect(reqSpy).toHaveBeenCalledWith(
      'POST',
      '/api/v1/merchants/login/setup-2fa',
      { challenge_id: 'ch_1' },
      undefined
    );

    await client.merchants.confirmTotpSetup({ challenge_id: 'ch_1', code: '111222' });
    expect(reqSpy).toHaveBeenCalledWith(
      'POST',
      '/api/v1/merchants/login/setup-2fa/confirm',
      { challenge_id: 'ch_1', code: '111222' },
      undefined
    );

    await client.merchants.requestPasswordReset({ email: 'merchant@example.com' });
    expect(reqSpy).toHaveBeenCalledWith(
      'POST',
      '/api/v1/merchants/forgot-password',
      { email: 'merchant@example.com' },
      undefined
    );

    await client.merchants.resetPassword({ token: 'tok_abc', new_password: 'NewPassword!123' });
    expect(reqSpy).toHaveBeenCalledWith(
      'POST',
      '/api/v1/merchants/reset-password',
      { token: 'tok_abc', new_password: 'NewPassword!123' },
      undefined
    );

    await client.merchants.resendVerificationEmail({ email: 'merchant@example.com' });
    expect(reqSpy).toHaveBeenCalledWith(
      'POST',
      '/api/v1/merchants/resend-verification',
      { email: 'merchant@example.com' },
      undefined
    );
  });

  it('routes device list and revocation to /api/v1/merchants/devices', async () => {
    const getSpy = jest
      .spyOn((client.security as any).client, 'get')
      .mockResolvedValue({ devices: [] } as any);
    const delSpy = jest
      .spyOn((client.security as any).client, 'delete')
      .mockResolvedValue({ status: 'revoked' } as any);

    await client.security.listDevices();
    expect(getSpy).toHaveBeenCalledWith('/api/v1/merchants/devices', undefined);

    await client.security.revokeDevice(42);
    expect(delSpy).toHaveBeenCalledWith('/api/v1/merchants/devices/42', undefined);
  });

  it('forwards category and pagination params on transactions.list', async () => {
    const reqSpy = jest
      .spyOn((client.transactions as any).client, 'request')
      .mockResolvedValue({
        transactions: [],
        pagination: { page: 2, page_size: 25, total_count: 50, total_pages: 2 },
      } as any);

    const res = await client.transactions.list({
      category: 'DEPOSIT',
      crypto_type: 'USDT_SPL',
      page: 2,
      page_size: 25,
    });

    expect(reqSpy).toHaveBeenCalledWith(
      'GET',
      '/api/v1/merchants/transactions?category=DEPOSIT&crypto_type=USDT_SPL&page=2&page_size=25',
      undefined,
      undefined
    );
    expect(res.pagination?.total_pages).toBe(2);
  });

  it('omits Authorization header on public auth endpoints and extracts string error codes', () => {
    const http = new HttpClient({ apiKey: 'sk_sandbox_test' }) as any;

    expect(http.isPublicAuthPath('/api/v1/merchants/login/verify-otp')).toBe(true);
    expect(http.isPublicAuthPath('/api/v1/merchants/forgot-password')).toBe(true);
    expect(http.isPublicAuthPath('/api/v1/merchants/verify-email?token=abc')).toBe(true);
    expect(http.isPublicAuthPath('/api/v1/merchants/devices')).toBe(false);

    const err = http.handleAPIError({
      status: 409,
      data: { error: 'EMAIL_ALREADY_REGISTERED', message: 'Email already exists' },
      headers: { 'x-request-id': 'req_123' },
    });
    expect(err).toBeInstanceOf(FidduPayAPIError);
    expect(err.statusCode).toBe(409);
    expect(err.code).toBe('EMAIL_ALREADY_REGISTERED');
  });

  it('routes getCurrencies and executePayTransfer with exact backend DTO shapes', async () => {
    const getSpy = jest
      .spyOn((client.merchants as any).client, 'get')
      .mockResolvedValue({ currency_groups: {}, description: 'ok' } as any);
    const postSpy = jest
      .spyOn((client.merchants as any).client, 'post')
      .mockResolvedValue({
        status: 'success',
        transaction_id: 'tx_pay_1',
        recipient: { business_name: 'Acme', username: 'acme', pay_id: 'PAY123' },
      } as any);

    const currencies = await client.merchants.getCurrencies();
    expect(getSpy).toHaveBeenCalledWith('/api/v1/merchants/currencies', undefined);
    expect(currencies.currency_groups).toEqual({});

    const transfer = await client.merchants.executePayTransfer({
      recipient_identifier: '@acme',
      crypto_type: 'USDT_SPL',
      amount: '25.50',
      pin: '1234',
    });
    expect(postSpy).toHaveBeenCalledWith(
      '/api/v1/merchants/pay/execute',
      {
        recipient_identifier: '@acme',
        crypto_type: 'USDT_SPL',
        amount: '25.50',
        pin: '1234',
      },
      undefined
    );
    expect(transfer.transaction_id).toBe('tx_pay_1');
    expect(transfer.recipient.business_name).toBe('Acme');
  });
});
