"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { Building2, ArrowLeft, LogIn, UserPlus, AlertCircle } from "lucide-react";
import { Toast, ToastType } from "../../components/Toast";

interface Hotel {
  id: number;
  name: string;
}

export default function LoginPage() {
  const { login, register, error, clearError } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    hotelId: "",
  });

  // Load hotels for registration dropdown
  useEffect(() => {
    if (!isLogin) {
      fetch("/api/hotels")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setHotels(data);
          }
        })
        .catch((err) => console.error("Failed to load hotels:", err));
    }
  }, [isLogin]);

  useEffect(() => {
    if (error) {
      setToast({ message: error, type: "error" });
      clearError();
    }
  }, [error, clearError]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(
          formData.firstName,
          formData.lastName,
          formData.email,
          formData.password,
          formData.hotelId ? parseInt(formData.hotelId) : null
        );
      }
    } catch (err: any) {
      // AuthContext handles error logging, we display via useEffect hook
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/10 transition-transform">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
              GoBet Hotels
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>
      </header>

      {/* Auth Box */}
      <main className="flex-1 flex items-center justify-center py-12 px-6">
        <div className="max-w-md w-full glass rounded-3xl p-8 space-y-6 shadow-2xl animate-fade-in">
          {/* Header */}
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400 mb-2">
              {isLogin ? <LogIn className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
            </div>
            <h2 className="text-2xl font-extrabold text-foreground">
              {isLogin ? "Sign In to PMS" : "Register Staff Account"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isLogin
                ? "Enter credentials to access your management dashboard"
                : "Create a receptionist account linked to your hotel"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Registration details */}
            {!isLogin && (
              <div className="grid grid-cols-2 gap-4 animate-fade-in">
                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground font-medium">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                    placeholder="Jane"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground font-medium">Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                    placeholder="Smith"
                  />
                </div>
              </div>
            )}

            {/* Email field */}
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground font-medium">Email Address *</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                placeholder="yourname@gobet.org"
              />
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground font-medium">Password *</label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                placeholder="••••••••"
              />
            </div>

            {/* Hotel dropdown for registration */}
            {!isLogin && (
              <div className="space-y-1.5 animate-fade-in">
                <label className="text-xs text-muted-foreground font-medium">Linked Hotel (Optional)</label>
                <select
                  name="hotelId"
                  value={formData.hotelId}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground"
                >
                  <option value="" className="bg-background text-foreground">No hotel (Register as independent staff)</option>
                  {hotels.map((hotel) => (
                    <option key={hotel.id} value={hotel.id} className="bg-background text-foreground">
                      {hotel.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                  <span>{isLogin ? "Sign In" : "Register"}</span>
                </>
              )}
            </button>
          </form>

          {/* Toggle */}
          <div className="text-center pt-2">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-medium cursor-pointer"
            >
              {isLogin ? "Don't have an account? Register as staff" : "Already have a staff account? Sign In"}
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-6 text-center text-[10px] text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} GoBet Hotels. All rights reserved.</p>
      </footer>
    </div>
  );
}
