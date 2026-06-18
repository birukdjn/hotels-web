"use client";

import React, { createContext, useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  hotelId: number | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    hotelId?: number | null
  ) => Promise<void>;
  updateProfile: (firstName: string, lastName: string) => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Load token from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
      fetchUser(savedToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchUser = async (authToken: string) => {
    try {
      const res = await fetch("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
      } else {
        // Token is invalid/expired
        logout();
      }
    } catch (err: any) {
      console.error("Failed to fetch current user:", err);
      // Don't log out on network error, but stop loading
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Login failed. Invalid credentials.");
      }

      const { token: jwtToken } = data;
      localStorage.setItem("token", jwtToken);
      document.cookie = `token=${jwtToken}; path=/; max-age=86400; SameSite=Lax`;
      setToken(jwtToken);
      await fetchUser(jwtToken);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "An error occurred during login.");
      setIsLoading(false);
      throw err;
    }
  };

  const register = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    hotelId?: number | null
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, password, hotelId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Registration failed.");
      }

      const { token: jwtToken } = data;
      localStorage.setItem("token", jwtToken);
      document.cookie = `token=${jwtToken}; path=/; max-age=86400; SameSite=Lax`;
      setToken(jwtToken);
      await fetchUser(jwtToken);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "An error occurred during registration.");
      setIsLoading(false);
      throw err;
    }
  };

  const updateProfile = async (firstName: string, lastName: string) => {
    if (!token) return;
    setError(null);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ firstName, lastName }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to update profile.");
      }

      setUser(data);
    } catch (err: any) {
      setError(err.message || "An error occurred during profile update.");
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    setToken(null);
    setUser(null);
    setIsLoading(false);
    router.push("/login");
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        updateProfile,
        logout,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
