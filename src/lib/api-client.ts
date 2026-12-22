import { clientEnv } from "./env";
import { ApiResponse } from "@/types";

export interface ApiValidationError {
  field?: string;
  message: string;
}

export class ApiClientError extends Error {
  statusCode: number;
  errors: ApiValidationError[];
  issues: ApiValidationError[];
  details: ApiValidationError[];
  baseMessage: string;

  constructor(
    statusCode: number,
    message: string,
    errors: ApiValidationError[] = [],
    baseMessage: string = message
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.issues = errors;
    this.details = errors;
    this.baseMessage = baseMessage;
    this.name = "ApiClientError";
  }
}

export interface RequestOptions extends RequestInit {
  query?: Record<string, string | number | undefined>;
}

export const ACCOUNT_BLOCKED_EVENT = "pixelmart:account-blocked";

export function isApiForbiddenError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError && error.statusCode === 403;
}

export function isBlockedAccountMessage(
  message: string | null | undefined
): boolean {
  return typeof message === "string" && /block|suspend/i.test(message);
}

export function isBlockedAccountError(error: unknown): error is ApiClientError {
  return (
    isApiForbiddenError(error) &&
    (isBlockedAccountMessage(error.baseMessage) ||
      isBlockedAccountMessage(error.message))
  );
}

export function isApiNotFoundError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError && error.statusCode === 404;
}

export function isApiRouteNotFoundError(error: unknown): boolean {
  return isApiNotFoundError(error) && /route not found/i.test(error.message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeErrorField(value: unknown): string | undefined {
  if (typeof value === "string") return value || undefined;
  if (Array.isArray(value)) {
    const parts = value.filter(
      (part): part is string | number =>
        typeof part === "string" || typeof part === "number"
    );
    return parts.length > 0 ? parts.join(".") : undefined;
  }
  return undefined;
}

function extractApiErrors(payload: unknown): ApiValidationError[] {
  if (!isRecord(payload)) return [];

  const nestedError = isRecord(payload.error) ? payload.error : undefined;
  const rawErrors =
    payload.errors ??
    payload.issues ??
    payload.details ??
    nestedError?.errors ??
    nestedError?.issues ??
    nestedError?.details ??
    (Array.isArray(payload.error) ? payload.error : undefined);
  const results: ApiValidationError[] = [];

  const pushIssue = (issue: unknown, fallbackField?: string) => {
    if (typeof issue === "string" && issue.trim()) {
      results.push({ field: fallbackField, message: issue });
      return;
    }
    if (!isRecord(issue)) return;

    const message =
      typeof issue.message === "string"
        ? issue.message
        : typeof issue.msg === "string"
          ? issue.msg
          : "";
    if (!message) return;

    results.push({
      field:
        normalizeErrorField(issue.field ?? issue.path ?? issue.param) ??
        fallbackField,
      message,
    });
  };

  if (Array.isArray(rawErrors)) {
    rawErrors.forEach((issue) => pushIssue(issue));
  } else if (isRecord(rawErrors)) {
    for (const [field, value] of Object.entries(rawErrors)) {
      if (field === "formErrors") {
        if (Array.isArray(value)) value.forEach((issue) => pushIssue(issue));
        continue;
      }
      if (field === "fieldErrors" && isRecord(value)) {
        for (const [fieldName, fieldValue] of Object.entries(value)) {
          if (Array.isArray(fieldValue)) {
            fieldValue.forEach((issue) => pushIssue(issue, fieldName));
          } else {
            pushIssue(fieldValue, fieldName);
          }
        }
        continue;
      }
      if (Array.isArray(value)) {
        value.forEach((issue) => pushIssue(issue, field));
      } else {
        pushIssue(value, field);
      }
    }
  }

  return results;
}

function getApiErrorMessage(payload: unknown, statusCode: number): string {
  if (isRecord(payload)) {
    if (typeof payload.message === "string" && payload.message) {
      return payload.message;
    }
    if (typeof payload.error === "string" && payload.error) {
      return payload.error;
    }
    if (
      isRecord(payload.error) &&
      typeof payload.error.message === "string" &&
      payload.error.message
    ) {
      return payload.error.message;
    }
  }
  return `Request failed with status ${statusCode}`;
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
    | {
        success?: boolean;
        message?: string;
        errors?: unknown;
        issues?: unknown;
        details?: unknown;
        error?: unknown;
      }
    | null;

  if (!response.ok) {
    const errors = extractApiErrors(payload);
    const baseMessage = getApiErrorMessage(payload, response.status);
    const details = errors
      .map((error) => `${error.field ? `${error.field}: ` : ""}${error.message}`)
      .filter(Boolean)
      .join("; ");
    const message =
      details && !baseMessage.includes(details)
        ? `${baseMessage} (${details})`
        : baseMessage;

    if (response.status === 403 && isBlockedAccountMessage(message)) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent(ACCOUNT_BLOCKED_EVENT, {
            detail: { message: baseMessage },
          })
        );
      }
    }

    throw new ApiClientError(response.status, message, errors, baseMessage);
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