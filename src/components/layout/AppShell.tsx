"use client";

import React from "react";
import { CartProvider, useCart } from "@/context/CartContext";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

function ShellInner({ children }: { children: React.ReactNode }) {
  const { totalItems } = useCart();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar cartCount={totalItems} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <ShellInner>{children}</ShellInner>
    </CartProvider>
  );
}