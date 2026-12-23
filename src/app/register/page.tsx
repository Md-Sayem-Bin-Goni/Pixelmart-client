"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthShowcase } from "@/components/auth/AuthShowcase";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "lucide-react";

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(value: string) {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (!value) return { score: 0, label: "", color: "bg-zinc-200 dark:bg-zinc-800" };
  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-[#4F46E5]" };
  return { score: 4, label: "Strong", color: "bg-[#10B981]" };
}

export default function RegisterPage() {
  const router = useRouter();
  const { refreshSession } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const validate = () => {
    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    } else if (name.trim().length < 2) {
      nextErrors.name = "Please enter at least 2 characters.";
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!emailPattern.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters long.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validate()) return;

    setIsLoading(true);
    try {
      const result = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (result.error) {
        setError(result.error.message || "Could not create account.");
        return;
      }

      await refreshSession();
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to register right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl items-stretch gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <AuthShowcase
          badgeText="Free Account"
          headline="One account to buy and publish digital assets."
          description="Collect verified kits and templates for your projects, or apply to Seller Studio to launch your own storefront."
        />

        <div className="flex items-center justify-center lg:col-span-7">
          <Card className="w-full max-w-md p-7 sm:p-8">
            <div className="mb-6 space-y-1.5">
              <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-[#09090B] dark:text-[#F4F4F5]">
                Create your account
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Start downloading vetted assets or apply to sell.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50/80 px-3 py-2.5 text-[13px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <GoogleOAuthButton disabled={isLoading} onError={setError} />

            <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              <span>or continue with</span>
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            </div>

            <form onSubmit={handleRegister} noValidate className="space-y-4">
              <Input
                id="name"
                label="Full name"
                type="text"
                autoComplete="name"
                required
                placeholder="Sayem Bin Goni"
                value={name}
                error={fieldErrors.name}
                leftIcon={<User className="h-4 w-4" />}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
              />

              <Input
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@studio.com"
                value={email}
                error={fieldErrors.email}
                leftIcon={<Mail className="h-4 w-4" />}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
              />

              <div className="space-y-2">
                <Input
                  id="password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  value={password}
                  error={fieldErrors.password}
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="cursor-pointer rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                />

                {password.length > 0 && (
                  <div className="space-y-1.5 pt-0.5">
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1 rounded-full transition-colors ${
                            step <= strength.score
                              ? strength.color
                              : "bg-zinc-200 dark:bg-zinc-800"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        {password.length >= 8 && (
                          <Check className="h-3 w-3 text-[#10B981]" />
                        )}
                        {password.length >= 8
                          ? "At least 8 characters"
                          : `${8 - password.length} more characters`}
                      </span>
                      <span className="font-medium text-[#09090B] dark:text-zinc-200">
                        {strength.label}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-1 w-full"
                isLoading={isLoading}
              >
                {isLoading ? "Creating account..." : "Create account"}
              </Button>
            </form>

            <p className="mt-6 text-center text-[13px] text-zinc-500 dark:text-zinc-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#09090B] underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-[#09090B] dark:text-[#F4F4F5] dark:decoration-zinc-700 dark:hover:decoration-zinc-300"
              >
                Sign in
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}
