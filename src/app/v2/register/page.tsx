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

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name too long"),
  email: z.string().trim().email("Invalid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password too long"),
});

type RegisterFormData = z.infer<typeof registerSchema>;

function RegisterFormContent() {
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
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: RegisterFormData) => {
    setSubmitting(true);
    setApiError(null);
    try {
      const res = await authApi.register(values.name, values.email, values.password);
      setUser(res.user);
      toast.success("Account created successfully");

      if (res.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push(safeRedirect);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Registration failed. Please try again.";
      setApiError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const loginHref = rawRedirect
    ? `/v2/login?redirect=${encodeURIComponent(rawRedirect)}`
    : "/v2/login";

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
              Membership
            </span>
            <h2 className="text-2xl font-light tracking-[0.1875rem] uppercase text-white mt-1">
              VELVRA
            </h2>
          </div>

          {/* Bottom Editorial Quote */}
          <div className="relative z-10 space-y-3">
            <p className="text-[0.9375rem] text-[#FAF8F5]/90 font-light italic leading-relaxed">
              &ldquo;Join our private registry to experience bespoke garment tailoring, priority seasonal releases, and dedicated concierge delivery.&rdquo;
            </p>
            <div className="text-[0.6875rem] uppercase tracking-[0.125rem] text-[#C9A84C] font-medium">
              Private Client Register
            </div>
          </div>
        </div>

        {/* Right Column: Register Form */}
        <div className="p-4 min-[360px]:p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-8">
            <span className="text-[0.75rem] uppercase tracking-[0.1875rem] font-semibold text-[#8A6D1F] block mb-1">
              Private Client Access
            </span>
            <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-[0.125rem] text-[#141414]">
              Create Account
            </h1>
            <p className="text-[0.875rem] text-[#55504A] mt-1.5">
              Enter your credentials to join our client atelier.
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
            {/* Full Name Field */}
            <div className="space-y-1.5">
              <Label htmlFor="reg-name" className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A]">
                Full Name
              </Label>
              <Input
                id="reg-name"
                type="text"
                placeholder="Iris Watson"
                autoComplete="name"
                disabled={submitting}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "reg-name-error" : undefined}
                className="bg-white"
                {...register("name")}
              />
              <FieldError id="reg-name-error" message={errors.name?.message} />
            </div>

            {/* Email Field */}
            <div className="space-y-1.5">
              <Label htmlFor="reg-email" className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A]">
                Email Address
              </Label>
              <Input
                id="reg-email"
                type="email"
                placeholder="client@velvra.com"
                autoComplete="email"
                disabled={submitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "reg-email-error" : undefined}
                className="bg-white"
                {...register("email")}
              />
              <FieldError id="reg-email-error" message={errors.email?.message} />
            </div>

            {/* Password Field with Show/Hide */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="reg-password" className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A]">
                  Password
                </Label>
              </div>
              <div className="relative">
                <Input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  disabled={submitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "reg-password-error" : undefined}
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
              <FieldError id="reg-password-error" message={errors.password?.message} />
            </div>

            <Button
              type="submit"
              variant="luxury"
              className="w-full h-12 uppercase tracking-[0.125rem] text-[0.8125rem] mt-4"
              disabled={submitting}
            >
              {submitting ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#E2DBD0] text-center text-[0.875rem] text-[#55504A]">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="text-[#141414] font-semibold underline underline-offset-4 hover:text-[#8A6D1F] transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function V2RegisterPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center min-h-[50vh]">
          <div className="h-8 w-8 border-2 border-[#141414] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <RegisterFormContent />
    </React.Suspense>
  );
}
