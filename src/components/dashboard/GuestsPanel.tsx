import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Guest } from "../../types/dashboard";

interface GuestsPanelProps {
  guests: Guest[];
  loadData: () => void;
  token: string | null;
  hotelId: number | undefined;
  showToast: (message: string, type: any) => void;
}

export const GuestsPanel: React.FC<GuestsPanelProps> = ({
  guests,
  loadData,
  token,
  hotelId,
  showToast,
}) => {
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [guestForm, setGuestForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    nationality: "",
    nationalId: "",
  });

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelId || !token) return;
    try {
      const res = await fetch(`/api/guests/${hotelId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(guestForm),
      });

      if (res.ok) {
        showToast("Guest created!", "success");
        setShowGuestModal(false);
        setGuestForm({ fullName: "", phone: "", email: "", nationality: "", nationalId: "" });
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to add guest.", "error");
    }
  };

  const handleDeleteGuest = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this guest record?")) return;
    try {
      const res = await fetch(`/api/guests/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) {
        showToast("Guest record deleted", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to delete guest.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground font-extrabold">Guests Registry</h2>
          <p className="text-xs text-muted-foreground">
            Manage profiles and verification records for checked-in guests.
          </p>
        </div>
        <button
          onClick={() => {
            setGuestForm({ fullName: "", phone: "", email: "", nationality: "", nationalId: "" });
            setShowGuestModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg"
        >
          <Plus className="w-4 h-4" /> Add Guest
        </button>
      </div>

      {guests.length === 0 ? (
        <div className="text-center py-12 glass border border-border/40 rounded-2xl text-xs text-muted-foreground">
          No guest profiles created.
        </div>
      ) : (
        <div className="glass border border-border/40 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border/40 bg-muted/80 text-muted-foreground font-semibold">
                  <th className="p-4">Full Name</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Nationality</th>
                  <th className="p-4">National ID / Passport</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 text-foreground">
                {guests.map((guest) => (
                  <tr key={guest.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-bold text-foreground">{guest.fullName}</td>
                    <td className="p-4 text-foreground/80">{guest.phone || "N/A"}</td>
                    <td className="p-4 text-foreground/80">{guest.email || "N/A"}</td>
                    <td className="p-4 text-foreground/80">{guest.nationality || "N/A"}</td>
                    <td className="p-4 font-mono text-muted-foreground">{guest.nationalId || "N/A"}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteGuest(guest.id)}
                        className="p-1.5 rounded-lg border border-rose-500/15 hover:border-rose-500/30 bg-rose-50/5 hover:bg-rose-500/15 text-rose-500 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Guest Add Modal */}
      {showGuestModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">Register New Guest Profile</h3>
              <button
                onClick={() => setShowGuestModal(false)}
                className="p-1 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleGuestSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Full Name *</label>
                <input
                  type="text"
                  required
                  value={guestForm.fullName}
                  onChange={(e) => setGuestForm({ ...guestForm, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="Almaz Abebe"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Phone Number</label>
                <input
                  type="text"
                  value={guestForm.phone}
                  onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="+2519..."
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Email Address</label>
                <input
                  type="email"
                  value={guestForm.email}
                  onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="guest@domain.com"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Nationality</label>
                <input
                  type="text"
                  value={guestForm.nationality}
                  onChange={(e) => setGuestForm({ ...guestForm, nationality: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="Ethiopian"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">National ID / Passport</label>
                <input
                  type="text"
                  value={guestForm.nationalId}
                  onChange={(e) => setGuestForm({ ...guestForm, nationalId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="ID-0092314"
                />
              </div>
              <div className="pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowGuestModal(false)}
                  className="flex-1 py-2.5 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold cursor-pointer"
                >
                  Save Guest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
