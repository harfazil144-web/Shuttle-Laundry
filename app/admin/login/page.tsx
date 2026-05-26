"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  function login(e: React.FormEvent) {
    e.preventDefault();

    if (username === "admin" && password === "shuttle123") {
      localStorage.setItem("shuttle-admin", "true");
      router.push("/admin/dashboard");
      return;
    }

    setError("Username atau password salah. Silakan hubungi pemilik/admin utama.");
  }

  return (
    <main className="min-h-screen bg-blue-50 px-4 py-12">
      <form onSubmit={login} className="mx-auto max-w-md rounded-[2rem] bg-white p-8 shadow-soft">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white">
          <Lock />
        </div>
        <h1 className="text-center text-3xl font-black">Admin Login</h1>
        <p className="mt-2 text-center text-gray-500">
          Halaman khusus admin Shuttle Laundry.
        </p>

        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="mt-6 w-full rounded-2xl border px-4 py-3 outline-none focus:border-primary-500"
          placeholder="Username"
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          className="mt-3 w-full rounded-2xl border px-4 py-3 outline-none focus:border-primary-500"
          placeholder="Password"
        />
        {error && <p className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <button className="mt-5 w-full rounded-2xl bg-primary-600 py-3 font-bold text-white hover:bg-primary-700">
          Masuk Dashboard
        </button>
      </form>
    </main>
  );
}
