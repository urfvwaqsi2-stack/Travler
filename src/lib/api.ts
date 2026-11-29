import { supabase } from './supabase';

export class ApiError extends Error {
  status: number;
  code?: string;
  configured?: boolean;
  provider?: string;
  requiredEnv?: string[];
  issues?: Array<{ path: string; message: string }>;

  constructor(
    message: string,
    status: number,
    extra: {
      code?: string;
      configured?: boolean;
      provider?: string;
      requiredEnv?: string[];
      issues?: Array<{ path: string; message: string }>;
    } = {},
  ) {
    super(message);
    this.status = status;
    this.code = extra.code;
    this.configured = extra.configured;
    this.provider = extra.provider;
    this.requiredEnv = extra.requiredEnv;
    this.issues = extra.issues;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const payload = (await response.json().catch(() => ({}))) as Record<string, any>;

  if (!response.ok) {
    throw new ApiError(payload.error || `Request failed (${response.status})`, response.status, {
      code: payload.code,
      configured: payload.configured,
      provider: payload.provider,
      requiredEnv: payload.requiredEnv,
      issues: payload.issues,
    });
  }

  return payload as T;
}
