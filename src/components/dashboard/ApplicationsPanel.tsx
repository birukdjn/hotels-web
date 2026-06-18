import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { PartnerApplication } from "../../types/dashboard";

interface ApplicationsPanelProps {
  partnerApps: PartnerApplication[];
  loadData: () => void;
  token: string | null;
  showToast: (message: string, type: any) => void;
}

export const ApplicationsPanel: React.FC<ApplicationsPanelProps> = ({
  partnerApps,
  loadData,
  token,
  showToast,
}) => {
  const [rejectAppId, setRejectAppId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const handleApproveApp = async (id: number) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/partner-applications/${id}/approve`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        showToast("Application approved. Hotel & Hotel Admin profile created!", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Approve failed.", "error");
    }
  };

  const handleRejectApp = async () => {
    if (!rejectAppId || !token) return;
    try {
      const res = await fetch(
        `/api/admin/partner-applications/${rejectAppId}/reject?reason=${encodeURIComponent(
          rejectionReason
        )}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        showToast("Application rejected.", "success");
        setRejectAppId(null);
        setRejectionReason("");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Reject failed.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-foreground">Partner Applications</h2>
        <p className="text-xs text-muted-foreground">
          Review business registration details and approve hotel accounts.
        </p>
      </div>

      {partnerApps.length === 0 ? (
        <div className="text-center py-12 glass border border-border/40 rounded-2xl text-muted-foreground text-xs">
          No applications submitted yet.
        </div>
      ) : (
        <div className="glass border border-border/40 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border/40 bg-muted/80 text-muted-foreground font-semibold">
                  <th className="p-4">Hotel Name</th>
                  <th className="p-4">Contact Person</th>
                  <th className="p-4">Email / Phone</th>
                  <th className="p-4">TIN / Reg No.</th>
                  <th className="p-4">Address</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 text-foreground">
                {partnerApps.map((app) => (
                  <tr key={app.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-semibold text-foreground">{app.hotelName}</td>
                    <td className="p-4 text-foreground/80">
                      {app.contactFirstName} {app.contactLastName}
                    </td>
                    <td className="p-4 space-y-0.5 text-foreground/80">
                      <div>{app.email}</div>
                      <div className="text-[10px] text-muted-foreground">{app.phoneNumber}</div>
                    </td>
                    <td className="p-4 space-y-0.5 text-foreground/80 font-mono">
                      <div>TIN: {app.tinNumber}</div>
                      <div className="text-[10px] text-muted-foreground">
                        Reg: {app.businessRegistrationNumber}
                      </div>
                    </td>
                    <td className="p-4 text-foreground/80">{app.address}</td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          app.status === "PENDING"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                            : app.status === "APPROVED"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {app.status === "PENDING" && (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleApproveApp(app.id)}
                            className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                            title="Approve"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setRejectAppId(app.id);
                              setRejectionReason("");
                            }}
                            className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500/20 transition-all cursor-pointer"
                            title="Reject"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      {app.status === "REJECTED" && app.rejectionReason && (
                        <span
                          className="text-[10px] text-rose-500 dark:text-rose-400 block italic max-w-[150px] truncate"
                          title={app.rejectionReason}
                        >
                          Reason: {app.rejectionReason}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reject application reason dialog */}
      {rejectAppId && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <h3 className="font-extrabold text-foreground text-base">State Rejection Reason</h3>
            <textarea
              rows={3}
              required
              placeholder="e.g. Invalid TIN number verification."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500 resize-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRejectAppId(null)}
                className="flex-1 py-2 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectApp}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-semibold cursor-pointer"
              >
                Submit Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
