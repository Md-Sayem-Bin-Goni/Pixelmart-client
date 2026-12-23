import { apiFetch, isApiRouteNotFoundError } from "@/lib/api-client";
import { ApiResponse } from "@/types";

export interface PaymentConfirmationResult {
  _id?: string;
  orderNumber?: string;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  paymentReference?: string;
  paidAt?: string;
}

interface PaymentConfirmationCandidate {
  endpoint: (orderId: string) => string;
  method: "POST" | "PATCH";
}

// The server exposes POST /api/orders/:id/confirm-payment. The /pay variants
// are kept as safe fallbacks for older/alternate deployments.
const PAYMENT_CONFIRMATION_CANDIDATES: PaymentConfirmationCandidate[] = [
  {
    endpoint: (orderId) =>
      `/api/orders/${encodeURIComponent(orderId)}/confirm-payment`,
    method: "POST",
  },
  {
    endpoint: (orderId) => `/api/orders/${encodeURIComponent(orderId)}/pay`,
    method: "POST",
  },
  {
    endpoint: (orderId) => `/api/orders/${encodeURIComponent(orderId)}/pay`,
    method: "PATCH",
  },
];

/**
 * Confirms payment for an order using the server's confirmation endpoint,
 * falling back to alternate routes only when a route is not found (404).
 */
export async function confirmOrderPayment(
  orderId: string,
  paymentReference?: string
): Promise<ApiResponse<PaymentConfirmationResult>> {
  let lastError: unknown;

  for (const candidate of PAYMENT_CONFIRMATION_CANDIDATES) {
    try {
      return await apiFetch<PaymentConfirmationResult>(
        candidate.endpoint(orderId),
        {
          method: candidate.method,
          body: JSON.stringify(
            paymentReference ? { paymentReference } : {}
          ),
        }
      );
    } catch (error) {
      lastError = error;
      if (!isApiRouteNotFoundError(error)) {
        throw error;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Payment confirmation endpoint is unavailable.");
}

export interface SslcommerzInitItem {
  productId: string;
  quantity: number;
}

export interface SslcommerzInitPayload {
  orderId?: string;
  productId?: string;
  quantity?: number;
  items?: SslcommerzInitItem[];
  currency?: "BDT" | "USD";
}

export interface SslcommerzInitResult {
  gatewayPageURL?: string;
  gatewayUrl?: string;
  paymentUrl?: string;
  orderId?: string;
  orderNumber?: string;
  amount?: number;
  currency?: string;
  gateway?: "sslcommerz";
  mode?: "live" | "sandbox";
  sessionReference?: string;
}

/**
 * Calls POST /api/payments/init for SSLCommerz and returns the resolved
 * gatewayPageURL along with order metadata.
 */
export async function initializeSslcommerzPayment(
  payload: SslcommerzInitPayload
): Promise<{ gatewayPageURL: string; data: SslcommerzInitResult }> {
  const res = await apiFetch<SslcommerzInitResult>("/api/payments/init", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      gateway: "sslcommerz",
      currency: payload.currency ?? "BDT",
    }),
  });

  const data = res?.data;
  const gatewayPageURL =
    data?.gatewayPageURL || data?.gatewayUrl || data?.paymentUrl || "";

  if (!gatewayPageURL || typeof gatewayPageURL !== "string") {
    throw new Error(
      "SSLCommerz did not return a payment gateway URL. Please try again."
    );
  }

  return { gatewayPageURL, data };
}
