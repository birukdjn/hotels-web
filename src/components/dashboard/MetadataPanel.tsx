import React, { useState } from "react";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import { Region, Zone, City } from "../../types/dashboard";

interface MetadataPanelProps {
  regions: Region[];
  zones: Zone[];
  cities: City[];
  loadData: () => void;
  token: string | null;
  showToast: (message: string, type: any) => void;
}

export const MetadataPanel: React.FC<MetadataPanelProps> = ({
  regions,
  zones,
  cities,
  loadData,
  token,
  showToast,
}) => {
  const [metadataSubTab, setMetadataSubTab] = useState<"regions" | "zones" | "cities">("regions");
  const [selectedRegionId, setSelectedRegionId] = useState<string>("All");
  const [selectedZoneId, setSelectedZoneId] = useState<string>("All");

  // Modals visibility
  const [showRegionModal, setShowRegionModal] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [regionForm, setRegionForm] = useState({ name: "" });

  const [showZoneModal, setShowZoneModal] = useState(false);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [zoneForm, setZoneForm] = useState({ name: "", regionId: "" });

  const [showCityModal, setShowCityModal] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [cityForm, setCityForm] = useState({ name: "", zoneId: "" });

  // Region Actions
  const handleRegionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
    const method = selectedRegion ? "PUT" : "POST";
    const endpoint = selectedRegion ? `/api/regions/${selectedRegion.id}` : "/api/regions";

    try {
      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(regionForm),
      });

      if (res.ok) {
        showToast(selectedRegion ? "Region updated!" : "Region created!", "success");
        setShowRegionModal(false);
        setSelectedRegion(null);
        setRegionForm({ name: "" });
        loadData();
      } else {
        throw new Error("Region action failed");
      }
    } catch (err) {
      showToast("Operation failed.", "error");
    }
  };

  const handleDeleteRegion = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this region? Detached zones and cities may be affected.")) return;
    try {
      const res = await fetch(`/api/regions/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Region deleted successfully", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to delete region.", "error");
    }
  };

  // Zone Actions
  const handleZoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
    const method = selectedZone ? "PUT" : "POST";
    const endpoint = selectedZone ? `/api/zones/${selectedZone.id}` : "/api/zones";

    try {
      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify({
          name: zoneForm.name,
          regionId: parseInt(zoneForm.regionId),
        }),
      });

      if (res.ok) {
        showToast(selectedZone ? "Zone updated!" : "Zone created!", "success");
        setShowZoneModal(false);
        setSelectedZone(null);
        setZoneForm({ name: "", regionId: "" });
        loadData();
      } else {
        throw new Error("Zone action failed");
      }
    } catch (err) {
      showToast("Operation failed.", "error");
    }
  };

  const handleDeleteZone = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this zone?")) return;
    try {
      const res = await fetch(`/api/zones/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("Zone deleted successfully", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to delete zone.", "error");
    }
  };

  // City Actions
  const handleCitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
    const method = selectedCity ? "PUT" : "POST";
    const endpoint = selectedCity ? `/api/cities/${selectedCity.id}` : "/api/cities";

    try {
      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify({
          name: cityForm.name,
          zoneId: parseInt(cityForm.zoneId),
        }),
      });

      if (res.ok) {
        showToast(selectedCity ? "City updated!" : "City created!", "success");
        setShowCityModal(false);
        setSelectedCity(null);
        setCityForm({ name: "", zoneId: "" });
        loadData();
      } else {
        throw new Error("City action failed");
      }
    } catch (err) {
      showToast("Operation failed.", "error");
    }
  };

  const handleDeleteCity = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this city?")) return;
    try {
      const res = await fetch(`/api/cities/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast("City deleted successfully", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast("Failed to delete city.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground">Location Metadata</h2>
          <p className="text-xs text-muted-foreground">
            Manage administrative geographic divisions of Ethiopia (Regions, Zones, Cities).
          </p>
        </div>
        <div className="flex gap-2">
          {metadataSubTab === "regions" && (
            <button
              onClick={() => {
                setSelectedRegion(null);
                setRegionForm({ name: "" });
                setShowRegionModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg"
            >
              <Plus className="w-4 h-4" /> Add Region
            </button>
          )}
          {metadataSubTab === "zones" && (
            <button
              onClick={() => {
                setSelectedZone(null);
                setZoneForm({ name: "", regionId: "" });
                setShowZoneModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg"
            >
              <Plus className="w-4 h-4" /> Add Zone
            </button>
          )}
          {metadataSubTab === "cities" && (
            <button
              onClick={() => {
                setSelectedCity(null);
                setCityForm({ name: "", zoneId: "" });
                setShowCityModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg"
            >
              <Plus className="w-4 h-4" /> Add City
            </button>
          )}
        </div>
      </div>

      {/* Sub-tabs toggler */}
      <div className="flex gap-2 border-b border-border/40 pb-3">
        {(["regions", "zones", "cities"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setMetadataSubTab(tab)}
            className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
              metadataSubTab === tab
                ? "bg-muted text-foreground border border-border/40 font-bold"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <>
        {metadataSubTab === "regions" && (
          <div className="glass border border-border/40 rounded-2xl overflow-hidden">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border/40 bg-muted/80 text-muted-foreground font-semibold">
                  <th className="p-4">Region ID</th>
                  <th className="p-4">Region Name</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 text-foreground">
                {regions.map((reg) => (
                  <tr key={reg.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-muted-foreground font-mono">{reg.id}</td>
                    <td className="p-4 font-semibold text-foreground">{reg.name}</td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setSelectedRegion(reg);
                          setRegionForm({ name: reg.name });
                          setShowRegionModal(true);
                        }}
                        className="p-1.5 rounded-lg border border-border/40 hover:bg-muted/50 text-foreground/85 hover:text-foreground cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteRegion(reg.id)}
                        className="p-1.5 rounded-lg bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/10 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {metadataSubTab === "zones" && (
          <div className="space-y-4">
            <div className="flex gap-2 items-center">
              <label className="text-xs text-muted-foreground">Filter Region:</label>
              <select
                value={selectedRegionId}
                onChange={(e) => setSelectedRegionId(e.target.value)}
                className="px-3 py-1.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground font-semibold focus:ring-0 focus:outline-none"
              >
                <option value="All" className="bg-background text-foreground">All Regions</option>
                {regions.map((reg) => (
                  <option key={reg.id} value={reg.id} className="bg-background text-foreground">
                    {reg.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="glass border border-border/40 rounded-2xl overflow-hidden">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/80 text-muted-foreground font-semibold">
                    <th className="p-4">Zone ID</th>
                    <th className="p-4">Zone Name</th>
                    <th className="p-4">Region</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 text-foreground">
                  {zones
                    .filter(
                      (z) =>
                        selectedRegionId === "All" || z.regionId === parseInt(selectedRegionId)
                    )
                    .map((z) => (
                      <tr key={z.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-4 text-muted-foreground font-mono">{z.id}</td>
                        <td className="p-4 font-semibold text-foreground">{z.name}</td>
                        <td className="p-4 text-foreground/80">
                          {z.regionName || `Region #${z.regionId}`}
                        </td>
                        <td className="p-4 text-right flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedZone(z);
                              setZoneForm({ name: z.name, regionId: z.regionId.toString() });
                              setShowZoneModal(true);
                            }}
                            className="p-1.5 rounded-lg border border-border/40 hover:bg-muted/50 text-foreground/85 hover:text-foreground cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteZone(z.id)}
                            className="p-1.5 rounded-lg bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/10 text-rose-500 cursor-pointer"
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

        {metadataSubTab === "cities" && (
          <div className="space-y-4">
            <div className="flex gap-2 items-center">
              <label className="text-xs text-muted-foreground">Filter Zone:</label>
              <select
                value={selectedZoneId}
                onChange={(e) => setSelectedZoneId(e.target.value)}
                className="px-3 py-1.5 bg-muted/40 border border-border/40 rounded-xl text-xs text-foreground font-semibold focus:ring-0 focus:outline-none"
              >
                <option value="All" className="bg-background text-foreground">All Zones</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id} className="bg-background text-foreground">
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="glass border border-border/40 rounded-2xl overflow-hidden">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/80 text-muted-foreground font-semibold">
                    <th className="p-4">City ID</th>
                    <th className="p-4">City Name</th>
                    <th className="p-4">Zone</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 text-foreground">
                  {cities
                    .filter(
                      (c) =>
                        selectedZoneId === "All" || c.zoneId === parseInt(selectedZoneId)
                    )
                    .map((c) => (
                      <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-4 text-muted-foreground font-mono">{c.id}</td>
                        <td className="p-4 font-semibold text-foreground">{c.name}</td>
                        <td className="p-4 text-foreground/80">
                          {c.zoneName || `Zone #${c.zoneId}`}
                        </td>
                        <td className="p-4 text-right flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedCity(c);
                              setCityForm({ name: c.name, zoneId: c.zoneId.toString() });
                              setShowCityModal(true);
                            }}
                            className="p-1.5 rounded-lg border border-border/40 hover:bg-muted/50 text-foreground/85 hover:text-foreground cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCity(c.id)}
                            className="p-1.5 rounded-lg bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/10 text-rose-500 cursor-pointer"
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
      </>

      {/* Region Add/Edit Modal */}
      {showRegionModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">
                {selectedRegion ? "Modify Region" : "Add New Region"}
              </h3>
              <button
                onClick={() => setShowRegionModal(false)}
                className="p-1 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleRegionSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Region Name *</label>
                <input
                  type="text"
                  required
                  value={regionForm.name}
                  onChange={(e) => setRegionForm({ ...regionForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="Addis Ababa"
                />
              </div>
              <div className="pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowRegionModal(false)}
                  className="flex-1 py-2.5 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold cursor-pointer"
                >
                  Save Region
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Zone Add/Edit Modal */}
      {showZoneModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">
                {selectedZone ? "Modify Zone" : "Add New Zone"}
              </h3>
              <button
                onClick={() => setShowZoneModal(false)}
                className="p-1 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleZoneSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Select Region *</label>
                <select
                  required
                  value={zoneForm.regionId}
                  onChange={(e) => setZoneForm({ ...zoneForm, regionId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:ring-0 focus:outline-none"
                >
                  <option value="" className="bg-background text-foreground">-- Choose Region --</option>
                  {regions.map((reg) => (
                    <option key={reg.id} value={reg.id} className="bg-background text-foreground">
                      {reg.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Zone Name *</label>
                <input
                  type="text"
                  required
                  value={zoneForm.name}
                  onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="Bole Zone"
                />
              </div>
              <div className="pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowZoneModal(false)}
                  className="flex-1 py-2.5 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold cursor-pointer"
                >
                  Save Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* City Add/Edit Modal */}
      {showCityModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">
                {selectedCity ? "Modify City" : "Add New City"}
              </h3>
              <button
                onClick={() => setShowCityModal(false)}
                className="p-1 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleCitySubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Select Zone *</label>
                <select
                  required
                  value={cityForm.zoneId}
                  onChange={(e) => setCityForm({ ...cityForm, zoneId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:ring-0 focus:outline-none"
                >
                  <option value="" className="bg-background text-foreground">-- Choose Zone --</option>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id} className="bg-background text-foreground">
                      {z.name} ({z.regionName || `Region #${z.regionId}`})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">City/Sub-City Name *</label>
                <input
                  type="text"
                  required
                  value={cityForm.name}
                  onChange={(e) => setCityForm({ ...cityForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="Kirkos"
                />
              </div>
              <div className="pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCityModal(false)}
                  className="flex-1 py-2.5 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold cursor-pointer"
                >
                  Save City
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
