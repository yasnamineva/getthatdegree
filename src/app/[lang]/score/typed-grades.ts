"use client";

// Grades typed on this page, as text. They live in this browser tab only, so
// they survive a visit to a programme page and are gone when the tab closes.

import { useSyncExternalStore } from "react";

const KEY = "uniplatform:score-grades";
const none: Record<string, string> = {};
const listeners = new Set<() => void>();
let cache: Record<string, string> | null = null;

function read() {
  if (cache) return cache;
  try {
    cache = (JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Record<string, string> | null) ?? none;
  } catch {
    cache = none;
  }
  return cache;
}

function write(next: Record<string, string>) {
  cache = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable (private mode): the grades stay until the page is closed.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useTypedGrades = () => useSyncExternalStore(subscribe, read, () => none);
export const typeGrade = (key: string, text: string) => write({ ...read(), [key]: text });
/** An empty text hides the profile's grade too, so "clear" really empties the form. */
export const clearGrades = (keys: string[]) => write(Object.fromEntries(keys.map((k) => [k, ""])));
