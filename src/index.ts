import { HttpClient } from './client';
import { FidduPayConfig } from './types';
import { FidduPayValidationError } from './errors';
import { Payments } from './resources/payments';
import { Merchants } from './resources/merchants';
import { Refunds } from './resources/refunds';
import { AnalyticsResource } from './resources/analytics';
import { Invoices } from './resources/invoices';
import { Webhooks } from './resources/webhooks';
import { Wallets } from './resources/wallets';
import { Withdrawals } from './resources/withdrawals';
import { Security } from './resources/security';
import { Balances, AuditLogs } from './resources/balances';
import { Customers } from './resources/customers';
import { WebSockets } from './resources/websockets';
import { Contact } from './resources/contact';
import { Transactions } from './resources/transactions';
import { Public } from './resources/public';
import { AddressOnly } from './resources/address_only';
import { Notifications } from './resources/notifications';
import { CrossChain } from './resources/cross_chain';

export interface FidduPayOpsNamespace {
  readonly wallets: Wallets;
  readonly analytics: AnalyticsResource;
  readonly auditLogs: AuditLogs;
  readonly websockets: WebSockets;
  readonly crossChain: CrossChain;
  readonly addressOnly: AddressOnly;
}

export interface FidduPayAccountNamespace {
  readonly merchants: Merchants;
  readonly security: Security;
  readonly notifications: Notifications;
  readonly contact: Contact;
  readonly public: Public;
}

export class FidduPayClient {
  private client: HttpClient;

  // ── Tier 1: Core Merchant Integration Surface (6 Resources) ────────────────

  /** Payments (checkout, invoice, address-only, and cross-chain quotes). */
  public readonly payments: Payments;
  /** Customer sub-wallets, deposit addresses, internal payments, and sweeps. */
  public readonly customers: Customers;
  /**
   * Merchant's own withdrawal operations (withdraw from merchant main balance
   * to an external destination). For customer sub-wallets, use `customers.sweep()`.
   */
  public readonly withdrawals: Withdrawals;
  /** Refunds against completed payments. */
  public readonly refunds: Refunds;
  /** Webhook signature verification, event parsing, and delivery management. */
  public readonly webhooks: Webhooks;
  /** Balances, unified transaction ledger, currencies, and merchant settings. */
  public readonly balances: Balances;

  // ── Tier 2: Separated Operational & Dashboard Account Namespaces ───────────

  /** Operational & diagnostic utilities (wallet config, analytics, audit logs, websockets). */
  public readonly ops: FidduPayOpsNamespace;
  /** Dashboard/account lifecycle helpers (auth, 2FA, devices, notifications, public info). */
  public readonly account: FidduPayAccountNamespace;

  // ── Legacy Top-Level Aliases (Deprecated in v2.8.0, planned removal in v3.0) ─

  /** @deprecated Use `fiddupay.account.merchants` or `fiddupay.balances.getSettings()`. */
  public readonly merchants: Merchants;
  /** @deprecated Use `fiddupay.ops.analytics`. */
  public readonly analytics: AnalyticsResource;
  /** @deprecated Use `fiddupay.payments.create({ mode: 'invoice', ... })` / `payments.list({ mode: 'invoice' })`. */
  public readonly invoices: Invoices;
  /** @deprecated Use `fiddupay.ops.wallets`. */
  public readonly wallets: Wallets;
  /** @deprecated Use `fiddupay.account.security`. */
  public readonly security: Security;
  /** @deprecated Use `fiddupay.ops.auditLogs`. */
  public readonly auditLogs: AuditLogs;
  /** @deprecated Use `fiddupay.account.contact`. */
  public readonly contact: Contact;
  /** @deprecated Use `fiddupay.balances.listTransactions()`. */
  public readonly transactions: Transactions;
  /** @deprecated Use `fiddupay.account.public`. */
  public readonly public: Public;
  /** @deprecated Use `fiddupay.payments.create({ mode: 'address_only', ... })` or `fiddupay.ops.addressOnly`. */
  public readonly addressOnly: AddressOnly;
  /** @deprecated Use `fiddupay.ops.websockets`. */
  public readonly websockets: WebSockets;
  /** @deprecated Use `fiddupay.account.notifications`. */
  public readonly notifications: Notifications;
  /** @deprecated Use `fiddupay.payments.getCrossChainQuote()` or `fiddupay.ops.crossChain`. */
  public readonly crossChain: CrossChain;

  constructor(config: FidduPayConfig) {
    this.validateConfig(config);

    this.client = new HttpClient(config);

    // Core 6 resources
    this.payments = new Payments(this.client);
    this.customers = new Customers(this.client);
    this.withdrawals = new Withdrawals(this.client);
    this.refunds = new Refunds(this.client);
    this.webhooks = new Webhooks(this.client);
    this.balances = new Balances(this.client);

    // Secondary resources (exposed under `ops` and `account`, with legacy top-level aliases)
    this.merchants = new Merchants(this.client);
    this.analytics = new AnalyticsResource(this.client);
    this.invoices = new Invoices(this.client);
    this.wallets = new Wallets(this.client);
    this.security = new Security(this.client);
    this.auditLogs = new AuditLogs(this.client);
    this.contact = new Contact(this.client);
    this.transactions = new Transactions(this.client);
    this.public = new Public(this.client);
    this.addressOnly = new AddressOnly(this.client);
    this.websockets = new WebSockets(this.client);
    this.notifications = new Notifications(this.client);
    this.crossChain = new CrossChain(this.client);

    this.ops = {
      wallets: this.wallets,
      analytics: this.analytics,
      auditLogs: this.auditLogs,
      websockets: this.websockets,
      crossChain: this.crossChain,
      addressOnly: this.addressOnly,
    };

    this.account = {
      merchants: this.merchants,
      security: this.security,
      notifications: this.notifications,
      contact: this.contact,
      public: this.public,
    };
  }

  private validateConfig(config: FidduPayConfig): void {
    if (!config.apiKey) {
      throw new FidduPayValidationError('API key is required');
    }

    // Allow special registration key for merchant registration
    if (config.apiKey === 'registration_key') {
      return; // Skip validation for registration
    }

    // Validate API key format
    if (!config.apiKey.startsWith('sk_') && !config.apiKey.startsWith('live_')) {
      throw new FidduPayValidationError('Invalid API key format. API key must start with "sk_" (sandbox) or "live_" (production)');
    }

    if (config.timeout && (config.timeout < 1000 || config.timeout > 60000)) {
      throw new FidduPayValidationError('Timeout must be between 1000ms and 60000ms');
    }

    if (config.maxRetries && (config.maxRetries < 0 || config.maxRetries > 10)) {
      throw new FidduPayValidationError('Max retries must be between 0 and 10');
    }
  }
}

// Export everything
export * from './types';
export * from './errors';
export { Webhooks, WebhookSignatureComponents } from './resources/webhooks';
export { Public } from './resources/public';

// Backward compatibility alias
export { FidduPayClient as FidduPay };

// Default export
export default FidduPayClient;
