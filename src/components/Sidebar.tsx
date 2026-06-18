"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  Building2,
  FileText,
  BedDouble,
  CalendarRange,
  Users,
  CircleDollarSign,
  LogOut,
  Sun,
  Moon,
  ShieldAlert,
  UserCheck,
  Building,
  MapPin,
  LayoutDashboard,
  X,
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen?: boolean;
  setIsOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen = false,
  setIsOpen,
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [hotelName, setHotelName] = useState<string | null>(null);

  useEffect(() => {
    if (user?.hotelId) {
      fetch(`/api/hotels/${user.hotelId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.name) {
            setHotelName(data.name);
          }
        })
        .catch((err) => console.error("Failed to load hotel info:", err));
    }
  }, [user?.hotelId]);

  if (!user) return null;

  const role = user.role;

  // Define navigation items based on role
  const getNavItems = () => {
    switch (role) {
      case "SUPER_ADMIN":
        return [
          { id: "overview", label: "Dashboard", icon: LayoutDashboard },
          { id: "hotels", label: "Hotels", icon: Building2 },
          { id: "applications", label: "Partner Apps", icon: FileText },
          { id: "metadata", label: "Location Metadata", icon: MapPin },
          { id: "users", label: "System Users", icon: Users },
        ];
      case "HOTEL_ADMIN":
        return [
          { id: "overview", label: "Dashboard", icon: LayoutDashboard },
          { id: "hotel-profile", label: "Hotel Profile", icon: Building },
          { id: "rooms", label: "Rooms Inventory", icon: BedDouble },
          { id: "reservations", label: "Reservations", icon: CalendarRange },
          { id: "guests", label: "Guests Registry", icon: Users },
          { id: "users", label: "Staff Management", icon: Users },
          { id: "finance", label: "Finance & Bills", icon: CircleDollarSign },
        ];
      case "RECEPTIONIST":
        return [
          { id: "rooms", label: "Booking Desk", icon: BedDouble },
          { id: "reservations", label: "Reservations", icon: CalendarRange },
          { id: "guests", label: "Guests Registry", icon: Users },
        ];
      case "ACCOUNTANT":
        return [
          { id: "finance", label: "Revenue Dashboard", icon: CircleDollarSign },
          { id: "reservations", label: "Reservations View", icon: CalendarRange },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <div
      className={`fixed md:sticky top-0 left-0 z-50 md:z-auto h-screen transition-transform duration-300 w-64 shrink-0 flex flex-col justify-between border-r border-border/40 bg-background md:bg-transparent glass ${
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
    >
      <div>
        {/* Header */}
        <div className="p-6 border-b border-border/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                GoBet Hotels
              </h1>
              <span className="text-[10px] text-blue-400 font-semibold tracking-wider uppercase">
                PMS Portal
              </span>
            </div>
          </div>

          {/* Close button on mobile */}
          {setIsOpen && (
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden p-1.5 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {hotelName && (
          <div className="mx-6 mt-4 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-500 dark:text-blue-300 font-medium flex items-center gap-1.5 truncate">
            <Building className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{hotelName}</span>
          </div>
        )}

        {/* Navigation List */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (setIsOpen) setIsOpen(false); // Close sidebar after selecting tab on mobile
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-muted text-foreground shadow-sm border border-border/40 font-bold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-blue-500" : ""}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Section / Footer */}
      <div className="p-4 border-t border-border/40 space-y-3">
        {/* User Card */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/50 border border-border/20">
          <div className="w-10 h-10 rounded-full bg-muted border border-border flex items-center justify-center font-bold text-blue-500">
            {user.firstName[0]}
            {user.lastName[0]}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate leading-tight">
              {user.firstName} {user.lastName}
            </p>
            <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1">
              {role === "SUPER_ADMIN" ? (
                <ShieldAlert className="w-3 h-3 text-amber-500" />
              ) : (
                <UserCheck className="w-3 h-3 text-emerald-500" />
              )}
              {role.replace("_", " ")}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-2">
          {/* Theme Toggler */}
          <button
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Toggle Theme"
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-400" />
                <span>Dark</span>
              </>
            )}
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium border border-rose-500/10 hover:border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/15 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};
