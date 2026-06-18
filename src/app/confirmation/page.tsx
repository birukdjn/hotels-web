"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle,
  Calendar,
  Building,
  BedDouble,
  User,
  CreditCard,
  Printer,
  Home,
  Receipt,
} from "lucide-react";

function ConfirmationContent() {
  const searchParams = useSearchParams();

  const reservationId = searchParams.get("reservationId");
  const guestName = searchParams.get("guestName");
  const checkIn = searchParams.get("checkIn");
  const checkOut = searchParams.get("checkOut");
  const roomNumber = searchParams.get("roomNumber");
  const totalAmount = searchParams.get("totalAmount");
  const txRef = searchParams.get("txRef");
  const paymentMethod = searchParams.get("paymentMethod");
  const hotelName = searchParams.get("hotelName");

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-background text-foreground min-h-screen py-16 flex flex-col items-center justify-center transition-colors duration-300">
      <div className="max-w-2xl w-full px-6 space-y-8 animate-fade-in">
        
        {/* Success Header */}
        <div className="text-center space-y-3">
          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
          <h1 className="text-3xl font-extrabold tracking-tight">Booking Confirmed!</h1>
          <p className="text-xs text-muted-foreground">
            Thank you for booking with GoBet. Your room reservation is locked in and pre-paid.
          </p>
        </div>

        {/* Voucher Receipt Card */}
        <div className="bg-card border border-border/40 rounded-3xl overflow-hidden shadow-xl">
          {/* Voucher Header */}
          <div className="bg-accent/5 border-b border-border/40 p-6 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-accent" />
              <span className="font-bold text-xs uppercase tracking-wider">Stay Voucher</span>
            </div>
            <div className="text-xs text-muted-foreground font-bold bg-muted px-3 py-1 rounded-lg">
              ID: #{reservationId || "000"}
            </div>
          </div>

          {/* Voucher Details */}
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Hotel */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-accent" /> Hotel Property
                </span>
                <p className="text-sm font-bold">{hotelName || "Stay Location"}</p>
              </div>

              {/* Room Number */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                  <BedDouble className="w-3.5 h-3.5 text-accent" /> Room Number
                </span>
                <p className="text-sm font-bold">Room {roomNumber || "N/A"}</p>
              </div>

              {/* Guest name */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-accent" /> Primary Guest
                </span>
                <p className="text-sm font-bold">{guestName || "Guest User"}</p>
              </div>

              {/* Payment Details */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-accent" /> Payment Info
                </span>
                <p className="text-xs text-muted-foreground">
                  <span className="font-bold text-foreground">Method:</span> {paymentMethod || "MOBILE_MONEY"}<br />
                  <span className="font-bold text-foreground">Ref ID:</span> {txRef || "N/A"}
                </p>
              </div>

              {/* CheckIn / Out range */}
              <div className="sm:col-span-2 p-4 bg-muted/30 border border-border/40 rounded-2xl grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-accent" /> Check-in Date
                  </span>
                  <p className="font-bold text-sm text-foreground">{checkIn || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-accent" /> Check-out Date
                  </span>
                  <p className="font-bold text-sm text-foreground">{checkOut || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Price Footer */}
            <div className="border-t border-border/40 pt-4 flex justify-between items-center text-sm">
              <span className="text-muted-foreground font-bold">Paid Amount</span>
              <span className="text-xl font-extrabold text-accent">{totalAmount || "0"} Birr</span>
            </div>
          </div>
        </div>

        {/* Buttons / Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handlePrint}
            className="h-11 px-6 rounded-2xl border border-border/60 hover:bg-muted text-foreground font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Voucher
          </button>
          
          <Link
            href="/"
            className="h-11 px-6 rounded-2xl bg-accent text-accent-foreground hover:bg-accent/90 font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-accent/20 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-6 py-20 text-center text-muted-foreground">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-sm">Loading voucher receipt...</p>
      </div>
    }>
      <ConfirmationContent />
    </Suspense>
  );
}
