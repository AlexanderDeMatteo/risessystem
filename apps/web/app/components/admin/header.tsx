"use client";

import Link from "next/link";
import {
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, User, Settings } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";

export const AdminHeader = () => {
  const { isMobile } = useSidebar();
  const { user, userRole, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push("/admin/login");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const getUserInitials = (email: string | null | undefined): string => {
    if (!email) return "AD";
    return email
      .split("@")[0]
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950/95 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/60">
      <div className="flex h-14 items-center gap-4 px-4">
        <SidebarTrigger className="h-7 w-7 text-zinc-300 hover:text-white hover:bg-zinc-800" />

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-white uppercase tracking-tight font-mono">
              RISESSYSTEM
            </h1>
            <span className="text-xs text-zinc-500 font-mono hidden sm:inline">
              // ADMIN PANEL
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-9 w-9 rounded-full border border-zinc-800 hover:border-[#ccff00]"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user.photoURL || undefined} alt={user.email || "Admin"} />
                    <AvatarFallback className="bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/20">
                      {getUserInitials(user.email)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-56 bg-zinc-900 border-zinc-800"
                align="end"
                forceMount
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none text-white">
                      {user.email || "Admin"}
                    </p>
                    <p className="text-xs leading-none text-zinc-400 uppercase font-mono">
                      {userRole?.role?.toUpperCase().replace("-", " ") || "ADMIN"}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-zinc-800" />
                <DropdownMenuItem
                  asChild
                  className="text-zinc-300 hover:text-white hover:bg-zinc-800 focus:bg-zinc-800"
                >
                  <Link href="/admin/profile">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  asChild
                  className="text-zinc-300 hover:text-white hover:bg-zinc-800 focus:bg-zinc-800"
                >
                  <Link href="/admin/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-zinc-800" />
                <DropdownMenuItem
                  className="text-red-400 hover:text-red-300 hover:bg-red-950/20 focus:bg-red-950/20 cursor-pointer"
                  onClick={handleSignOut}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-zinc-300 hover:text-white hover:bg-zinc-800"
            >
              <Link href="/admin/login">Sign In</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
