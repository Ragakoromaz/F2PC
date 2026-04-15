export type ConsoleStatus = "available" | "occupied";
export type PlayMode = "standard" | "fourPlayer";
export type SnackCategory = "beverages" | "chips" | "snacks";

export interface SnackItem {
  id: string;
  category: SnackCategory;
  name: string;
  quantity: number;
  unitPriceSyp: number;
}

export interface CheckoutSummary {
  consoleId: number;
  mode: PlayMode;
  endedAt: number;
  elapsedSeconds: number;
  gamingCostSyp: number;
  consumablesCostSyp: number;
  totalSyp: number;
}

export interface ConsoleSession {
  id: number;
  name: string;
  status: ConsoleStatus;
  mode: PlayMode;
  sessionStartAt: number | null;
  snacks: SnackItem[];
  lastCheckout: CheckoutSummary | null;
}
