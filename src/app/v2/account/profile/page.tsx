"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut, Shield, User as UserIcon, Mail, BadgeCheck } from "lucide-react";
import { useAuthStore } from "@/store/v2/authStore";
import { Button } from "@/components/v2/ui/button";
import { toast } from "sonner";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const logout = useAuthStore((state) => state.logout);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Signed out successfully");
      router.push("/v2");
    } catch {
      toast.error("Failed to sign out");
    } finally {
      setLoggingOut(false);
    }
  };

  if (isLoading && !user) {
    return (
      <div className="bg-white border border-[#E2DBD0] rounded-[2px] p-6 sm:p-8 max-w-2xl animate-pulse">
        <div className="h-6 w-48 bg-[#EBE5DC] rounded mb-6" />
        <div className="space-y-4">
          <div className="h-4 w-32 bg-[#EBE5DC] rounded" />
          <div className="h-10 bg-[#EBE5DC] rounded" />
          <div className="h-4 w-32 bg-[#EBE5DC] rounded" />
          <div className="h-10 bg-[#EBE5DC] rounded" />
        </div>
      </div>
    );
  }

  const roleLabel = user?.role === "admin" ? "Administrator" : "Private Client";

  return (
    <div className="max-w-2xl">
      <div className="bg-white border border-[#E2DBD0] rounded-[2px] shadow-xs p-4 min-[360px]:p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between flex-wrap gap-3 sm:gap-4 pb-6 border-b border-[#E2DBD0]">
          <div className="min-w-0">
            <h2 className="text-[clamp(1.125rem,4.5vw,1.25rem)] uppercase tracking-[0.125rem] font-medium text-[#141414] leading-snug">
              Personal Information
            </h2>
            <p className="text-[0.875rem] text-[#55504A] mt-1 leading-normal">
              Your registered details with the house of Velvra
            </p>
          </div>
          <span className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5F0E8] border border-[#E2DBD0] text-[0.75rem] uppercase tracking-[0.09375rem] font-semibold text-[#141414] rounded-[2px]">
            <BadgeCheck className="w-3.5 h-3.5 text-[#8A6D1F]" aria-hidden="true" />
            Verified
          </span>
        </div>

        <div className="mt-6 space-y-6">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A] flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-[#8A6D1F]" aria-hidden="true" />
              Full Name
            </label>
            <div className="p-3.5 bg-[#FAF8F5] border border-[#E2DBD0] text-[#141414] text-[0.9375rem] font-medium rounded-[2px]">
              {user?.name || "Client"}
            </div>
          </div>

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A] flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#8A6D1F]" aria-hidden="true" />
              Email Address
            </label>
            <div className="p-3.5 bg-[#FAF8F5] border border-[#E2DBD0] text-[#141414] text-[0.9375rem] font-medium rounded-[2px] break-all">
              {user?.email || "—"}
            </div>
          </div>

          {/* Membership Tier / Role */}
          <div className="space-y-1.5">
            <label className="text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#55504A] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#8A6D1F]" aria-hidden="true" />
              Client Tier
            </label>
            <div className="p-3.5 bg-[#FAF8F5] border border-[#E2DBD0] text-[#141414] text-[0.9375rem] font-medium rounded-[2px] flex items-center justify-between">
              <span>{roleLabel}</span>
              {user?.role === "admin" && (
                <span className="text-[0.75rem] uppercase tracking-[0.09375rem] text-[#8A6D1F] font-semibold">
                  Staff Access
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 pt-6 border-t border-[#E2DBD0] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[0.8125rem] text-[#55504A]">
            To modify contact details or delivery preferences, contact client concierges.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full sm:w-auto min-h-[44px] uppercase tracking-[0.09375rem] text-[0.8125rem] font-medium border-[#141414] hover:bg-[#141414] hover:text-[#FAF8F5]"
          >
            <LogOut className="w-4 h-4 mr-2" aria-hidden="true" />
            {loggingOut ? "Signing Out..." : "Sign Out"}
          </Button>
        </div>
      </div>
    </div>
  );
}
