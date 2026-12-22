import { clientEnv } from "./env";
import { ApiResponse } from "@/types";

export class ApiClientError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = "ApiClientError";
  }
}

export interface RequestOptions extends RequestInit {
  query?: Record<string, string | number | undefined>;
}

export function isApiNotFoundError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError && error.statusCode === 404;
}

export function isApiRouteNotFoundError(error: unknown): boolean {
  return isApiNotFoundError(error) && /route not found/i.test(error.message);
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { query, headers, ...rest } = options;

  const url = new URL(`${clientEnv.apiUrl}${endpoint}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const response = await fetch(url.toString(), {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    ...rest,
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | { success?: boolean; message?: string }
    | null;

  if (!response.ok) {
    throw new ApiClientError(
      response.status,
      payload?.message || `Request failed with status ${response.status}`
    );
  }

  return payload as ApiResponse<T>;
}

/**
 * Tries each endpoint in order, moving to the next only when the current
 * request returns 404. Credentials and other request options are passed
 * through to apiFetch unchanged.
 */
export async function apiFetchWithFallback<T>(
  endpoints: string[],
  options: RequestOptions = {},
  shouldFallback: (error: unknown) => boolean = isApiNotFoundError
): Promise<ApiResponse<T>> {
  let lastError: unknown;

  for (const endpoint of endpoints) {
    try {
      return await apiFetch<T>(endpoint, options);
    } catch (error) {
      lastError = error;
      if (!shouldFallback(error)) {
        throw error;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("No API endpoint was available for this request.");
}