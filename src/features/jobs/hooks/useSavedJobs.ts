"use client";

import { useSyncExternalStore } from "react";
import {
  getSnapshot, removeSaved, restoreSaved, serverSnapshot, subscribe, toggleSaved,
} from "../services/demoBookmarks";

export function useSavedJobs() {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
  return { ...state, removeSaved, restoreSaved, toggleSaved };
}
