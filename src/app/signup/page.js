"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { z } from "zod";
import SectionHeading from "@/app/components/SectionHeading";
import FormInput from "@/app/components/common/FormInput";
import { registerUser } from "@/app/lib/services";
import { setUser } from "@/app/redux/features/authSlice";

const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name too long"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password too long"),
});

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setApiError("");

    const result = registerSchema.safeParse({ name, email, password });
    if (!result.success) {
      const errors = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      });
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const res = await registerUser(name, email, password);
      dispatch(setUser(res.user));
      const redirect = searchParams.get("redirect") || "/";
      router.push(redirect);
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0] ||
        "Registration failed"
      );
      setLoading(false);
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-160px)] font-[Tenor_Sans] px-4 py-8 md:py-14 flex flex-col justify-center items-center">
      <div className="w-full max-w-md">
        <SectionHeading title="SIGN UP" />

        <div className="bg-white border border-[#EEEEEE] rounded-xl p-6 md:p-8 shadow-xs">
          {apiError && (
            <div className="p-3 mb-5 bg-red-50 border border-red-200 text-red-600 text-xs md:text-sm rounded-lg">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <FormInput
              label="Full Name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: "" }));
              }}
              placeholder="Enter your name"
              required
              error={fieldErrors.name}
            />

            <FormInput
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
              }}
              placeholder="Enter your email"
              required
              error={fieldErrors.email}
            />

            <FormInput
              label="Password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }));
              }}
              placeholder="At least 6 characters"
              required
              error={fieldErrors.password}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#111111] hover:bg-[#333333] text-white py-3.5 px-6 rounded-lg uppercase tracking-[2px] font-[Tenor_Sans] text-[13px] md:text-[14px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer mt-6"
            >
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-[#777777]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[#C9A84C] hover:text-[#DD8560] font-medium transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-[Tenor_Sans]">Loading...</div>}>
      <SignUpForm />
    </Suspense>
  );
}
