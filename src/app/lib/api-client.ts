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

interface RequestOptions extends RequestInit {
  query?: Record<string, string | number | undefined>;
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