const isProd = process.env.NODE_ENV === "production";

const PRODUCTION_API_URL = "https://pixelmart-server-bice.vercel.app";
const PRODUCTION_APP_URL = "https://pixelmart-client-sandy.vercel.app";

function normalizeUrl(raw: string | undefined, fallback: string): string {
  const value = raw?.trim();
  if (value) {
    return value.replace(/\/+$/, "");
  }
  return fallback;
}

export const clientEnv = {
  apiUrl: normalizeUrl(
    process.env.NEXT_PUBLIC_API_URL,
    isProd ? PRODUCTION_API_URL : "http://localhost:5000"
  ),
  appUrl: normalizeUrl(
    process.env.NEXT_PUBLIC_APP_URL,
    isProd ? PRODUCTION_APP_URL : "http://localhost:3000"
  ),
};
