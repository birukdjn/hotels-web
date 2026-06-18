import React, { useState } from "react";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import { Room } from "../../types/dashboard";

interface RoomsPanelProps {
  rooms: Room[];
  loadData: () => void;
  token: string | null;
  hotelId: number | undefined;
  showToast: (message: string, type: any) => void;
}

export const RoomsPanel: React.FC<RoomsPanelProps> = ({
  rooms,
  loadData,
  token,
  hotelId,
  showToast,
}) => {
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [roomForm, setRoomForm] = useState({
    roomNumber: "",
    capacity: 2,
    pricePerNight: 50,
    status: "AVAILABLE",
  });

  const handleRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelId || !token) return;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
    const method = selectedRoom ? "PUT" : "POST";
    const endpoint = selectedRoom
      ? `/api/rooms/${selectedRoom.id}`
      : `/api/rooms/${hotelId}`;

    try {
      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(roomForm),
      });

      if (res.ok) {
        showToast(selectedRoom ? "Room updated!" : "Room created!", "success");
        setShowRoomModal(false);
        setSelectedRoom(null);
        setRoomForm({ roomNumber: "", capacity: 2, pricePerNight: 50, status: "AVAILABLE" });
        loadData();
      } else {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed");
      }
    } catch (err: any) {
      showToast(err.message || "Room operation failed.", "error");
    }
  };

  const handleEditRoom = (room: Room) => {
    setSelectedRoom(room);
    setRoomForm({
      roomNumber: room.roomNumber,
      capacity: room.capacity,
      pricePerNight: room.pricePerNight,
      status: room.status,
    });
    setShowRoomModal(true);
  };

  const handleDeleteRoom = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this room?")) return;
    try {
      const res = await fetch(`/api/rooms/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Room deleted", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to delete room.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground font-extrabold">Room Inventory</h2>
          <p className="text-xs text-muted-foreground">
            View real-time room statuses and capacity details.
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedRoom(null);
            setRoomForm({ roomNumber: "", capacity: 2, pricePerNight: 50, status: "AVAILABLE" });
            setShowRoomModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg"
        >
          <Plus className="w-4 h-4" /> Add Room
        </button>
      </div>

      {rooms.length === 0 ? (
        <div className="text-center py-12 glass border border-border/40 rounded-2xl text-xs text-muted-foreground">
          No rooms listed for this hotel. Click &quot;Add Room&quot; to begin.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="glass border border-border/40 p-4 rounded-xl flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-foreground text-base font-mono">
                    Room {room.roomNumber}
                  </span>
                  <span
                    className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border ${
                      room.status === "AVAILABLE"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        : room.status === "RESERVED"
                        ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                        : room.status === "OCCUPIED"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                        : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                    }`}
                  >
                    {room.status}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground space-y-0.5">
                  <div>Capacity: {room.capacity} Guests</div>
                  <div className="text-blue-600 dark:text-blue-400 font-bold">${room.pricePerNight} / Night</div>
                </div>
              </div>
              <div className="mt-4 flex gap-1.5 pt-2 border-t border-border/40">
                <button
                  onClick={() => handleEditRoom(room)}
                  className="flex-1 py-1.5 rounded-lg border border-border/40 hover:bg-muted/50 text-[10px] text-foreground/80 hover:text-foreground flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-2.5 h-2.5" /> Edit
                </button>
                <button
                  onClick={() => handleDeleteRoom(room.id)}
                  className="p-1.5 rounded-lg border border-rose-500/15 hover:border-rose-500/35 bg-rose-500/5 text-rose-500 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room Add/Edit Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">
                {selectedRoom ? "Modify Room details" : "Add Room to Inventory"}
              </h3>
              <button
                onClick={() => setShowRoomModal(false)}
                className="p-1 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleRoomSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Room Number *</label>
                <input
                  type="text"
                  required
                  value={roomForm.roomNumber}
                  onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="101"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Capacity (Max Guests) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={roomForm.capacity}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, capacity: parseInt(e.target.value) })
                  }
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Price per Night ($) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={roomForm.pricePerNight}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, pricePerNight: parseFloat(e.target.value) })
                  }
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                />
              </div>
              {selectedRoom && (
                <div className="space-y-1">
                  <label className="text-muted-foreground font-medium">Status *</label>
                  <select
                    value={roomForm.status}
                    onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:ring-0 focus:outline-none"
                  >
                    <option value="AVAILABLE" className="bg-background text-foreground">
                      AVAILABLE
                    </option>
                    <option value="RESERVED" className="bg-background text-foreground">
                      RESERVED
                    </option>
                    <option value="OCCUPIED" className="bg-background text-foreground">
                      OCCUPIED
                    </option>
                    <option value="MAINTENANCE" className="bg-background text-foreground">
                      MAINTENANCE
                    </option>
                  </select>
                </div>
              )}
              <div className="pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(false)}
                  className="flex-1 py-2.5 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold cursor-pointer"
                >
                  Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
