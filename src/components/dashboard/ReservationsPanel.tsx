import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { Reservation, Room, Guest } from "../../types/dashboard";

interface ReservationsPanelProps {
  reservations: Reservation[];
  rooms: Room[];
  guests: Guest[];
  loadData: () => void;
  token: string | null;
  hotelId: number | undefined;
  user: any;
  showToast: (message: string, type: any) => void;
}

export const ReservationsPanel: React.FC<ReservationsPanelProps> = ({
  reservations,
  rooms,
  guests,
  loadData,
  token,
  hotelId,
  user,
  showToast,
}) => {
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [reservationForm, setReservationForm] = useState({
    guestId: "",
    roomId: "",
    checkInDate: "",
    checkOutDate: "",
  });

  const [showGuestModal, setShowGuestModal] = useState(false);
  const [guestForm, setGuestForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    nationality: "",
    nationalId: "",
  });

  const handleReservationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelId || !token) return;
    try {
      const res = await fetch(`/api/reservations/${hotelId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          guestId: parseInt(reservationForm.guestId),
          roomId: parseInt(reservationForm.roomId),
          checkInDate: reservationForm.checkInDate,
          checkOutDate: reservationForm.checkOutDate,
        }),
      });

      if (res.ok) {
        showToast("Reservation booked successfully!", "success");
        setShowReservationModal(false);
        setReservationForm({ guestId: "", roomId: "", checkInDate: "", checkOutDate: "" });
        loadData();
      } else {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed booking");
      }
    } catch (err: any) {
      showToast(err.message || "Failed to create reservation.", "error");
    }
  };

  const handleCancelReservation = async (id: number) => {
    if (!token || !confirm("Are you sure you want to cancel this reservation?")) return;
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Reservation cancelled", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to cancel reservation.", "error");
    }
  };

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
        setShowReservationModal(true);
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to add guest.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground font-extrabold">Reservations & Check-ins</h2>
          <p className="text-xs text-muted-foreground">
            Review pending booking details and confirm active reservations.
          </p>
        </div>
        {user.role === "RECEPTIONIST" && (
          <button
            onClick={() => {
              setReservationForm({ guestId: "", roomId: "", checkInDate: "", checkOutDate: "" });
              setShowReservationModal(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" /> Book Room
          </button>
        )}
      </div>

      {reservations.length === 0 ? (
        <div className="text-center py-12 glass border border-border/40 rounded-2xl text-xs text-muted-foreground">
          No active bookings recorded.
        </div>
      ) : (
        <div className="glass border border-border/40 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border/40 bg-muted/80 text-muted-foreground font-semibold">
                  <th className="p-4">Reservation ID</th>
                  <th className="p-4">Guest</th>
                  <th className="p-4">Room</th>
                  <th className="p-4">Stay Dates</th>
                  <th className="p-4">Total Price</th>
                  <th className="p-4">Status</th>
                  {user.role === "RECEPTIONIST" && <th className="p-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 text-foreground">
                {reservations.map((resv) => {
                  const guestName =
                    guests.find((g) => g.id === resv.guestId)?.fullName ||
                    `Guest ID: ${resv.guestId}`;
                  const roomNo =
                    rooms.find((r) => r.id === resv.roomId)?.roomNumber ||
                    `Room ID: ${resv.roomId}`;
                  return (
                    <tr key={resv.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-mono font-bold text-muted-foreground">RES-{resv.id}</td>
                      <td className="p-4 font-semibold text-foreground">{guestName}</td>
                      <td className="p-4 text-foreground/80 font-mono">Room {roomNo}</td>
                      <td className="p-4 text-foreground/80">
                        {resv.checkInDate} <span className="text-muted-foreground/60">to</span>{" "}
                        {resv.checkOutDate}
                      </td>
                      <td className="p-4 text-blue-600 dark:text-blue-400 font-bold">${resv.totalAmount}</td>
                      <td className="p-4">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            resv.status === "PENDING"
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                              : resv.status === "CONFIRMED"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                          }`}
                        >
                          {resv.status}
                        </span>
                      </td>
                      {user.role === "RECEPTIONIST" && (
                        <td className="p-4 text-right">
                          {resv.status !== "CANCELLED" && (
                            <button
                              onClick={() => handleCancelReservation(resv.id)}
                              className="px-2.5 py-1 rounded-lg border border-rose-500/15 hover:border-rose-500/35 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 text-[10px] font-semibold cursor-pointer"
                            >
                              Cancel Booking
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reservation booking Modal */}
      {showReservationModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">Book Room Reservation</h3>
              <button
                onClick={() => setShowReservationModal(false)}
                className="p-1 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleReservationSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Select Guest Profile *</label>
                <select
                  required
                  value={reservationForm.guestId}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, guestId: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:ring-0 focus:outline-none"
                >
                  <option value="" className="bg-background text-foreground">-- Choose Guest --</option>
                  {guests.map((g) => (
                    <option key={g.id} value={g.id} className="bg-background text-foreground">
                      {g.fullName} ({g.nationality || "N/A"})
                    </option>
                  ))}
                </select>
                <div className="text-[10px] text-right pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowReservationModal(false);
                      setShowGuestModal(true);
                    }}
                    className="text-blue-500 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Or Create New Guest Profile
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Select Available Room *</label>
                <select
                  required
                  value={reservationForm.roomId}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, roomId: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:ring-0 focus:outline-none"
                >
                  <option value="" className="bg-background text-foreground">-- Choose Room --</option>
                  {rooms
                    .filter((r) => r.status === "AVAILABLE")
                    .map((r) => (
                      <option key={r.id} value={r.id} className="bg-background text-foreground">
                        Room {r.roomNumber} - Cap: {r.capacity} (${r.pricePerNight}/night)
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 flex flex-col">
                  <label className="text-muted-foreground font-medium">Check-in Date *</label>
                  <input
                    type="date"
                    required
                    value={reservationForm.checkInDate}
                    onChange={(e) =>
                      setReservationForm({ ...reservationForm, checkInDate: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
                <div className="space-y-1 flex flex-col">
                  <label className="text-muted-foreground font-medium">Check-out Date *</label>
                  <input
                    type="date"
                    required
                    value={reservationForm.checkOutDate}
                    onChange={(e) =>
                      setReservationForm({ ...reservationForm, checkOutDate: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
              </div>

              {/* Dynamic total estimator */}
              {reservationForm.roomId &&
                reservationForm.checkInDate &&
                reservationForm.checkOutDate &&
                (() => {
                  const r = rooms.find((rm) => rm.id === parseInt(reservationForm.roomId));
                  const inDate = new Date(reservationForm.checkInDate);
                  const outDate = new Date(reservationForm.checkOutDate);
                  if (r && inDate < outDate) {
                    const days = Math.ceil(
                      (outDate.getTime() - inDate.getTime()) / (1000 * 3600 * 24)
                    );
                    const estimated = days * r.pricePerNight;
                    return (
                      <div className="mt-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-center font-semibold text-blue-500 dark:text-blue-400">
                        Estimated Invoice Total: ${estimated} ({days} Nights)
                      </div>
                    );
                  }
                  return null;
                })()}

              <div className="pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowReservationModal(false)}
                  className="flex-1 py-2.5 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold cursor-pointer"
                >
                  Book Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Guest Add Modal (inline creation) */}
      {showGuestModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">Register New Guest Profile</h3>
              <button
                onClick={() => {
                  setShowGuestModal(false);
                  setShowReservationModal(true);
                }}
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
                  onClick={() => {
                    setShowGuestModal(false);
                    setShowReservationModal(true);
                  }}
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
