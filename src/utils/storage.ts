import type { CheckoutSummary, ConsoleSession, PcSession } from "../types/console";

const STORAGE_KEY = "gaming-lounge-state-v1";

export interface PersistedState {
  consoles: ConsoleSession[];
  pcs: PcSession[];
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

    return {
      consoles: parsed.consoles,
      pcs: Array.isArray(parsed.pcs) ? parsed.pcs : [],
      checkoutHistory: parsed.checkoutHistory.map((invoice) => ({
        ...invoice,
        snacks: Array.isArray(invoice.snacks) ? invoice.snacks : [],
      })),
    };
  } catch {
    return null;
  }
};

export const saveState = (state: PersistedState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};
