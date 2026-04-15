import type { CheckoutSummary, ConsoleSession } from "../types/console";

const STORAGE_KEY = "gaming-lounge-state-v1";

export interface PersistedState {
  consoles: ConsoleSession[];
  checkoutHistory: CheckoutSummary[];
}

export const loadState = (): PersistedState | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as PersistedState;
    if (!Array.isArray(parsed.consoles) || !Array.isArray(parsed.checkoutHistory)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
};

export const saveState = (state: PersistedState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};
