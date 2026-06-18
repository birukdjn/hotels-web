import React from "react";
import {
  Building2,
  FileText,
  Users,
  BedDouble,
  CalendarRange,
  CircleDollarSign,
  MapPin,
} from "lucide-react";
import { Hotel, PartnerApplication, Room, Reservation, UserAccount } from "../../types/dashboard";

interface OverviewPanelProps {
  user: any;
  hotels: Hotel[];
  partnerApps: PartnerApplication[];
  rooms: Room[];
  reservations: Reservation[];
  usersList: UserAccount[];
  setActiveTab: (tab: string) => void;
}

export const OverviewPanel: React.FC<OverviewPanelProps> = ({
  user,
  hotels,
  partnerApps,
  rooms,
  reservations,
  usersList,
  setActiveTab,
}) => {
  const activeHotels = hotels.filter((h) => h.active).length;
  const pendingApps = partnerApps.filter((a) => a.status === "PENDING").length;
  const totalRooms = rooms.length;
  const availableRooms = rooms.filter((r) => r.status === "AVAILABLE").length;
  const totalRevenue = reservations
    .filter((r) => r.status !== "CANCELLED")
    .reduce((s, r) => s + r.totalAmount, 0);
  const activeReservations = reservations.filter(
    (r) => r.status === "CONFIRMED" || r.status === "PENDING"
  ).length;

  const stats =
    user.role === "SUPER_ADMIN"
      ? [
          {
            label: "Active Hotels",
            value: activeHotels,
            sub: `${hotels.length} total`,
            color: "blue",
            icon: Building2,
          },
          {
            label: "Pending Applications",
            value: pendingApps,
            sub: `${partnerApps.length} total`,
            color: "amber",
            icon: FileText,
          },
          {
            label: "System Users",
            value: usersList.length,
            sub: "all roles",
            color: "violet",
            icon: Users,
          },
        ]
      : [
          {
            label: "Total Rooms",
            value: totalRooms,
            sub: `${availableRooms} available`,
            color: "blue",
            icon: BedDouble,
          },
          {
            label: "Active Reservations",
            value: activeReservations,
            sub: `${reservations.length} total`,
            color: "amber",
            icon: CalendarRange,
          },
          {
            label: "Total Revenue",
            value: `$${totalRevenue.toLocaleString()}`,
            sub: "all time",
            color: "emerald",
            icon: CircleDollarSign,
          },
        ];

  const colorMap: Record<string, string> = {
    blue: "bg-blue-500/10 border-blue-500/20 text-blue-500 dark:text-blue-400",
    amber: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
    emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    violet: "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400",
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-bold text-foreground">Overview</h2>
        <p className="text-xs text-muted-foreground">Your platform at a glance.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="glass border border-border/40 p-6 rounded-2xl flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">{s.label}</span>
                <p className="text-3xl font-extrabold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground/80">{s.sub}</p>
              </div>
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
                  colorMap[s.color]
                }`}
              >
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick actions */}
      <div className="glass border border-border/40 p-6 rounded-2xl space-y-4">
        <h3 className="text-sm font-bold text-foreground">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          {user.role === "SUPER_ADMIN" && (
            <>
              <button
                onClick={() => setActiveTab("hotels")}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" /> Manage Hotels
              </button>
              <button
                onClick={() => setActiveTab("applications")}
                className="flex items-center gap-1.5 px-4 py-2 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> Review Applications
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className="flex items-center gap-1.5 px-4 py-2 bg-violet-600/10 hover:bg-violet-600/20 border border-violet-500/20 text-violet-600 dark:text-violet-400 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" /> Manage Users
              </button>
              <button
                onClick={() => setActiveTab("metadata")}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-600/10 hover:bg-slate-600/20 border border-slate-500/20 text-muted-foreground hover:text-foreground rounded-xl text-xs font-semibold cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" /> Location Data
              </button>
            </>
          )}
          {user.role === "HOTEL_ADMIN" && (
            <>
              <button
                onClick={() => setActiveTab("rooms")}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <BedDouble className="w-3.5 h-3.5" /> Room Inventory
              </button>
              <button
                onClick={() => setActiveTab("reservations")}
                className="flex items-center gap-1.5 px-4 py-2 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <CalendarRange className="w-3.5 h-3.5" /> Reservations
              </button>
              <button
                onClick={() => setActiveTab("finance")}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <CircleDollarSign className="w-3.5 h-3.5" /> Finance
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className="flex items-center gap-1.5 px-4 py-2 bg-violet-600/10 hover:bg-violet-600/20 border border-violet-500/20 text-violet-600 dark:text-violet-400 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" /> Staff
              </button>
            </>
          )}
        </div>
      </div>

      {/* Recent reservations */}
      {reservations.length > 0 && (
        <div className="glass border border-border/40 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border/40 flex justify-between items-center bg-muted/20">
            <h3 className="text-sm font-bold text-foreground">Recent Reservations</h3>
            <button
              onClick={() => setActiveTab("reservations")}
              className="text-xs text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border/40 bg-muted/40 text-muted-foreground font-semibold">
                  <th className="p-4">ID</th>
                  <th className="p-4">Check-In</th>
                  <th className="p-4">Check-Out</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 text-foreground">
                {reservations.slice(0, 5).map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-muted-foreground">
                      RES-{r.id}
                    </td>
                    <td className="p-4">{r.checkInDate}</td>
                    <td className="p-4">{r.checkOutDate}</td>
                    <td className="p-4 text-blue-600 dark:text-blue-400 font-bold">
                      ${r.totalAmount}
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          r.status === "PENDING"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                            : r.status === "CONFIRMED"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
