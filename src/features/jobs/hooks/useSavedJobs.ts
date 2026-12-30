"use client";

import { useSyncExternalStore } from "react";
import {
  getSnapshot, removeSaved, serverSnapshot, subscribe, toggleSaved,
} from "../services/demoBookmarks";

export function useSavedJobs() {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
  return { ...state, removeSaved, toggleSaved };
}
