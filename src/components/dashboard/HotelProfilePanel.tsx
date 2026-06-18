import React, { useEffect, useState } from "react";
import { Hotel, Region, Zone, City } from "../../types/dashboard";

interface HotelProfilePanelProps {
  currentHotel: Hotel | null;
  regions: Region[];
  zones: Zone[];
  cities: City[];
  loadData: () => void;
  token: string | null;
  showToast: (message: string, type: any) => void;
  setCurrentHotel: React.Dispatch<React.SetStateAction<Hotel | null>>;
}

export const HotelProfilePanel: React.FC<HotelProfilePanelProps> = ({
  currentHotel,
  regions,
  zones,
  cities,
  loadData,
  token,
  showToast,
  setCurrentHotel,
}) => {
  const [profileRegionId, setProfileRegionId] = useState("");
  const [profileZoneId, setProfileZoneId] = useState("");

  // Auto-resolve regionId and zoneId for Hotel Admin profile settings when currentHotel/cities load
  useEffect(() => {
    if (currentHotel && currentHotel.city && cities.length > 0 && zones.length > 0) {
      const matchedCity = cities.find(
        (c) => c.name.toLowerCase() === currentHotel.city?.toLowerCase()
      );
      if (matchedCity) {
        setProfileZoneId(matchedCity.zoneId.toString());
        const matchedZone = zones.find((z) => z.id === matchedCity.zoneId);
        if (matchedZone) {
          setProfileRegionId(matchedZone.regionId.toString());
        }
      }
    }
  }, [currentHotel?.city, cities, zones]);

  const handleUpdateHotelProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentHotel || !token) return;
    try {
      const res = await fetch(`/api/hotels/${currentHotel.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: currentHotel.name,
          phone: currentHotel.phone,
          email: currentHotel.email,
          address: currentHotel.address,
          city: currentHotel.city,
          logoUrl: currentHotel.logoUrl || null,
        }),
      });

      if (res.ok) {
        showToast("Hotel profile updated successfully!", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Update failed.", "error");
    }
  };

  if (!currentHotel) return <div className="text-center py-12 text-muted-foreground">Loading property profile...</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-lg font-bold text-foreground">Hotel Settings</h2>
        <p className="text-xs text-muted-foreground">
          Configure public listings information and logo details.
        </p>
      </div>

      <form
        onSubmit={handleUpdateHotelProfile}
        className="glass border border-border/40 rounded-2xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Hotel Name</label>
            <input
              type="text"
              required
              value={currentHotel.name}
              onChange={(e) => setCurrentHotel({ ...currentHotel, name: e.target.value })}
              className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Phone Number</label>
            <input
              type="text"
              value={currentHotel.phone || ""}
              onChange={(e) => setCurrentHotel({ ...currentHotel, phone: e.target.value })}
              className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Email Address</label>
            <input
              type="email"
              value={currentHotel.email || ""}
              onChange={(e) => setCurrentHotel({ ...currentHotel, email: e.target.value })}
              className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Logo URL</label>
            <input
              type="text"
              value={currentHotel.logoUrl || ""}
              onChange={(e) => setCurrentHotel({ ...currentHotel, logoUrl: e.target.value })}
              className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Region *</label>
            <select
              required
              value={profileRegionId}
              onChange={(e) => {
                setProfileRegionId(e.target.value);
                setProfileZoneId("");
                setCurrentHotel({ ...currentHotel, city: "" });
              }}
              className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground focus:ring-0 focus:outline-none"
            >
              <option value="" className="bg-background text-foreground">-- Select Region --</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id} className="bg-background text-foreground">
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">Zone *</label>
            <select
              required
              disabled={!profileRegionId}
              value={profileZoneId}
              onChange={(e) => {
                setProfileZoneId(e.target.value);
                setCurrentHotel({ ...currentHotel, city: "" });
              }}
              className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground disabled:opacity-50 focus:ring-0 focus:outline-none"
            >
              <option value="" className="bg-background text-foreground">-- Select Zone --</option>
              {zones
                .filter((z) => z.regionId === parseInt(profileRegionId))
                .map((z) => (
                  <option key={z.id} value={z.id} className="bg-background text-foreground">
                    {z.name}
                  </option>
                ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground font-medium">City *</label>
            <select
              required
              disabled={!profileZoneId}
              value={currentHotel.city || ""}
              onChange={(e) => setCurrentHotel({ ...currentHotel, city: e.target.value })}
              className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground disabled:opacity-50 focus:ring-0 focus:outline-none"
            >
              <option value="" className="bg-background text-foreground">-- Select City --</option>
              {cities
                .filter((c) => c.zoneId === parseInt(profileZoneId))
                .map((c) => (
                  <option key={c.id} value={c.name} className="bg-background text-foreground">
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground font-medium">Address Detail *</label>
          <input
            type="text"
            required
            placeholder="e.g. Bole Subcity, Kebele 03, Next to Edna Mall"
            value={currentHotel.address || ""}
            onChange={(e) => setCurrentHotel({ ...currentHotel, address: e.target.value })}
            className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg shadow-blue-500/10"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
