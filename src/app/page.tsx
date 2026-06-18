"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Search,
  ArrowRight,
  ShieldCheck,
  BedDouble,
  CircleDollarSign,
  Building,
  MapPin,
  Calendar,
  ChevronRight,
} from "lucide-react";

interface Hotel {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  logoUrl: string | null;
  active: boolean;
}

interface Region {
  id: number;
  name: string;
}

interface Zone {
  id: number;
  name: string;
  regionId: number;
}

interface City {
  id: number;
  name: string;
  zoneId: number;
}

export default function LandingPage() {
  const router = useRouter();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);

  // Location metadata
  const [regions, setRegions] = useState<Region[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [cities, setCities] = useState<City[]>([]);

  // Selected location filters (cascading)
  const [selectedRegionId, setSelectedRegionId] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");

  // Stay dates
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");

  // Derived filtered lists
  const filteredZones = zones.filter(
    (z) => !selectedRegionId || z.regionId === parseInt(selectedRegionId)
  );
  const filteredCities = cities.filter(
    (c) => !selectedZoneId || c.zoneId === parseInt(selectedZoneId)
  );

  // Set default dates
  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    setCheckInDate(today.toISOString().split("T")[0]);
    setCheckOutDate(tomorrow.toISOString().split("T")[0]);
  }, []);

  // Load regions, zones, cities from backend
  useEffect(() => {
    Promise.all([
      fetch("/api/regions").then((r) => r.json()),
      fetch("/api/zones").then((r) => r.json()),
      fetch("/api/cities").then((r) => r.json()),
    ])
      .then(([regData, zoneData, cityData]) => {
        if (Array.isArray(regData)) setRegions(regData);
        if (Array.isArray(zoneData)) setZones(zoneData);
        if (Array.isArray(cityData)) setCities(cityData);
      })
      .catch(console.error);
  }, []);

  // Load hotels based on selectedCity
  useEffect(() => {
    setLoading(true);
    const url =
      selectedCity === "All"
        ? "/api/hotels"
        : `/api/hotels?city=${encodeURIComponent(selectedCity)}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setHotels(data);
      })
      .catch((err) => console.error("Error loading hotels:", err))
      .finally(() => setLoading(false));
  }, [selectedCity]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The selectedCity state already triggers the hotel fetch via useEffect
  };

  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedRegionId(e.target.value);
    setSelectedZoneId("");
    setSelectedCity("All");
  };

  const handleZoneChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedZoneId(e.target.value);
    setSelectedCity("All");
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCity(e.target.value || "All");
  };

  // Stats displayed in the hero section
  const displayLocation = (() => {
    if (selectedCity !== "All") return selectedCity;
    const zone = zones.find((z) => z.id === parseInt(selectedZoneId));
    if (zone) return zone.name + " Zone";
    const region = regions.find((r) => r.id === parseInt(selectedRegionId));
    if (region) return region.name + " Region";
    return "Ethiopia";
  })();

  return (
    <div className="bg-background text-foreground min-h-screen flex flex-col justify-between transition-colors duration-300">

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-12 px-6">
        {/* Background decorative blobs */}
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-br from-accent/10 via-transparent to-transparent rounded-full blur-3xl" />

        <div className="max-w-4xl mx-auto text-center space-y-6 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-xs font-medium text-accent">
            <ShieldCheck className="w-3.5 h-3.5" />
            Ethiopia's Premium Hotel Booking Platform
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Find Your Next Stay in{" "}
            <span className="bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
              Ethiopia
            </span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Book premium hotels across all regions of Ethiopia. Filter by region, zone, and city to find the perfect stay.
          </p>

          {/* Cascading Search Widget */}
          <form
            onSubmit={handleSearch}
            className="max-w-5xl mx-auto pt-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 p-4 bg-card border border-border/50 rounded-3xl shadow-xl backdrop-blur-md">
              {/* Region Selection */}
              <div className="flex flex-col text-left px-2">
                <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-accent" /> Region
                </label>
                <select
                  id="region-select"
                  value={selectedRegionId}
                  onChange={handleRegionChange}
                  className="bg-transparent text-sm text-foreground focus:outline-none border-b border-border py-1"
                >
                  <option value="" className="bg-card text-foreground">All Regions</option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id} className="bg-card text-foreground">
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Zone Selection */}
              <div className="flex flex-col text-left px-2">
                <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-accent" /> Zone
                </label>
                <select
                  id="zone-select"
                  value={selectedZoneId}
                  onChange={handleZoneChange}
                  disabled={!selectedRegionId}
                  className="bg-transparent text-sm text-foreground focus:outline-none border-b border-border py-1 disabled:opacity-40"
                >
                  <option value="" className="bg-card text-foreground">All Zones</option>
                  {filteredZones.map((z) => (
                    <option key={z.id} value={z.id} className="bg-card text-foreground">
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* City Selection */}
              <div className="flex flex-col text-left px-2">
                <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-accent" /> City
                </label>
                <select
                  id="city-select"
                  value={selectedCity === "All" ? "" : selectedCity}
                  onChange={handleCityChange}
                  disabled={filteredCities.length === 0 && !selectedZoneId}
                  className="bg-transparent text-sm text-foreground focus:outline-none border-b border-border py-1 disabled:opacity-40"
                >
                  <option value="" className="bg-card text-foreground">All Cities</option>
                  {filteredCities.map((c) => (
                    <option key={c.id} value={c.name} className="bg-card text-foreground">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Check-In Date */}
              <div className="flex flex-col text-left px-2">
                <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-accent" /> Check-In
                </label>
                <input
                  id="checkin-date"
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="bg-transparent text-sm text-foreground focus:outline-none border-b border-border py-1"
                />
              </div>

              {/* Check-Out Date */}
              <div className="flex flex-col text-left px-2">
                <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-accent" /> Check-Out
                </label>
                <input
                  id="checkout-date"
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  min={checkInDate || new Date().toISOString().split("T")[0]}
                  className="bg-transparent text-sm text-foreground focus:outline-none border-b border-border py-1"
                />
              </div>
            </div>

            {/* Search Button below the widget */}
            <div className="flex justify-center mt-4">
              <button
                id="search-btn"
                type="submit"
                className="px-10 h-12 rounded-2xl bg-accent hover:bg-accent/90 text-accent-foreground font-semibold flex items-center justify-center gap-2 shadow-lg shadow-accent/10 hover:shadow-accent/20 transition-all cursor-pointer"
              >
                <Search className="w-4 h-4" />
                Find Hotels
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Listings Section */}
      <section className="max-w-7xl mx-auto w-full px-6 py-10 flex-grow">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-xl md:text-2xl font-bold">Featured Properties</h2>
            <p className="text-xs text-muted-foreground">
              Available hotels in{" "}
              <span className="text-accent font-semibold">{displayLocation}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Active filter breadcrumb */}
            {(selectedRegionId || selectedCity !== "All") && (
              <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted/60 border border-border/40 px-3 py-1.5 rounded-lg">
                {selectedRegionId && (
                  <span>{regions.find((r) => r.id === parseInt(selectedRegionId))?.name}</span>
                )}
                {selectedZoneId && (
                  <>
                    <ChevronRight className="w-3 h-3" />
                    <span>{zones.find((z) => z.id === parseInt(selectedZoneId))?.name}</span>
                  </>
                )}
                {selectedCity !== "All" && (
                  <>
                    <ChevronRight className="w-3 h-3" />
                    <span>{selectedCity}</span>
                  </>
                )}
              </div>
            )}
            <div className="text-xs font-semibold bg-muted border border-border/40 px-3 py-1.5 rounded-lg text-muted-foreground">
              Hotels Found: {hotels.length}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 rounded-3xl border border-border/40 bg-muted/30 animate-pulse" />
            ))}
          </div>
        ) : hotels.length === 0 ? (
          <div className="text-center py-16 border border-border/40 bg-card rounded-3xl">
            <Building className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-sm font-semibold">No hotels found</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Try selecting a different region, zone, or city.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel) => (
              <div
                key={hotel.id}
                className="group flex flex-col justify-between p-6 bg-card rounded-3xl border border-border/40 hover:border-border hover:bg-muted/10 transition-all duration-300 shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center font-bold text-accent group-hover:scale-105 transition-all text-base">
                      {hotel.logoUrl ? (
                        <img src={hotel.logoUrl} alt={hotel.name} className="w-full h-full rounded-xl" />
                      ) : (
                        hotel.name[0]
                      )}
                    </div>
                    <span className="text-[10px] font-semibold bg-accent/10 border border-accent/20 text-accent px-2 py-0.5 rounded-full flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5" />
                      {hotel.city || "Ethiopia"}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg group-hover:text-accent transition-colors leading-tight">
                      {hotel.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                      {hotel.address || "Ethiopia"}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border/40 mt-6 flex items-center justify-between">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div>📞 {hotel.phone || "N/A"}</div>
                    <div className="truncate max-w-[150px]" title={hotel.email}>
                      ✉️ {hotel.email || "N/A"}
                    </div>
                  </div>

                  <Link
                    href={`/hotels/${hotel.id}?checkIn=${checkInDate}&checkOut=${checkOutDate}`}
                    className="text-xs font-semibold px-4 py-2 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 transition-all flex items-center gap-1 hover:gap-1.5"
                  >
                    View Rooms
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Services/Benefits Section */}
      <section className="bg-muted/30 border-y border-border/40 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl md:text-3xl font-bold">Simple, Direct, and Secure</h2>
            <p className="text-xs md:text-sm text-muted-foreground">
              We facilitate instant room bookings across Ethiopia
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-card border border-border/40 rounded-3xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <BedDouble className="w-5 h-5" />
              </div>
              <h3 className="font-bold">Real-time Availability</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Directly connected to the hotel property desk. What you see is available in real-time, preventing double booking issues.
              </p>
            </div>

            <div className="p-6 bg-card border border-border/40 rounded-3xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold">Local Payment Channels</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Pay using Telebirr, Commercial Bank of Ethiopia (CBE Birr), or Visa cards. Fast checkout and instant confirmations.
              </p>
            </div>

            <div className="p-6 bg-card border border-border/40 rounded-3xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CircleDollarSign className="w-5 h-5" />
              </div>
              <h3 className="font-bold">Staff Dashboards</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Hotel owners and desk staff can monitor reservations, rooms status, applications, and financials through our comprehensive portals.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
