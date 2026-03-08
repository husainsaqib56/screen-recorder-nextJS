"use client";

import { useEffect } from "react";

export default function DevReloadHandler() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    const handler = (event: ErrorEvent) => {
      if (event.message?.includes("Failed to find Server Action")) {
        console.warn("Server restarted. Reloading page...");
        window.location.reload();
      }
    };

    window.addEventListener("error", handler);

    return () => {
      window.removeEventListener("error", handler);
    };
  }, []);

  return null;
}
