const isProd = process.env.NODE_ENV === "production";

function normalizeUrl(raw: string | undefined, devFallback: string): string {
  const value = raw?.trim();
  if (value) {
    return value.replace(/\/$/, "");
  }
  return isProd ? "" : devFallback;
}

export const clientEnv = {
  apiUrl: normalizeUrl(process.env.NEXT_PUBLIC_API_URL, "http://localhost:5000"),
  appUrl: normalizeUrl(process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000"),
};
