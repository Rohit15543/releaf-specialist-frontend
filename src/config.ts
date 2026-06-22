// environment.ts

const STAGING_BACKEND_URL = process.env.NEXT_PUBLIC_STAGING_BACKEND_URL!;
const PRODUCTION_BACKEND_URL = process.env.NEXT_PUBLIC_PRODUCTION_BACKEND_URL!;

const STAGING_FRONTEND_URL = process.env.NEXT_PUBLIC_STAGING_FRONTEND_URL!;
const PRODUCTION_FRONTEND_URL = process.env.NEXT_PUBLIC_PRODUCTION_FRONTEND_URL!;

function resolveApiUrl(): string {
  if (typeof window === "undefined") {
    // SSR fallback: staging backend
    return STAGING_BACKEND_URL;
  }

  const currentOrigin = window.location.origin;
  console.log("  window.location.origin  : " + window.location.origin)

  return currentOrigin === PRODUCTION_FRONTEND_URL
    ? PRODUCTION_BACKEND_URL
    : STAGING_BACKEND_URL;
}

function resolveFrontendUrl(): string {
  if (typeof window === "undefined") {
    // SSR fallback: staging frontend
    return STAGING_FRONTEND_URL;
  }

  const currentOrigin = window.location.origin;

  return currentOrigin === PRODUCTION_FRONTEND_URL
    ? PRODUCTION_FRONTEND_URL
    : STAGING_FRONTEND_URL;
}

export const environment = {
  apiURL: resolveApiUrl(),
  frontendURL: resolveFrontendUrl(),
};

