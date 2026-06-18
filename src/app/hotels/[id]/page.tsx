"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Calendar,
  Phone,
  Mail,
  MapPin,
  BedDouble,
  Users,
  ChevronLeft,
  ArrowRight,
  ShieldAlert,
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

interface Room {
  id: number;
  roomNumber: string;
  capacity: number;
  pricePerNight: number;
  status: string;
  hotelId: number;
}

export default function HotelDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const hotelId = params?.id;
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Read date parameters from URL
    const urlCheckIn = searchParams.get("checkIn");
    const urlCheckOut = searchParams.get("checkOut");

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    setCheckIn(urlCheckIn || today.toISOString().split("T")[0]);
    setCheckOut(urlCheckOut || tomorrow.toISOString().split("T")[0]);
  }, [searchParams]);

  useEffect(() => {
    if (!hotelId) return;

    setLoading(true);
    setError("");

    // Fetch hotel details
    Promise.all([
      fetch(`/api/hotels/${hotelId}`).then((r) => {
        if (!r.ok) throw new Error("Failed to fetch hotel details");
        return r.json();
      }),
      fetch(`/api/rooms/hotel/${hotelId}`).then((r) => {
        if (!r.ok) throw new Error("Failed to fetch rooms list");
        return r.json();
      }),
    ])
      .then(([hotelData, roomsData]) => {
        setHotel(hotelData);
        if (Array.isArray(roomsData)) {
          setRooms(roomsData);
        }
      })
      .catch((err) => {
        console.error(err);
        setError("Could not load hotel information. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [hotelId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center text-muted-foreground">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-sm">Retrieving hotel details and rooms...</p>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-destructive mx-auto" />
        <h2 className="text-lg font-bold">Error Loading Stay</h2>
        <p className="text-sm text-muted-foreground">{error || "Hotel profile not found."}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-background text-foreground min-h-screen transition-colors duration-300">
      
      {/* Header Profile Section */}
      <section className="border-b border-border/40 py-10 bg-muted/10">
        <div className="max-w-7xl mx-auto px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-6 font-semibold transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Back to Search
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center font-extrabold text-xl text-accent">
                  {hotel.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{hotel.name}</h1>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    {hotel.address}, {hotel.city || "Ethiopia"}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Contact Info */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground border-t md:border-t-0 md:border-l border-border/40 pt-4 md:pt-0 md:pl-6">
              <span className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-accent" />
                {hotel.phone || "No phone listed"}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-accent" />
                {hotel.email || "No email listed"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Stay Dates Picker / Selector */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <div className="p-5 bg-card border border-border/40 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="font-bold text-sm">Review Stay Dates</h3>
            <p className="text-xs text-muted-foreground">Modify dates to book your exact room matches</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Check-In */}
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Check-in</span>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="bg-muted border border-border/40 rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none"
              />
            </div>
            {/* Check-Out */}
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Check-out</span>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                min={checkIn || new Date().toISOString().split("T")[0]}
                className="bg-muted border border-border/40 rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Available Rooms Grid */}
      <section className="max-w-7xl mx-auto px-6 pb-16">
        <h2 className="text-xl font-bold mb-6">Select Room Option</h2>

        {rooms.length === 0 ? (
          <div className="text-center py-16 border border-border/40 bg-card rounded-3xl">
            <BedDouble className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-sm font-semibold">No room listings found</h3>
            <p className="text-xs text-muted-foreground mt-1">
              This hotel does not have room listings set up yet. Check back later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="p-6 bg-card border border-border/40 rounded-3xl hover:border-border transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                        <BedDouble className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">Room {room.roomNumber}</div>
                        <div className="text-[10px] text-muted-foreground">Standard Room</div>
                      </div>
                    </div>
                    <span
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        room.status === "AVAILABLE"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                      }`}
                    >
                      {room.status.toLowerCase()}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground bg-muted/20 p-2.5 rounded-xl">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-accent" />
                      Sleeps {room.capacity} guests
                    </span>
                  </div>
                </div>

                <div className="pt-6 border-t border-border/40 mt-6 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-extrabold text-accent">{room.pricePerNight} Birr</span>
                    <span className="text-[10px] text-muted-foreground"> / night</span>
                  </div>

                  <Link
                    href={`/book/${hotel.id}/${room.id}?checkIn=${checkIn}&checkOut=${checkOut}`}
                    className="text-xs font-semibold px-4 py-2 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    Book Now
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
