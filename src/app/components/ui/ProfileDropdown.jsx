"use client";

import {
  CircleHelpIcon,
  LogOutIcon,
  SettingsIcon,
  UserPenIcon,
  PackageIcon,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/app/lib/services";
import { clearUser } from "@/app/redux/features/authSlice";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ProfileDropdown() {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const isAdmin = pathname.startsWith("/admin");

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // ignore
    }
    dispatch(clearUser());
    if (isAdmin) {
      router.push("/admin/signin");
    } else {
      router.push("/login");
    }
  };

  const displayName = user?.name || (isAdmin ? "Admin" : "User");
  const displayEmail = user?.email || "";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

  const adminMenuItems = [
    {
      id: 1,
      label: "Edit Profile",
      icon: UserPenIcon,
      onClick: () => router.push("?tab=profile"),
    },
    {
      id: 2,
      label: "Account Settings",
      icon: SettingsIcon,
      onClick: () => router.push("?tab=profile"),
    },
    {
      id: 3,
      label: "Support",
      icon: CircleHelpIcon,
      onClick: () => router.push("?tab=profile"),
    },
    {
      id: 4,
      label: "My Orders",
      icon: PackageIcon,
      onClick: () => router.push("/account/orders"),
    },
  ];

  const storeMenuItems = [
    {
      id: 1,
      label: "My Orders",
      icon: PackageIcon,
      onClick: () => router.push("/account/orders"),
    },
  ];

  const menuItems = isAdmin ? adminMenuItems : storeMenuItems;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="none"
          size="icon"
          className="relative cursor-pointer dropdown-toggle flex items-center justify-center border border-gray-200 rounded-full h-10 w-10 md:h-11 md:w-11 dark:border-gray-800 outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
        >
          <Avatar className="h-full w-full bg-white dark:bg-gray-900">
            <AvatarImage src="" alt={displayName} />
            <AvatarFallback className="font-[Tenor_Sans] font-medium text-xs md:text-sm text-gray-700 dark:text-gray-200">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-56 md:w-60 xl:w-72 bg-white dark:bg-[#1a2231] shadow-lg border border-gray-200 dark:border-gray-800"
      >
        <div className="px-3.5 py-3 border-b border-gray-100 dark:border-[#1d2939]">
          <h4 className="font-medium text-sm md:text-base dark:text-white text-gray-800 truncate">
            {displayName}
          </h4>
          {displayEmail && (
            <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 truncate">
              {displayEmail}
            </p>
          )}
        </div>

        <DropdownMenuGroup className="border-b dark:border-[#1d2939] border-gray-100">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <DropdownMenuItem
                key={item.id}
                onClick={item.onClick}
                className="cursor-pointer dark:hover:bg-white/5 hover:bg-gray-50 py-2.5 px-3"
              >
                <Icon className="mr-2.5 !h-4 !w-4 md:!h-5 md:!w-5 shrink-0 dark:text-white text-gray-700" />
                <span className="font-normal text-xs md:text-sm dark:text-white text-gray-700">
                  {item.label}
                </span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>

        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer font-medium text-red-600 dark:text-red-400 dark:hover:bg-white/5 hover:bg-gray-50 py-2.5 px-3 text-xs md:text-sm"
        >
          <LogOutIcon className="mr-2.5 !h-4 !w-4 md:!h-5 md:!w-5 shrink-0" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
