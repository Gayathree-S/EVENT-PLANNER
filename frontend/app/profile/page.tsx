"use client";

import { useEffect, useState } from "react";

import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";
import { getUser, saveUser } from "@/lib/auth";

export default function ProfilePage() {
  const [user, setUser] = useState(getUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await api.get("/api/accounts/me/");
        const profile = response.data;
        saveUser(profile);
        setUser(profile);
      } catch (error) {
        console.error("Failed to load profile:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <main className="mx-auto max-w-3xl px-6 py-10">
          <h1 className="text-3xl font-bold">Profile</h1>

          <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm">
            {loading ? (
              <p className="text-gray-500">Loading profile...</p>
            ) : (
              <div className="space-y-5">
                <Info label="Username" value={user?.username || "-"} />
                <Info label="Email" value={user?.email || "-"} />
                <Info label="First Name" value={user?.first_name || "-"} />
                <Info label="Last Name" value={user?.last_name || "-"} />
                <Info label="Role" value={user?.role || "-"} />
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-medium">{value}</p>
    </div>
  );
}