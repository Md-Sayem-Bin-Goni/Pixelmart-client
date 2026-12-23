import React, { Suspense } from "react";
import {
  PaymentStatusView,
  PaymentStatusFallback,
} from "@/components/payment/PaymentStatusView";

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentStatusFallback />}>
      <PaymentStatusView variant="success" />
    </Suspense>
  );
}
