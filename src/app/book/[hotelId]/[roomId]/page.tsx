"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Calendar,
  CreditCard,
  Phone,
  Mail,
  User,
  Globe,
  FileText,
  DollarSign,
  QrCode,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

interface Hotel {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
}

interface Room {
  id: number;
  roomNumber: string;
  capacity: number;
  pricePerNight: number;
  status: string;
  hotelId: number;
}

function BookingCheckoutContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const hotelId = params?.hotelId;
  const roomId = params?.roomId;

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [nights, setNights] = useState(1);
  const [totalCost, setTotalCost] = useState(0);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nationality, setNationality] = useState("Ethiopian");
  const [nationalId, setNationalId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("MOBILE_MONEY");
  const [paymentProvider, setPaymentProvider] = useState("telebirr"); // telebirr, cbe_birr, card
  const [txRef, setTxRef] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Read checkIn and checkOut dates from query params
    const checkInDate = searchParams.get("checkIn") || new Date().toISOString().split("T")[0];
    const checkOutDate = searchParams.get("checkOut") || new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split("T")[0];

    setCheckIn(checkInDate);
    setCheckOut(checkOutDate);

    // Compute nights
    const d1 = new Date(checkInDate);
    const d2 = new Date(checkOutDate);
    const timeDiff = d2.getTime() - d1.getTime();
    const computedNights = Math.max(1, Math.ceil(timeDiff / (1000 * 3600 * 24)));
    setNights(computedNights);
  }, [searchParams]);

  useEffect(() => {
    if (!hotelId || !roomId) return;

    setLoading(true);
    setError("");

    Promise.all([
      fetch(`/api/hotels/${hotelId}`).then((r) => {
        if (!r.ok) throw new Error("Failed to load hotel profile");
        return r.json();
      }),
      fetch(`/api/rooms/${roomId}`).then((r) => {
        if (!r.ok) throw new Error("Failed to load room details");
        return r.json();
      }),
    ])
      .then(([hotelData, roomData]) => {
        setHotel(hotelData);
        setRoom(roomData);
        // Calculate initial cost
        setTotalCost(roomData.pricePerNight * nights);
      })
      .catch((err) => {
        console.error(err);
        setError("Error loading stay details. Please go back and retry.");
      })
      .finally(() => setLoading(false));
  }, [hotelId, roomId, nights]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !txRef) {
      setError("Please fill in all required guest fields and enter your payment Transaction Reference ID.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/bookings/public", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hotelId: Number(hotelId),
          roomId: Number(roomId),
          checkInDate: checkIn,
          checkOutDate: checkOut,
          guestFullName: fullName,
          guestEmail: email,
          guestPhone: phone,
          guestNationality: nationality,
          guestNationalId: nationalId || "N/A",
          paymentMethod: paymentMethod,
          transactionReference: txRef,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Checkout failed. The selected room may be booked already.");
      }

      // Redirect to confirmation page
      router.push(
        `/confirmation?reservationId=${data.reservationId}&guestName=${encodeURIComponent(
          data.guestName
        )}&checkIn=${data.checkInDate}&checkOut=${data.checkOutDate}&roomNumber=${
          data.roomNumber
        }&totalAmount=${data.totalAmount}&txRef=${data.transactionReference}&paymentMethod=${
          data.paymentMethod
        }&hotelName=${encodeURIComponent(hotel?.name || "")}`
      );
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center text-muted-foreground">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-sm">Configuring booking receipt...</p>
      </div>
    );
  }

  if (error && !hotel) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
        <h2 className="text-lg font-bold">Booking Error</h2>
        <p className="text-sm text-muted-foreground">{error}</p>
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <ChevronLeft className="w-4 h-4" /> Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="bg-background text-foreground min-h-screen py-10 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Back Link */}
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-8 font-semibold transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Modify Stay Selection
        </button>

        <h1 className="text-3xl font-extrabold tracking-tight mb-8">Confirm Your Stay</h1>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-2xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Guest Checkout Forms Column */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Step 1: Personal Details */}
              <div className="p-6 bg-card border border-border/40 rounded-3xl space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-border/40 pb-3 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center text-accent text-xs font-bold">1</div>
                  <h2 className="font-bold text-sm">Guest Details</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <User className="w-3 h-3 text-accent" /> Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Biruk Hailu"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="bg-muted border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <Mail className="w-3 h-3 text-accent" /> Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. biruk@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-muted border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <Phone className="w-3 h-3 text-accent" /> Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +251 911 223344"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="bg-muted border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <Globe className="w-3 h-3 text-accent" /> Nationality
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ethiopian"
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="bg-muted border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="flex flex-col sm:col-span-2 space-y-1">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <FileText className="w-3 h-3 text-accent" /> National ID / Passport Number
                    </label>
                    <input
                      type="text"
                      placeholder="Enter ID number (optional)"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      className="bg-muted border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Payment and Verification */}
              <div className="p-6 bg-card border border-border/40 rounded-3xl space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-border/40 pb-3 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center text-accent text-xs font-bold">2</div>
                  <h2 className="font-bold text-sm">Select Local Payment</h2>
                </div>

                {/* Local Payment Provider Selection Tabs */}
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("MOBILE_MONEY");
                      setPaymentProvider("telebirr");
                    }}
                    className={`p-3 border rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-bold ${
                      paymentProvider === "telebirr"
                        ? "border-accent bg-accent/5 text-accent"
                        : "border-border/40 bg-muted/20 hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <QrCode className="w-5 h-5" />
                    Telebirr
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("BANK_TRANSFER");
                      setPaymentProvider("cbe_birr");
                    }}
                    className={`p-3 border rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-bold ${
                      paymentProvider === "cbe_birr"
                        ? "border-accent bg-accent/5 text-accent"
                        : "border-border/40 bg-muted/20 hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <DollarSign className="w-5 h-5" />
                    CBE Birr
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("CARD");
                      setPaymentProvider("card");
                    }}
                    className={`p-3 border rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-bold ${
                      paymentProvider === "card"
                        ? "border-accent bg-accent/5 text-accent"
                        : "border-border/40 bg-muted/20 hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    Visa/Card
                  </button>
                </div>

                {/* Merchant Transfer Guidelines */}
                <div className="p-4 bg-muted/30 border border-border/40 rounded-2xl space-y-2 text-xs">
                  <span className="font-bold text-foreground">How to Complete Payment:</span>
                  <p className="text-muted-foreground leading-relaxed">
                    {paymentProvider === "telebirr" && (
                      <>
                        1. Open your <b>telebirr app</b> or dial <b>*127#</b>.<br />
                        2. Make a payment of <b>{totalCost} Birr</b> to Merchant Code: <b>994827</b>.<br />
                        3. Copy the received Transaction Reference ID and paste it in the field below.
                      </>
                    )}
                    {paymentProvider === "cbe_birr" && (
                      <>
                        1. Use your CBE Mobile Banking app or dial <b>*889#</b>.<br />
                        2. Transfer <b>{totalCost} Birr</b> to Commercial Bank account: <b>1000183726241</b> (GoBet Booking).<br />
                        3. Paste the transaction reference code from your SMS receipt below.
                      </>
                    )}
                    {paymentProvider === "card" && (
                      <>
                        1. Click payment button to launch mock secure card gateway.<br />
                        2. Simulate Visa/Mastercard verification for <b>{totalCost} Birr</b>.<br />
                        3. Enter simulated gateway transaction ID below: <b>TX-MOCK-CARD</b>.
                      </>
                    )}
                  </p>
                </div>

                {/* Transaction Ref input */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                    Transaction Reference ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TX-48274928"
                    value={txRef}
                    onChange={(e) => setTxRef(e.target.value)}
                    className="bg-muted border border-border/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-2xl bg-accent text-accent-foreground hover:bg-accent/90 disabled:opacity-50 font-bold transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-accent-foreground border-t-transparent rounded-full" />
                    Confirming Reservation...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Pay & Complete Booking
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Stay summary Card Column */}
          <div className="space-y-6">
            <div className="p-6 bg-card border border-border/40 rounded-3xl space-y-4 shadow-sm">
              <h3 className="font-extrabold text-sm border-b border-border/40 pb-3 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-accent" /> Booking Summary
              </h3>

              {hotel && room && (
                <div className="space-y-4 text-xs">
                  <div>
                    <div className="font-bold text-foreground text-sm leading-tight">{hotel.name}</div>
                    <div className="text-muted-foreground mt-0.5">{hotel.address}, {hotel.city}</div>
                  </div>

                  <div className="p-3 bg-muted/30 border border-border/40 rounded-2xl space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Room Number:</span>
                      <span className="font-bold">Room {room.roomNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Capacity:</span>
                      <span className="font-bold">Sleeps {room.capacity}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check-in:</span>
                      <span className="font-bold">{checkIn}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check-out:</span>
                      <span className="font-bold">{checkOut}</span>
                    </div>
                    <div className="flex justify-between border-b border-border/40 pb-2.5">
                      <span className="text-muted-foreground">Length of Stay:</span>
                      <span className="font-bold">{nights} night{nights > 1 ? "s" : ""}</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Rate:</span>
                      <span>{room.pricePerNight} Birr / night</span>
                    </div>
                    <div className="flex justify-between text-base font-extrabold pt-2 border-t border-border/40 text-accent">
                      <span>Total Amount:</span>
                      <span>{totalCost} Birr</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingCheckoutPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-6 py-20 text-center text-muted-foreground">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-sm">Configuring booking receipt...</p>
      </div>
    }>
      <BookingCheckoutContent />
    </Suspense>
  );
}
