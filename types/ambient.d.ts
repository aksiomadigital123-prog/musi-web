declare module "*.css";

declare module "@supabase/auth-js" {
  export interface AuthUser {
    id: string;
    email?: string;
    [key: string]: unknown;
  }

  export interface AuthSession {
    access_token: string;
    refresh_token: string;
    user: AuthUser;
    [key: string]: unknown;
  }

  export type User = AuthUser;
  export type Session = AuthSession;

  export interface AuthErrorLike {
    name: string;
    message: string;
    status?: number;
  }

  export interface GoTrueClientOptions {
    url?: string;
    headers?: Record<string, string>;
    storageKey?: string;
    autoRefreshToken?: boolean;
    persistSession?: boolean;
    detectSessionInUrl?:
      | boolean
      | ((url: URL, params: Record<string, string>) => boolean);
    flowType?: string;
    debug?: boolean | ((message: string, ...args: unknown[]) => void);
    lock?: unknown;
    throwOnError?: boolean;
    experimental?: unknown;
    lockAcquireTimeout?: number;
    skipAutoInitialize?: boolean;
    storage?: unknown;
    userStorage?: unknown;
  }

  export class AuthAdminApi {
    createUser(attributes: {
      email?: string;
      password?: string;
      email_confirm?: boolean;
      user_metadata?: Record<string, unknown>;
    }): Promise<{
      data: { user: AuthUser | null };
      error: AuthErrorLike | null;
    }>;
  }

  export class AuthClient {
    admin: AuthAdminApi;
    constructor(options?: GoTrueClientOptions);
    getUser(jwt?: string): Promise<{
      data: { user: AuthUser | null };
      error: AuthErrorLike | null;
    }>;
    signInWithPassword(credentials: {
      email: string;
      password: string;
    }): Promise<{
      data: { user: AuthUser | null; session: AuthSession | null };
      error: AuthErrorLike | null;
    }>;
    signOut(options?: {
      scope?: "global" | "local" | "others";
    }): Promise<{ error: AuthErrorLike | null }>;
  }

  export { AuthClient as GoTrueClient, AuthAdminApi as GoTrueAdminApi };
}
