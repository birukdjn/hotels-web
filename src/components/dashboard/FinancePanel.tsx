import React from "react";
import { TrendingUp, CreditCard, Percent } from "lucide-react";
import { Reservation, Room } from "../../types/dashboard";

interface FinancePanelProps {
  reservations: Reservation[];
  rooms: Room[];
}

export const FinancePanel: React.FC<FinancePanelProps> = ({ reservations, rooms }) => {
  // Math logic for totals
  const totalEarnings = reservations
    .filter((r) => r.status !== "CANCELLED")
    .reduce((sum, r) => sum + r.totalAmount, 0);

  const averageBill =
    reservations.length > 0 ? (totalEarnings / reservations.length).toFixed(2) : 0;
  const reservedRoomsCount = rooms.filter((r) => r.status === "RESERVED").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-foreground font-extrabold">Revenue & Property Metrics</h2>
        <p className="text-xs text-muted-foreground">
          Monitor totals, average stay invoicing, and occupied statistics.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass border border-border/40 p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Total Gross Income</span>
            <p className="text-3xl font-extrabold text-foreground">${totalEarnings}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="glass border border-border/40 p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Average Booking Cost</span>
            <p className="text-3xl font-extrabold text-foreground">${averageBill}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <CircleCardIcon icon={CreditCard} />
          </div>
        </div>

        <div className="glass border border-border/40 p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Property Occupancy Rate</span>
            <p className="text-3xl font-extrabold text-foreground">
              {rooms.length > 0 ? ((reservedRoomsCount / rooms.length) * 100).toFixed(0) : 0}%
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Percent className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Simple Premium SVG Graph */}
      <div className="glass border border-border/40 p-6 rounded-2xl">
        <h3 className="font-bold text-foreground text-sm mb-4">Invoicing and Payments Activity</h3>
        <div className="h-64 flex items-end justify-between gap-4 pt-6 border-b border-border/40 font-mono text-[9px] text-muted-foreground">
          {reservations.slice(0, 10).map((resv) => {
            const heightPct = Math.min((resv.totalAmount / 500) * 100, 100);
            return (
              <div
                key={resv.id}
                className="flex-1 flex flex-col items-center gap-2 group h-full justify-end cursor-pointer"
              >
                <div className="text-[10px] text-muted-foreground font-bold opacity-0 group-hover:opacity-100 transition-opacity -translate-y-1">
                  ${resv.totalAmount}
                </div>
                <div
                  style={{ height: `${heightPct}%` }}
                  className="w-full bg-gradient-to-t from-blue-600/30 to-blue-500 rounded-t-lg group-hover:from-blue-500 group-hover:to-indigo-500 transition-all shadow-lg duration-300"
                />
                <div className="text-[10px] text-muted-foreground pt-2 pb-1 truncate max-w-[50px]">
                  RES-{resv.id}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const CircleCardIcon = ({ icon: Icon }: { icon: any }) => (
  <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
    <Icon className="w-6 h-6" />
  </div>
);
