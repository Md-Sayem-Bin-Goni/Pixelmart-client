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
