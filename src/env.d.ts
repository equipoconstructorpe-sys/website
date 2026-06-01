/// <reference path="../.astro/types.d.ts" />

// Environment variables / secrets exposed by the Cloudflare Workers runtime.
// These are populated at request time from the values configured in the
// Cloudflare dashboard (Workers & Pages → Settings → Variables and Secrets),
// unlike `import.meta.env` which is inlined at build time.
declare module 'cloudflare:workers' {
  export const env: {
    RESEND_API_KEY?: string;
    MAIL_TO?: string;
    MAIL_FROM?: string;
    [key: string]: unknown;
  };
}
