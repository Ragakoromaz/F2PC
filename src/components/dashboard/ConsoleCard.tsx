import { Clock3, Gamepad2, Sandwich, ShoppingCart, ToggleLeft } from "lucide-react";
import type { PlayMode } from "../../types/console";
import { formatSyp } from "../../utils/currency";
import { formatDuration } from "../../utils/time";

interface ConsoleCardProps {
  name: string;
  status: "available" | "occupied";
  mode: PlayMode;
  elapsedSeconds: number;
  totalSyp: number;
  onStart: () => void;
  onStop: () => void;
  onSwitchMode: () => void;
  onAddSnack: () => void;
}

const modeLabel: Record<PlayMode, string> = {
  standard: "Standard",
  fourPlayer: "4-Player",
};

export const ConsoleCard = ({
  name,
  status,
  mode,
  elapsedSeconds,
  totalSyp,
  onStart,
  onStop,
  onSwitchMode,
  onAddSnack,
}: ConsoleCardProps) => (
  <article className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 shadow-lg">
    <div className="mb-4 flex items-center justify-between">
      <h3 className="text-lg font-bold text-slate-100">{name}</h3>
      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          status === "occupied"
            ? "bg-emerald-500/20 text-emerald-300"
            : "bg-slate-700 text-slate-200"
        }`}
      >
        {status === "occupied" ? "Occupied" : "Available"}
      </span>
    </div>

    <div className="space-y-2 text-sm text-slate-300">
      <p className="flex items-center gap-2">
        <Clock3 className="h-4 w-4 text-violet-300" />
        <span>{formatDuration(elapsedSeconds)}</span>
      </p>
      <p className="flex items-center gap-2">
        <Gamepad2 className="h-4 w-4 text-violet-300" />
        <span>{modeLabel[mode]} Mode</span>
      </p>
      <p className="text-xl font-semibold text-violet-300">{formatSyp(totalSyp)}</p>
    </div>

    <div className="mt-4 grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={onStart}
        disabled={status === "occupied"}
        className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
      >
        Start Session
      </button>
      <button
        type="button"
        onClick={onStop}
        disabled={status === "available"}
        className="flex items-center justify-center gap-1 rounded-lg bg-rose-500 px-3 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ShoppingCart className="h-4 w-4" />
        Stop / Checkout
      </button>
      <button
        type="button"
        onClick={onSwitchMode}
        disabled={status === "available"}
        className="flex items-center justify-center gap-1 rounded-lg bg-violet-500 px-3 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ToggleLeft className="h-4 w-4" />
        Switch Mode
      </button>
      <button
        type="button"
        onClick={onAddSnack}
        className="flex items-center justify-center gap-1 rounded-lg bg-lime-400 px-3 py-2 text-sm font-semibold text-black"
      >
        <Sandwich className="h-4 w-4" />
        Add Snack
      </button>
    </div>
  </article>
);
