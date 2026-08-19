"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  LogOut,
  User,
} from "lucide-react";

import { getUser, logout } from "@/lib/auth";

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<any | null>(null);

  useEffect(() => {
    // Defer reading client-only state until after mount to match SSR output.
    const u = getUser();
    setUser(u);
  }, []);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <nav className="border-b bg-white px-6 py-4 shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-xl font-bold text-blue-600"
        >
          <CalendarDays size={26} />
          EventPlanner
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          <Link
            href="/dashboard"
            className="hover:text-blue-600"
          >
            Dashboard
          </Link>

          <Link
            href="/events"
            className="hover:text-blue-600"
          >
            Events
          </Link>

          <Link
            href="/planner"
            className="hover:text-blue-600"
          >
            Planner
          </Link>

          <Link
            href="/venues"
            className="hover:text-blue-600"
          >
            Venues
          </Link>

          <Link
            href="/profile"
            className="flex items-center gap-1 hover:text-blue-600"
          >
            <User size={17} />
            {user?.username || "Profile"}
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-red-500 hover:text-red-700"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
