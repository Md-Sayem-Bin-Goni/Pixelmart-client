import React, { Suspense } from "react";
import {
  PaymentStatusView,
  PaymentStatusFallback,
} from "@/components/payment/PaymentStatusView";

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={<PaymentStatusFallback />}>
      <PaymentStatusView variant="failed" />
    </Suspense>
  );
}
