export const nodeEnv = process.env.NODE_ENV;

export function resolveDatabaseUrl(values: Record<string, string>) {
  return process.env.DATABASE_URL || values.DATABASE_URL;
}
export const appUrl = process.env.VITE_PUBLIC_APP_URL!;
export const authUrl = process.env.VITE_PUBLIC_AUTH_URL;
export const oauthClientId = process.env.OAUTH_CLIENT_ID;
export const oauthClientSecret = process.env.OAUTH_CLIENT_SECRET;
export const sessionSecret = process.env.SESSION_SECRET;
export const sessionMaxAgeSeconds = process.env.SESSION_MAX_AGE_SECONDS;
export const databaseUrl = process.env.DATABASE_URL;
export const releaseVersion = process.env.RELEASE_VERSION;
export const downloadMacosArm64Url = process.env.DOWNLOAD_MACOS_ARM64_URL;
export const downloadMacosX64Url = process.env.DOWNLOAD_MACOS_X64_URL;
export const downloadWindowsX64Url = process.env.DOWNLOAD_WINDOWS_X64_URL;
export const downloadWindowsX64MsiUrl =
  process.env.DOWNLOAD_WINDOWS_X64_MSI_URL;
export const downloadLinuxX64Url = process.env.DOWNLOAD_LINUX_X64_URL;
export const downloadLinuxX64RpmUrl = process.env.DOWNLOAD_LINUX_X64_RPM_URL;

export const oauthAudience = process.env.OAUTH_AUDIENCE;
export const oauthNotifyAudience = process.env.OAUTH_NOTIFY_AUDIENCE;
export const oauthResourceAudience = process.env.OAUTH_RESOURCE_AUDIENCE;
export const oauthDiscoveryAudience = process.env.OAUTH_DISCOVERY_AUDIENCE;
export const oauthPaymentAudience = process.env.OAUTH_PAYMENT_AUDIENCE;
export const oauthBillingAudience = process.env.OAUTH_BILLING_AUDIENCE;
export const oauthMediaAudience = process.env.OAUTH_MEDIA_AUDIENCE;
export const oauthInsightAudience = process.env.OAUTH_INSIGHT_AUDIENCE;
export const rateLimitEnabled = process.env.RATE_LIMIT_ENABLED === "true";
export const oauthCookiePrefix = process.env.OAUTH_COOKIE_PREFIX ?? "";

export const port = process.env.PORT;
// Telemetry is Vercel-only; do not opt into a separately configured collector.
export const vercelTelemetryEnabled = process.env.VERCEL === "1" &&
  ![process.env.OTEL_EXPORTER_OTLP_ENDPOINT, process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
    process.env.OTEL_EXPORTER_OTLP_HEADERS, process.env.OTEL_EXPORTER_OTLP_TRACES_HEADERS].some(Boolean)
