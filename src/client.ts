import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import {
  FidduPayAPIError,
  FidduPayAuthenticationError,
  FidduPayConnectionError,
  FidduPayRateLimitError
} from './errors';
import { FidduPayConfig, RequestOptions } from './types';

export class HttpClient {
  private client: AxiosInstance;
  private apiKey: string;
  private maxRetries: number;

  constructor(config: FidduPayConfig) {
    this.apiKey = config.apiKey;
    this.maxRetries = config.maxRetries || 3;

    const baseURL = config.baseURL || this.getBaseURL();

    this.client = axios.create({
      baseURL,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': '@fiddupay/node-sdk/2.8.0'
      },
      // Security configurations
      maxRedirects: 0, // Prevent redirect attacks
      validateStatus: (status) => status >= 200 && status < 300,
    });

    this.setupInterceptors();
  }

  public getBaseURL(): string {
    return this.client?.defaults?.baseURL || 'https://api.fiddupay.com';
  }

  public getApiKey(): string {
    return this.apiKey;
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add request ID for tracking
        config.headers['X-Request-ID'] = this.generateRequestId();
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response) {
          return Promise.reject(this.handleAPIError(error.response));
        } else if (error.request) {
          return Promise.reject(new FidduPayConnectionError('Network request failed'));
        } else {
          return Promise.reject(new FidduPayConnectionError((error as Error).message));
        }
      }
    );
  }

  private handleAPIError(response: AxiosResponse): Error {
    const { status, data } = response;
    const message = data?.error?.message || data?.message || 'API request failed';
    const code =
      data?.error?.code ||
      data?.code ||
      (typeof data?.error === 'string' ? data.error : undefined);
    const requestId = response.headers['x-request-id'];

    switch (status) {
      case 401:
        return new FidduPayAuthenticationError(message);
      case 429: {
        const retryAfter = parseInt(response.headers['retry-after']) || undefined;
        return new FidduPayRateLimitError(message, retryAfter);
      }
      default:
        return new FidduPayAPIError(message, status, code, requestId);
    }
  }

  private isPublicAuthPath(path: string): boolean {
    const cleanPath = path.split('?')[0];
    return (
      cleanPath === '/api/v1/merchants/register' ||
      cleanPath === '/api/v1/merchants/login' ||
      cleanPath === '/api/v1/merchants/login/verify-otp' ||
      cleanPath === '/api/v1/merchants/login/resend-otp' ||
      cleanPath === '/api/v1/merchants/login/verify-totp' ||
      cleanPath === '/api/v1/merchants/login/setup-2fa' ||
      cleanPath === '/api/v1/merchants/login/setup-2fa/confirm' ||
      cleanPath === '/api/v1/merchants/forgot-password' ||
      cleanPath === '/api/v1/merchants/reset-password' ||
      cleanPath === '/api/v1/merchants/verify-email' ||
      cleanPath === '/api/v1/merchants/resend-verification'
    );
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    path: string,
    data?: any,
    options: RequestOptions = {}
  ): Promise<T> {
    const config: AxiosRequestConfig = {
      method,
      url: path,
      timeout: options.timeout,
    };

    if (data) {
      config.data = data;
    }

    // Don't add Authorization header for public auth endpoints or registration key
    if (!this.isPublicAuthPath(path) && this.apiKey !== 'registration_key') {
      config.headers = {
        'Authorization': `Bearer ${this.apiKey}`
      };
    }

    if (options.idempotencyKey) {
      config.headers = {
        ...config.headers,
        'Idempotency-Key': options.idempotencyKey
      };
    }

    const maxRetries = options.retries !== undefined ? options.retries : this.maxRetries;
    let lastError: Error;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await this.client.request<T>(config);
        return response.data;
      } catch (error: any) {
        lastError = error;

        // Don't retry on authentication errors or client errors (4xx except 429)
        if (error instanceof FidduPayAuthenticationError) {
          throw error;
        }

        if (error instanceof FidduPayAPIError && error.statusCode) {
          if (error.statusCode >= 400 && error.statusCode < 500 && error.statusCode !== 429) {
            throw error;
          }
        }

        // Don't retry on the last attempt
        if (attempt === maxRetries) {
          break;
        }

        // Calculate backoff delay
        const baseDelay = Math.pow(2, attempt) * 1000; // Exponential backoff
        const jitter = Math.random() * 1000; // Add jitter
        const delay = baseDelay + jitter;

        // For rate limit errors, respect the Retry-After header
        if (error instanceof FidduPayRateLimitError && error.retryAfter) {
          await this.sleep(error.retryAfter * 1000);
        } else {
          await this.sleep(delay);
        }
      }
    }

    throw lastError!;
  }

  async get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('GET', path, undefined, options);
  }

  async post<T>(path: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>('POST', path, data, options);
  }

  async put<T>(path: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>('PUT', path, data, options);
  }

  async delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', path, undefined, options);
  }

  async patch<T>(path: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>('PATCH', path, data, options);
  }
}
