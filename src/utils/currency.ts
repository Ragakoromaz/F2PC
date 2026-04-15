import type { PlayMode, SnackItem } from "../types/console";

const MILLI_SYP_SCALE = 1_000;
const SECONDS_PER_MINUTE = 60;

const RATE_PER_MINUTE_SYP: Record<PlayMode, number> = {
  standard: 250,
  fourPlayer: 333,
};

const RATE_PER_SECOND_MILLI_SYP: Record<PlayMode, number> = {
  standard: Math.round((RATE_PER_MINUTE_SYP.standard * MILLI_SYP_SCALE) / SECONDS_PER_MINUTE),
  fourPlayer: Math.round((RATE_PER_MINUTE_SYP.fourPlayer * MILLI_SYP_SCALE) / SECONDS_PER_MINUTE),
};

export const getRatePerMinuteSyp = (mode: PlayMode) => RATE_PER_MINUTE_SYP[mode];

export const calculateGamingCostSyp = (mode: PlayMode, elapsedSeconds: number) => {
  const milliSyp = RATE_PER_SECOND_MILLI_SYP[mode] * elapsedSeconds;
  return Math.round(milliSyp / MILLI_SYP_SCALE);
};

export const calculateSnackTotalSyp = (snacks: SnackItem[]) =>
  snacks.reduce((total, snack) => total + snack.unitPriceSyp * snack.quantity, 0);

export const formatSyp = (value: number) => `${value.toLocaleString("en-US")} SYP`;
