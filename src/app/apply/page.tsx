"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, ArrowLeft, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { Toast, ToastType } from "../../components/Toast";

export default function ApplyPage() {
  const [formData, setFormData] = useState({
    contactFirstName: "",
    contactLastName: "",
    email: "",
    phoneNumber: "",
    hotelName: "",
    tinNumber: "",
    businessRegistrationNumber: "",
    logoUrl: "",
    businessLicenseUrl: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/partner-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSubmitted(true);
        setToast({ message: "Application submitted successfully!", type: "success" });
      } else {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.error || "Failed to submit application.");
      }
    } catch (err: any) {
      console.error(err);
      setToast({ message: err.message || "Something went wrong. Please try again.", type: "error" });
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

      {/* Form Container */}
      <main className="flex-1 flex items-center justify-center py-12 px-6">
        <div className="max-w-2xl w-full">
          {submitted ? (
            <div className="glass border border-emerald-500/20 rounded-3xl p-8 text-center space-y-4 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 shadow-lg shadow-emerald-500/10">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-foreground">Application Received!</h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                Thank you for applying to partner with GoBet Hotels. Our administration team is reviewing your TIN and business registration details. If approved, we will email your administrator account details to:
              </p>
              <div className="inline-block px-4 py-2 rounded-xl bg-muted border border-border text-sm font-semibold text-blue-600 dark:text-blue-400">
                {formData.email}
              </div>
              <div className="pt-6">
                <Link
                  href="/"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-blue-500/10 transition-all inline-flex items-center gap-1.5"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="glass rounded-3xl p-8 space-y-6 animate-fade-in shadow-2xl">
              <div className="space-y-1">
                <h2 className="text-2xl font-extrabold text-foreground">Partner Application</h2>
                <p className="text-xs text-muted-foreground">Apply to list and manage your hotel property on our unified PMS platform.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-border/40 pb-2">
                    Primary Contact Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">First Name *</label>
                      <input
                        type="text"
                        name="contactFirstName"
                        required
                        value={formData.contactFirstName}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="John"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">Last Name *</label>
                      <input
                        type="text"
                        name="contactLastName"
                        required
                        value={formData.contactLastName}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="Doe"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="admin@myhotel.com"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">Phone Number *</label>
                      <input
                        type="text"
                        name="phoneNumber"
                        required
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="+2519..."
                      />
                    </div>
                  </div>
                </div>

                {/* Hotel details */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-border/40 pb-2">
                    Property & Business Info
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">Hotel Name *</label>
                      <input
                        type="text"
                        name="hotelName"
                        required
                        value={formData.hotelName}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="My Luxury Resort"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">TIN Number *</label>
                      <input
                        type="text"
                        name="tinNumber"
                        required
                        value={formData.tinNumber}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="TIN-12345678"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">Registration Number *</label>
                      <input
                        type="text"
                        name="businessRegistrationNumber"
                        required
                        value={formData.businessRegistrationNumber}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="REG-8822314"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">Hotel Logo URL (Optional)</label>
                      <input
                        type="text"
                        name="logoUrl"
                        value={formData.logoUrl}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">Business License URL (Optional)</label>
                      <input
                        type="text"
                        name="businessLicenseUrl"
                        value={formData.businessLicenseUrl}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="https://..."
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground font-medium">Address *</label>
                      <input
                        type="text"
                        name="address"
                        required
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-blue-500/50 text-foreground placeholder:text-muted-foreground/60"
                        placeholder="Hossana, Ethiopia"
                      />
                    </div>
                  </div>
                </div>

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
                      <Send className="w-4 h-4" />
                      <span>Submit Application</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-6 text-center text-[10px] text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} GoBet Hotels. All rights reserved.</p>
      </footer>
    </div>
  );
}
