"use client";

import React from "react";
import Link from "next/link";
import { Building2, Sun, Moon, LogOut, LayoutDashboard, User } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (pathname?.startsWith("/dashboard") || pathname === "/login" || pathname === "/apply") return null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/70 backdrop-blur-md transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/10 group-hover:scale-105 transition-transform">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            GoBet
          </span>
        </Link>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-xl border border-border/40 flex items-center justify-center hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Become a Partner Link */}
          <Link
            href="/apply"
            className="text-xs font-semibold px-4 py-2 rounded-xl border border-border/50 hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-all"
          >
            Partner
          </Link>

          {/* Authentication Section */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="text-xs font-semibold px-4 py-2 rounded-xl bg-muted border border-border/50 hover:bg-muted/70 text-foreground flex items-center gap-1.5 transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="w-9 h-9 rounded-xl border border-destructive/20 flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-xs font-semibold px-4 py-2 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg shadow-accent/10 hover:shadow-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-1"
            >
              <User className="w-3.5 h-3.5" />
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
