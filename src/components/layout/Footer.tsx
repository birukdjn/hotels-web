"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/dashboard") || pathname === "/login" || pathname === "/apply") return null;

  return (
    <footer className="border-t border-border/40 py-8 text-center text-xs text-muted-foreground transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <p>&copy; {new Date().getFullYear()} GoBet Booking. All rights reserved.</p>
        <p className="flex items-center gap-4">
          <span className="hover:text-foreground cursor-pointer transition-colors">Privacy Policy</span>
          <span className="hover:text-foreground cursor-pointer transition-colors">Terms of Service</span>
          <span className="hover:text-foreground cursor-pointer transition-colors">Support Contact</span>
        </p>
      </div>
    </footer>
  );
}
