import { useSyncExternalStore } from "react";
import { BUILD_YEAR } from "@/constants/site";

const subscribe = () => () => undefined;

/** The current year in the browser; the build year in the prerendered HTML. */
export function useCurrentYear(): number {
  return useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => BUILD_YEAR,
  );
}
