import Link from "next/link";
import {
  CalendarDays,
  MapPin,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <nav className="flex items-center justify-between px-8 py-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-2xl font-bold text-blue-600"
        >
          <CalendarDays />
          EventPlanner
        </Link>

        <div className="flex gap-3">
          <Link
            href="/login"
            className="rounded-lg border bg-white px-5 py-2"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-blue-600 px-5 py-2 text-white"
          >
            Register
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="mx-auto flex w-fit items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-blue-700">
          <Sparkles size={17} />
          Smart Event Planning
        </div>

        <h1 className="mt-7 text-5xl font-bold md:text-6xl">
          Plan Your
          <span className="text-blue-600">
            {" "}Perfect Event
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
          Discover events, find venues and organize
          everything you need in one place.
        </p>

        <div className="mt-10 flex justify-center gap-4">
          <Link
            href="/register"
            className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white"
          >
            Start Planning
          </Link>

          <Link
            href="/events"
            className="rounded-xl border bg-white px-7 py-3 font-semibold"
          >
            Explore Events
          </Link>
        </div>

        <div className="mt-20 grid gap-6 md:grid-cols-3">
          <Feature
            icon={<CalendarDays />}
            title="Manage Events"
            text="Create and manage your events easily."
          />

          <Feature
            icon={<MapPin />}
            title="Find Venues"
            text="Discover suitable venues for your event."
          />

          <Feature
            icon={<Sparkles />}
            title="Smart Planning"
            text="Organize your complete event plan."
          />
        </div>
      </section>
    </main>
  );
}

function Feature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-8 shadow-sm">
      <div className="flex justify-center text-blue-600">
        {icon}
      </div>

      <h2 className="mt-4 text-xl font-bold">
        {title}
      </h2>

      <p className="mt-2 text-gray-600">
        {text}
      </p>
    </div>
  );
}