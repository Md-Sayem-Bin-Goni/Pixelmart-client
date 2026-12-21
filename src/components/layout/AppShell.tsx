"use client";

import React, { Suspense } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CartProvider, useCart } from "@/context/CartContext";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

function ShellInner({ children }: { children: React.ReactNode }) {
  const { totalItems } = useCart();
  const { user, clearUser } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={null}>
        <Navbar
          cartCount={totalItems}
          user={user}
          userRole={user?.role ?? null}
          onClearUser={clearUser}
        />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <ShellInner>{children}</ShellInner>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
