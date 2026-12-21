"use client";

import React from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CartProvider, useCart } from "@/context/CartContext";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

function ShellInner({ children }: { children: React.ReactNode }) {
  const { totalItems } = useCart();
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar cartCount={totalItems} userRole={user?.role ?? null} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        <ShellInner>{children}</ShellInner>
      </CartProvider>
    </AuthProvider>
  );
}