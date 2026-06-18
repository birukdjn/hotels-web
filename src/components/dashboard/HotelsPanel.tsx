import React, { useState } from "react";
import { Search, Plus, MapPin, Phone, Mail, Edit2, Trash2, X } from "lucide-react";
import { Hotel, Region, Zone, City } from "../../types/dashboard";

interface HotelsPanelProps {
  hotels: Hotel[];
  regions: Region[];
  zones: Zone[];
  cities: City[];
  loadData: () => void;
  token: string | null;
  showToast: (message: string, type: any) => void;
}

export const HotelsPanel: React.FC<HotelsPanelProps> = ({
  hotels,
  regions,
  zones,
  cities,
  loadData,
  token,
  showToast,
}) => {
  const [searchFilter, setSearchFilter] = useState("");
  const [showHotelModal, setShowHotelModal] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [hotelForm, setHotelForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    imageUrl: "",
    logoUrl: "",
    active: true,
    regionId: "",
    zoneId: "",
  });

  const handleHotelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
    const method = selectedHotel ? "PUT" : "POST";
    const endpoint = selectedHotel ? `/api/hotels/${selectedHotel.id}` : "/api/hotels";

    try {
      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify({
          name: hotelForm.name,
          phone: hotelForm.phone,
          email: hotelForm.email,
          address: hotelForm.address,
          city: hotelForm.city,
          logoUrl: hotelForm.logoUrl || null,
          active: hotelForm.active,
        }),
      });

      if (res.ok) {
        showToast(selectedHotel ? "Hotel updated!" : "Hotel created!", "success");
        setShowHotelModal(false);
        setSelectedHotel(null);
        setHotelForm({
          name: "",
          phone: "",
          email: "",
          address: "",
          city: "",
          imageUrl: "",
          logoUrl: "",
          active: true,
          regionId: "",
          zoneId: "",
        });
        loadData();
      } else {
        throw new Error("Action failed");
      }
    } catch (err) {
      showToast("Operation failed. Try again.", "error");
    }
  };

  const handleEditHotel = (hotel: Hotel) => {
    setSelectedHotel(hotel);

    // Auto-resolve regionId and zoneId from city name
    let resolvedRegionId = "";
    let resolvedZoneId = "";
    if (hotel.city && cities.length > 0 && zones.length > 0) {
      const matchedCity = cities.find(
        (c) => c.name.toLowerCase() === hotel.city?.toLowerCase()
      );
      if (matchedCity) {
        resolvedZoneId = matchedCity.zoneId.toString();
        const matchedZone = zones.find((z) => z.id === matchedCity.zoneId);
        if (matchedZone) {
          resolvedRegionId = matchedZone.regionId.toString();
        }
      }
    }

    setHotelForm({
      name: hotel.name,
      phone: hotel.phone || "",
      email: hotel.email || "",
      address: hotel.address || "",
      city: hotel.city || "",
      imageUrl: hotel.imageUrl || "",
      logoUrl: hotel.logoUrl || "",
      active: hotel.active,
      regionId: resolvedRegionId,
      zoneId: resolvedZoneId,
    });
    setShowHotelModal(true);
  };

  const handleDeleteHotel = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this hotel?")) return;
    try {
      const res = await fetch(`/api/hotels/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Hotel deleted successfully", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to delete hotel.", "error");
    }
  };

  const filtered = hotels.filter((h) =>
    h.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search hotels..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-muted/40 border border-border/45 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <button
          onClick={() => {
            setSelectedHotel(null);
            setHotelForm({
              name: "",
              phone: "",
              email: "",
              address: "",
              city: "",
              imageUrl: "",
              logoUrl: "",
              active: true,
              regionId: "",
              zoneId: "",
            });
            setShowHotelModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg shadow-blue-500/10"
        >
          <Plus className="w-4 h-4" /> Add Hotel
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 glass border border-border/40 rounded-2xl text-muted-foreground">
          No hotels found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((hotel) => (
            <div
              key={hotel.id}
              className="glass border border-border/40 p-6 rounded-2xl flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center font-bold text-blue-500 dark:text-blue-400">
                    {hotel.logoUrl ? (
                      <img src={hotel.logoUrl} alt={hotel.name} className="w-full h-full rounded-xl" />
                    ) : (
                      hotel.name[0]
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      hotel.active
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        : "bg-muted text-muted-foreground border-border"
                    }`}
                  >
                    {hotel.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-foreground leading-tight">{hotel.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-muted-foreground/80 shrink-0" />
                    {hotel.address || hotel.city || "N/A"}
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border/40 text-xs space-y-1 text-foreground/80">
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-muted-foreground/80 shrink-0" />
                  {hotel.phone || "N/A"}
                </p>
                <p className="flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-muted-foreground/80 shrink-0" />
                  {hotel.email || "N/A"}
                </p>
              </div>
              <div className="mt-5 flex gap-2 pt-2">
                <button
                  onClick={() => handleEditHotel(hotel)}
                  className="flex-1 py-2 rounded-lg border border-border/40 hover:bg-muted/50 text-xs text-foreground/80 hover:text-foreground flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" /> Edit
                </button>
                <button
                  onClick={() => handleDeleteHotel(hotel.id)}
                  className="py-2 px-3 rounded-lg border border-rose-500/15 hover:border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Hotel Create/Edit Modal */}
      {showHotelModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">
                {selectedHotel ? "Update Hotel Profile" : "Register New Hotel"}
              </h3>
              <button
                onClick={() => setShowHotelModal(false)}
                className="p-1 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleHotelSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
              
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Hotel Name *</label>
                <input
                  type="text"
                  required
                  value={hotelForm.name}
                  onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Phone Number *</label>
                <input
                  type="text"
                  required
                  value={hotelForm.phone}
                  onChange={(e) => setHotelForm({ ...hotelForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                />
              </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
              
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Email Address *</label>
                <input
                  type="email"
                  required
                  value={hotelForm.email}
                  onChange={(e) => setHotelForm({ ...hotelForm, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                />
              </div>
               <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Image URL</label>
                <input
                  type="text"
                  value={hotelForm.imageUrl}
                  onChange={(e) => setHotelForm({ ...hotelForm, imageUrl: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none"
                />
              </div>
              </div>
             
              
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-muted-foreground font-medium">Region *</label>
                  <select
                    required
                    value={hotelForm.regionId}
                    onChange={(e) =>
                      setHotelForm({
                        ...hotelForm,
                        regionId: e.target.value,
                        zoneId: "",
                        city: "",
                      })
                    }
                    className="w-full px-3 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:ring-0 focus:outline-none"
                  >
                    <option value="" className="bg-background text-foreground">-- Region --</option>
                    {regions.map((r) => (
                      <option key={r.id} value={r.id} className="bg-background text-foreground">
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-muted-foreground font-medium">Zone *</label>
                  <select
                    required
                    disabled={!hotelForm.regionId}
                    value={hotelForm.zoneId}
                    onChange={(e) =>
                      setHotelForm({ ...hotelForm, zoneId: e.target.value, city: "" })
                    }
                    className="w-full px-3 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground disabled:opacity-50 focus:ring-0 focus:outline-none"
                  >
                    <option value="" className="bg-background text-foreground">-- Zone --</option>
                    {zones
                      .filter((z) => z.regionId === parseInt(hotelForm.regionId))
                      .map((z) => (
                        <option key={z.id} value={z.id} className="bg-background text-foreground">
                          {z.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-muted-foreground font-medium">City *</label>
                  <select
                    required
                    disabled={!hotelForm.zoneId}
                    value={hotelForm.city}
                    onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })}
                    className="w-full px-3 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground disabled:opacity-50 focus:ring-0 focus:outline-none"
                  >
                    <option value="" className="bg-background text-foreground">-- City --</option>
                    {cities
                      .filter((c) => c.zoneId === parseInt(hotelForm.zoneId))
                      .map((c) => (
                        <option key={c.id} value={c.name} className="bg-background text-foreground">
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Address Detail *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bole Subcity, Kebele 03"
                  value={hotelForm.address}
                  onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Logo URL *</label>
                <input
                  type="text"
                  required
                  value={hotelForm.logoUrl}
                  onChange={(e) => setHotelForm({ ...hotelForm, logoUrl: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={hotelForm.active}
                  onChange={(e) => setHotelForm({ ...hotelForm, active: e.target.checked })}
                  className="rounded border-border bg-muted/40 text-blue-600 focus:ring-0 cursor-pointer"
                />
                <label
                  htmlFor="active"
                  className="text-muted-foreground font-medium cursor-pointer"
                >
                  Active Property Status
                </label>
              </div>
              <div className="pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowHotelModal(false)}
                  className="flex-1 py-2.5 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold cursor-pointer"
                >
                  Save Hotel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
