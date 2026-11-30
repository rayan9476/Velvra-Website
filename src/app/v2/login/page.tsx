"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/v2/ui/button";
import { Input } from "@/components/v2/ui/input";
import { Label } from "@/components/v2/ui/label";
import { FieldError } from "@/components/v2/ui/field-error";
import { authApi } from "@/lib/v2/api";
import { useAuthStore } from "@/store/v2/authStore";
import { getSafeRedirect, cn } from "@/lib/v2/utils";

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect = getSafeRedirect(rawRedirect, "/v2");

  const setUser = useAuthStore((state) => state.setUser);
  const [submitting, setSubmitting] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormData) => {
    setSubmitting(true);
    setApiError(null);
    try {
      const res = await authApi.login(values.email, values.password);
      setUser(res.user);
      toast.success("Welcome back to Velvra");

      if (res.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push(safeRedirect);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Invalid email or password";
      setApiError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const registerHref = rawRedirect
    ? `/v2/register?redirect=${encodeURIComponent(rawRedirect)}`
    : "/v2/register";

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center v2-page-top px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl my-auto bg-white border border-[#E2DBD0] rounded-[2px] shadow-sm grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
        {/* Left Column: Calm Editorial Showcase (Desktop) */}
        <div className="hidden lg:flex relative bg-[#141414] text-[#FAF8F5] flex-col justify-between p-10 overflow-hidden">
          {/* Background image with subtle dark overlay */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/v2/hero.jpg"
              alt="Velvra Haute Couture Collection"
              fill
              priority
              className="object-cover opacity-50 filter grayscale contrast-125"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/60" />
          </div>

          {/* Top Wordmark */}
          <div className="relative z-10">
            <span className="text-[0.75rem] font-semibold tracking-[0.25rem] uppercase text-[#C9A84C]">
              Bespoke House
            </span>
            <h2 className="text-2xl font-light tracking-[0.1875rem] uppercase text-white mt-1">
              VELVRA
            </h2>
          </div>

          {/* Bottom Editorial Quote */}
          <div className="relative z-10 space-y-3">
            <p className="text-[0.9375rem] text-[#FAF8F5]/90 font-light italic leading-relaxed">
              &ldquo;True elegance is not about standing out, but being remembered through craft, precision, and silence.&rdquo;
            </p>
            <div className="text-[0.6875rem] uppercase tracking-[0.125rem] text-[#C9A84C] font-medium">
              Private Client Experience
            </div>
          </div>
        </div>

        {/* Right Column: Sign In Form */}
        <div className="p-4 min-[360px]:p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-8">
            <span className="text-[0.75rem] uppercase tracking-[0.1875rem] font-semibold text-[#8A6D1F] block mb-1">
              Welcome Back
            </span>
            <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-[0.125rem] text-[#141414]">
              Sign In
            </h1>
            <p className="text-[0.875rem] text-[#55504A] mt-1.5">
              Access your personal wardrobe, bag, and order ledger.
            </p>
          </div>

          {/* API Error Alert */}
          {apiError && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-700 text-[0.8125rem] rounded-[2px] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Email Field */}
            <div className="space-y-1.5">
              <Label htmlFor="login-email" className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A]">
                Email Address
              </Label>
              <Input
                id="login-email"
                type="email"
                placeholder="client@velvra.com"
                autoComplete="email"
                disabled={submitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "login-email-error" : undefined}
                className="bg-white"
                {...register("email")}
              />
              <FieldError id="login-email-error" message={errors.email?.message} />
            </div>

            {/* Password Field with Show/Hide */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password" className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A]">
                  Password
                </Label>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={submitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-error" : undefined}
                  className="bg-white pr-12"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1 bottom-1 px-3 text-[#55504A] hover:text-[#141414] min-w-[44px] min-h-[44px] inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#141414]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <FieldError id="login-password-error" message={errors.password?.message} />
            </div>

            <Button
              type="submit"
              variant="luxury"
              className="w-full h-12 uppercase tracking-[0.125rem] text-[0.8125rem] mt-4"
              disabled={submitting}
            >
              {submitting ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#E2DBD0] text-center text-[0.875rem] text-[#55504A]">
            New to Velvra?{" "}
            <Link
              href={registerHref}
              className="text-[#141414] font-semibold underline underline-offset-4 hover:text-[#8A6D1F] transition-colors"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function V2LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center min-h-[50vh]">
          <div className="h-8 w-8 border-2 border-[#141414] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}
