"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { refreshSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await signIn.email({ email, password });
      if (result.error) {
        setError(result.error.message || "Invalid email or password");
        return;
      }

      await refreshSession();
      router.push("/dashboard/buyer");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard/buyer`,
      });
    } catch {
      setError("Google sign-in could not be started.");
    }
  };

  return (
    <section className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
      <Card className="p-7">
        <div className="mb-6 space-y-1 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Sign in to PixelMart
          </h1>
          <p className="text-sm text-[#64748B]">
            Access your downloads, seller studio, or admin console.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <Input
            id="email"
            label="Email address"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            id="password"
            label="Password"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" className="w-full" isLoading={isLoading}>
            <LogIn className="h-4 w-4" />
            Sign In
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[#64748B]">
          <span className="h-px flex-1 bg-slate-200" />
          <span>or</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleGoogleLogin}
        >
          Continue with Google
        </Button>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          New to PixelMart?{" "}
          <Link href="/register" className="font-medium text-[#4F46E5] hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </section>
  );
}