"use client";

import { useSyncExternalStore } from "react";

// A small store kept in localStorage, so the cart and wishlist survive reloads and are shared
// between tabs. The server render always sees `initial`, which keeps hydration consistent.
export function createLocalStore<T>(key: string, initial: T, isValid: (v: unknown) => v is T) {
  let value: T = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  function load() {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      const raw = window.localStorage.getItem(key);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      if (isValid(parsed)) value = parsed;
    } catch {
      // Storage blocked or corrupted: start empty.
    }
    window.addEventListener("storage", (e) => {
      if (e.key !== key) return;
      try {
        const parsed: unknown = e.newValue ? JSON.parse(e.newValue) : initial;
        value = isValid(parsed) ? parsed : initial;
      } catch {
        value = initial;
      }
      listeners.forEach((l) => l());
    });
  }

  function set(next: T | ((prev: T) => T)) {
    load();
    value = typeof next === "function" ? (next as (prev: T) => T)(value) : next;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private mode or full storage: keep the in-memory value for this visit.
    }
    listeners.forEach((l) => l());
  }

  function get(): T {
    load();
    return value;
  }

  function subscribe(listener: () => void) {
    load();
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function useValue(): T {
    return useSyncExternalStore(subscribe, get, () => initial);
  }

  // True once the browser value is available (false during the server render and hydration).
  function useHydrated(): boolean {
    return useSyncExternalStore(subscribe, () => true, () => false);
  }

  return { get, set, subscribe, useValue, useHydrated };
}
