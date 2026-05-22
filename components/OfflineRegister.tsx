"use client";

import { useEffect } from "react";
import { useAppStore } from "../store/useAppStore";

export default function OfflineRegister() {
  const { initConnectionSync } = useAppStore();

  useEffect(() => {
    // Register the custom Service Worker for complete offline capabilities
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            console.log("🛰️ SW: Service Worker registered scope:", reg.scope);
          })
          .catch((err) => {
            console.error("❌ SW: Service Worker registration failed:", err);
          });
      });
    }

    // Activate global connection sync for offline/online transitions and queue flushing
    const unsubscribe = initConnectionSync();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [initConnectionSync]);

  return null;
}
