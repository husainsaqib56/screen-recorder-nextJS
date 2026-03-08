"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SimpleAuth({
  currentUser,
}: {
  currentUser: string | null;
}) {
  const [userName, setUserName] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    if (!userName.trim()) return;
    await fetch("api/fake-login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userName }),
    });
    router.refresh();
  };

  const handleLogout = async () => {
    await fetch("api/fake-logout", {
      method: "DELETE",
    });
    router.refresh();
  };

  if (currentUser) {
    return (
      <div className="flex items-center gap-4">
        <span className="text-slate-400 text-sm">
          Logged in as {currentUser}
        </span>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white py-1 px-3 rounded-md text-sm"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        placeholder="Enter your name"
        value={userName}
        onChange={(e) => setUserName(e.target.value)}
        className="bg-slate-800 text-slate-400 placeholder:text-slate-500 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        onClick={handleLogin}
        className="bg-blue-500 hover:bg-blue-600 text-white py-1 px-3 rounded-md text-sm"
      >
        Login
      </button>
    </div>
  );
}
