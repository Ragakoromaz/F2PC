export type ConsoleStatus = "available" | "occupied";
export type PlayMode = "standard" | "fourPlayer";
export type SnackCategory = "beverages" | "chips" | "snacks";
export type DeviceType = "playstation" | "pc";

export interface SnackItem {
  id: string;
  category: SnackCategory;
  name: string;
  quantity: number;
  unitPriceSyp: number;
}

export interface CheckoutSnackItem {
  name: string;
  quantity: number;
  unitPriceSyp: number;
  totalSyp: number;
}

export interface CheckoutSummary {
  deviceType: DeviceType;
  deviceName: string;
  consoleId: number;
  mode: PlayMode;
  endedAt: number;
  elapsedSeconds: number;
  gamingCostSyp: number;
  consumablesCostSyp: number;
  totalSyp: number;
  snacks: CheckoutSnackItem[];
  deviceCount?: number;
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

export interface PcSession {
  id: number;
  name: string;
  status: ConsoleStatus;
  sessionStartAt: number | null;
  snacks: SnackItem[];
  lastCheckout: CheckoutSummary | null;
}
