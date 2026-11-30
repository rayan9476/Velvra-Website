"use client";
import { ModeToggle } from "@/app/components/ui/ModeToggle";
import { Outfit } from "next/font/google";
import { SimpleCheckbox } from "@/app/components/ui/SimpleCheckbox";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { z } from "zod";
import { loginUser } from "@/app/lib/services";
import { setUser } from "@/app/redux/features/authSlice";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function AdminSignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && user.role === "admin") {
      router.replace("/admin");
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setApiError("");

    const result = loginSchema.safeParse({ email, password });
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
      const res = await loginUser(email, password);
      if (res.user?.role !== "admin") {
        setApiError("Access denied. Admin credentials required.");
        setLoading(false);
        return;
      }

      dispatch(setUser(res.user));
      router.push("/admin");
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0] ||
        "Invalid email or password"
      );
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className={`${outfit.className} relative z-1 bg-white p-6 dark:bg-gray-900 sm:p-0 -mt-[60px] lg:-mt-[70px] 2xl:-mt-[80px] 3xl:-mt-[90px]`}
      >
        <div className="relative flex h-screen w-full flex-col justify-center dark:bg-gray-900 sm:p-0 lg:flex-row">
          <div className="flex w-full flex-1 flex-col lg:w-1/2 ">
            <div className="mx-auto mb-5 w-full max-w-md xl:max-w-lg 2xl:max-w-xl 3xl:max-w-4xl sm:pt-10">
              <Link
                className="inline-flex items-center text-sm 3xl:text-lg text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                href="/"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="none"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M12.708 5 7.5 10.208l5.208 5.209"
                  ></path>
                </svg>
                Back to store
              </Link>
            </div>

            <div className="mx-auto flex w-full max-w-md xl:max-w-lg 2xl:max-w-xl 3xl:max-w-4xl flex-1 flex-col justify-center">
              <div>
                <div className="mb-5 sm:mb-8">
                  <h1 className="text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl 3xl:text-6xl mb-2 font-semibold text-gray-800 dark:text-white/90 sm:text-title-md">
                    Admin Sign In
                  </h1>

                  <p className="text-sm md:text-[16px] xl:text-lg text-gray-500 dark:text-gray-400">
                    Enter your email and password to sign in to admin dashboard!
                  </p>
                </div>

                <div>
                  {apiError && (
                    <div className="p-3 mb-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs md:text-sm rounded-lg">
                      {apiError}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="space-y-6">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                          Email <span className="text-[#FF725E]">*</span>
                        </label>

                        <div className="relative">
                          <input
                            placeholder="admin@velvra.com"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
                            }}
                            className="h-11 w-full rounded-lg transition-all duration-200 border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring-0 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-transparent text-gray-800 border-gray-300 focus:border-[#C9A84C] dark:border-gray-700 dark:focus:border-[#C9A84C]"
                            type="email"
                            autoComplete="email"
                          />
                        </div>
                        {fieldErrors.email && (
                          <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                          Password <span className="text-[#FF725E]">*</span>
                        </label>

                        <div className="relative">
                          <div className="relative">
                            <input
                              placeholder="Enter your password"
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }));
                              }}
                              className="h-11 w-full rounded-lg transition-all duration-200 border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-none focus:ring-0 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-transparent text-gray-800 border-gray-300 focus:border-[#C9A84C] dark:border-gray-700 dark:focus:border-[#C9A84C]"
                              type={showPassword ? "text" : "password"}
                              autoComplete="current-password"
                            />
                          </div>

                          <span
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 z-30 -translate-y-1/2 cursor-pointer"
                          >
                            {showPassword ? (
                              <svg
                                className="fill-gray-500 dark:fill-gray-400"
                                width="20"
                                height="20"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            ) : (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="gray-500 dark:gray-400"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                                <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                                <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                                <path d="m2 2 20 20" />
                              </svg>
                            )}
                          </span>
                        </div>
                        {fieldErrors.password && (
                          <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <SimpleCheckbox />
                        </div>
                      </div>

                      <div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="shadow-theme-xs inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white bg-[#FF725E] transition hover:bg-[#FF725E]/85 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {loading ? "Signing in..." : "Sign in"}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden sigin_right h-full w-full items-center bg-brand-950 dark:bg-white/5 lg:grid lg:w-1/2">
            <div className="fixed bottom-6 right-6 z-50 hidden sm:block">
              <ModeToggle />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
