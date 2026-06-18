"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { Sidebar } from "../../components/Sidebar";
import { Toast, ToastType } from "../../components/Toast";
import { RefreshCw, Menu } from "lucide-react";

// Centralized types
import {
  Hotel,
  Region,
  Zone,
  City,
  Room,
  Guest,
  Reservation,
  PartnerApplication,
  UserAccount,
} from "../../types/dashboard";

// Refactored panel views
import { OverviewPanel } from "../../components/dashboard/OverviewPanel";
import { HotelsPanel } from "../../components/dashboard/HotelsPanel";
import { ApplicationsPanel } from "../../components/dashboard/ApplicationsPanel";
import { UsersPanel } from "../../components/dashboard/UsersPanel";
import { MetadataPanel } from "../../components/dashboard/MetadataPanel";
import { HotelProfilePanel } from "../../components/dashboard/HotelProfilePanel";
import { RoomsPanel } from "../../components/dashboard/RoomsPanel";
import { GuestsPanel } from "../../components/dashboard/GuestsPanel";
import { ReservationsPanel } from "../../components/dashboard/ReservationsPanel";
import { FinancePanel } from "../../components/dashboard/FinancePanel";

export default function Dashboard() {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  // Central lists data
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [partnerApps, setPartnerApps] = useState<PartnerApplication[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [currentHotel, setCurrentHotel] = useState<Hotel | null>(null);
  const [usersList, setUsersList] = useState<UserAccount[]>([]);

  // Metadata lists data
  const [regions, setRegions] = useState<Region[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [cities, setCities] = useState<City[]>([]);

  const [dataLoading, setDataLoading] = useState(false);

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
  };

  // Determine initial tab based on role
  useEffect(() => {
    if (user) {
      if (user.role === "SUPER_ADMIN") setActiveTab("overview");
      else if (user.role === "HOTEL_ADMIN") setActiveTab("overview");
      else if (user.role === "RECEPTIONIST") setActiveTab("rooms");
      else if (user.role === "ACCOUNTANT") setActiveTab("finance");
    }
  }, [user]);

  // Load Data based on active tab and role
  const loadData = async () => {
    if (!user || !token) return;
    setDataLoading(true);

    try {
      const authHeaders = { Authorization: `Bearer ${token}` };

      if (user.role === "SUPER_ADMIN") {
        if (activeTab === "overview") {
          const [hotelsRes, appsRes, usersRes] = await Promise.all([
            fetch("/api/hotels"),
            fetch("/api/admin/partner-applications", { headers: authHeaders }),
            fetch("/api/users", { headers: authHeaders }),
          ]);
          if (hotelsRes.ok) setHotels(await hotelsRes.json());
          if (appsRes.ok) setPartnerApps(await appsRes.json());
          if (usersRes.ok) setUsersList(await usersRes.json());
        } else if (activeTab === "hotels") {
          const res = await fetch("/api/hotels");
          if (res.ok) setHotels(await res.json());
          const [regionsRes, zonesRes, citiesRes] = await Promise.all([
            fetch("/api/regions"),
            fetch("/api/zones"),
            fetch("/api/cities"),
          ]);
          if (regionsRes.ok) setRegions(await regionsRes.json());
          if (zonesRes.ok) setZones(await zonesRes.json());
          if (citiesRes.ok) setCities(await citiesRes.json());
        } else if (activeTab === "users") {
          const [usersRes, hotelsRes] = await Promise.all([
            fetch("/api/users", { headers: authHeaders }),
            fetch("/api/hotels"),
          ]);
          if (usersRes.ok) setUsersList(await usersRes.json());
          if (hotelsRes.ok) setHotels(await hotelsRes.json());
        } else if (activeTab === "applications") {
          const res = await fetch("/api/admin/partner-applications", { headers: authHeaders });
          if (res.ok) setPartnerApps(await res.json());
        } else if (activeTab === "metadata") {
          const [regionsRes, zonesRes, citiesRes] = await Promise.all([
            fetch("/api/regions"),
            fetch("/api/zones"),
            fetch("/api/cities"),
          ]);
          if (regionsRes.ok) setRegions(await regionsRes.json());
          if (zonesRes.ok) setZones(await zonesRes.json());
          if (citiesRes.ok) setCities(await citiesRes.json());
        }
      } else {
        // Hotel-specific views
        const hotelId = user.hotelId;
        if (!hotelId) return;

        // Fetch hotel profile info
        if (!currentHotel) {
          const res = await fetch(`/api/hotels/${hotelId}`);
          if (res.ok) setCurrentHotel(await res.json());
        }

        if (activeTab === "overview") {
          const [roomsRes, guestsRes, resvRes, usersRes] = await Promise.all([
            fetch(`/api/rooms/hotel/${hotelId}`, { headers: authHeaders }),
            fetch(`/api/guests/hotel/${hotelId}`, { headers: authHeaders }),
            fetch(`/api/reservations/hotel/${hotelId}`, { headers: authHeaders }),
            fetch("/api/users", { headers: authHeaders }),
          ]);

          if (roomsRes.ok) setRooms(await roomsRes.json());
          if (guestsRes.ok) setGuests(await guestsRes.json());
          if (resvRes.ok) setReservations(await resvRes.json());
          if (usersRes.ok) setUsersList(await usersRes.json());
        } else if (activeTab === "hotel-profile") {
          const res = await fetch(`/api/hotels/${hotelId}`);
          if (res.ok) setCurrentHotel(await res.json());
          const [regionsRes, zonesRes, citiesRes] = await Promise.all([
            fetch("/api/regions"),
            fetch("/api/zones"),
            fetch("/api/cities"),
          ]);
          if (regionsRes.ok) setRegions(await regionsRes.json());
          if (zonesRes.ok) setZones(await zonesRes.json());
          if (citiesRes.ok) setCities(await citiesRes.json());
        } else if (activeTab === "rooms") {
          const res = await fetch(`/api/rooms/hotel/${hotelId}`, { headers: authHeaders });
          if (res.ok) setRooms(await res.json());
        } else if (activeTab === "guests") {
          const res = await fetch(`/api/guests/hotel/${hotelId}`, { headers: authHeaders });
          if (res.ok) setGuests(await res.json());
        } else if (activeTab === "reservations") {
          const [resvRes, roomsRes, guestsRes] = await Promise.all([
            fetch(`/api/reservations/hotel/${hotelId}`, { headers: authHeaders }),
            fetch(`/api/rooms/hotel/${hotelId}`, { headers: authHeaders }),
            fetch(`/api/guests/hotel/${hotelId}`, { headers: authHeaders }),
          ]);
          if (resvRes.ok) setReservations(await resvRes.json());
          if (roomsRes.ok) setRooms(await roomsRes.json());
          if (guestsRes.ok) setGuests(await guestsRes.json());
        } else if (activeTab === "finance") {
          const [resvRes, roomsRes] = await Promise.all([
            fetch(`/api/reservations/hotel/${hotelId}`, { headers: authHeaders }),
            fetch(`/api/rooms/hotel/${hotelId}`, { headers: authHeaders }),
          ]);
          if (resvRes.ok) setReservations(await resvRes.json());
          if (roomsRes.ok) setRooms(await roomsRes.json());
        } else if (activeTab === "users") {
          const res = await fetch("/api/users", { headers: authHeaders });
          if (res.ok) setUsersList(await res.json());
        }
      }
    } catch (err) {
      showToast("Failed to load page metrics.", "error");
    } finally {
      setDataLoading(false);
    }
  };

  // Trigger load on activeTab or token changes
  useEffect(() => {
    loadData();
  }, [activeTab, token]);

  // Loading indicator for authentication resolution
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background font-semibold text-muted-foreground">
        <RefreshCw className="mr-2 h-5 w-5 animate-spin text-blue-500" />
        Resolving authentication details...
      </div>
    );
  }

  // Guard routing for non-authenticated visits
  if (!user) {
    if (typeof window !== "undefined") {
      router.replace("/login");
    }
    return null;
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Mobile sidebar backdrop overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Workspace Panel */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header Bar */}
          <div className="flex justify-between items-center border-b border-border/40 pb-4">
            <div className="flex items-center gap-3">
              {/* Mobile hamburger menu toggle */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="md:hidden p-2 rounded-xl border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                title="Open Menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div>
                <span className="text-[10px] text-blue-400 font-bold tracking-widest uppercase">
                  Console Dashboard
                </span>
                <h1 className="text-xl md:text-2xl font-extrabold text-foreground">
                  Welcome back, {user.firstName}
                </h1>
              </div>
            </div>
            <button
              onClick={loadData}
              className="p-2 border border-border/40 hover:bg-muted/50 rounded-xl text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Active Router Views */}
          {dataLoading && (
            <div className="flex justify-center py-6">
              <RefreshCw className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          )}

          {!dataLoading && (
            <>
              {activeTab === "overview" && (
                <OverviewPanel
                  user={user}
                  hotels={hotels}
                  partnerApps={partnerApps}
                  rooms={rooms}
                  reservations={reservations}
                  usersList={usersList}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === "hotels" && (
                <HotelsPanel
                  hotels={hotels}
                  regions={regions}
                  zones={zones}
                  cities={cities}
                  loadData={loadData}
                  token={token}
                  showToast={showToast}
                />
              )}

              {activeTab === "applications" && (
                <ApplicationsPanel
                  partnerApps={partnerApps}
                  loadData={loadData}
                  token={token}
                  showToast={showToast}
                />
              )}

              {activeTab === "users" && (
                <UsersPanel
                  usersList={usersList}
                  hotels={hotels}
                  loadData={loadData}
                  token={token}
                  user={user}
                  showToast={showToast}
                />
              )}

              {activeTab === "metadata" && (
                <MetadataPanel
                  regions={regions}
                  zones={zones}
                  cities={cities}
                  loadData={loadData}
                  token={token}
                  showToast={showToast}
                />
              )}

              {activeTab === "hotel-profile" && (
                <HotelProfilePanel
                  currentHotel={currentHotel}
                  regions={regions}
                  zones={zones}
                  cities={cities}
                  loadData={loadData}
                  token={token}
                  showToast={showToast}
                  setCurrentHotel={setCurrentHotel}
                />
              )}

              {activeTab === "rooms" && (
                <RoomsPanel
                  rooms={rooms}
                  loadData={loadData}
                  token={token}
                  hotelId={user.hotelId ?? undefined}
                  showToast={showToast}
                />
              )}

              {activeTab === "guests" && (
                <GuestsPanel
                  guests={guests}
                  loadData={loadData}
                  token={token}
                  hotelId={user.hotelId ?? undefined}
                  showToast={showToast}
                />
              )}

              {activeTab === "reservations" && (
                <ReservationsPanel
                  reservations={reservations}
                  rooms={rooms}
                  guests={guests}
                  loadData={loadData}
                  token={token}
                  hotelId={user.hotelId ?? undefined}
                  user={user}
                  showToast={showToast}
                />
              )}

              {activeTab === "finance" && (
                <FinancePanel reservations={reservations} rooms={rooms} />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
