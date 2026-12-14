export interface Env {
  DB: D1Database;
  FILES: R2Bucket;
  BACKUPS: R2Bucket;
  ASSETS: Fetcher;
  CLINIC_HUB: DurableObjectNamespace;
  APP_ENV: string;
  TURNSTILE_SITE_KEY: string;
  SESSION_SECRET: string;
  TURNSTILE_SECRET: string;
}
