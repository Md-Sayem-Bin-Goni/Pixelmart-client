import React, { Suspense } from "react";
import {
  PaymentStatusView,
  PaymentStatusFallback,
} from "@/components/payment/PaymentStatusView";

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<PaymentStatusFallback />}>
      <PaymentStatusView variant="cancelled" />
    </Suspense>
  );
}
