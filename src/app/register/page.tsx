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
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
  UserPlus,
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

  if (!value) return { score: 0, label: "", color: "bg-slate-200 dark:bg-slate-800" };
  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-indigo-500" };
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
      router.push("/dashboard/buyer");
      router.refresh();
    } catch {
      setError("Unable to register right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="relative overflow-hidden py-10 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-pattern [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/10"
      />

      <div className="relative mx-auto grid max-w-6xl items-stretch gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <AuthShowcase
          badgeText="Free Account"
          headline="Join creators and builders shipping faster."
          description="Create one account to purchase verified digital assets, organize downloads, and apply to sell your own creations on PixelMart."
        />

        <div className="flex items-center justify-center lg:col-span-7">
          <Card className="w-full max-w-md border-slate-200/80 bg-white/90 p-7 shadow-xl shadow-slate-900/[0.05] backdrop-blur-xl sm:p-9 dark:border-slate-800/90 dark:bg-[#0F172A]/90 dark:shadow-black/40">
            <div className="mb-7 space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                <Sparkles className="h-3.5 w-3.5" />
                Get started
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-[1.7rem] dark:text-[#F1F5F9]">
                Create your account
              </h1>
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                Buy verified digital assets or apply to sell your own creations.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200/80 bg-rose-50/90 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={handleRegister}
              noValidate
              className="space-y-4"
            >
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
                label="Email address"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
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
                      className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition-colors duration-200 ${
                            step <= strength.score
                              ? strength.color
                              : "bg-slate-200 dark:bg-slate-800"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        {password.length >= 8 && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                        )}
                        {password.length >= 8
                          ? "At least 8 characters"
                          : `${8 - password.length} more characters needed`}
                      </span>
                      <span className="font-medium text-[#0F172A] dark:text-slate-200">
                        {strength.label}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-2 w-full"
                isLoading={isLoading}
              >
                {!isLoading && <UserPlus className="h-4 w-4" />}
                {isLoading ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#64748B] dark:text-slate-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#4F46E5] transition-colors hover:text-[#4338CA] hover:underline dark:text-[#818CF8] dark:hover:text-indigo-300"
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
