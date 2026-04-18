import { Clock3, Monitor, Sandwich, ShoppingCart } from "lucide-react";
import { formatSyp } from "../../utils/currency";
import { formatDuration } from "../../utils/time";

interface PcCardProps {
  name: string;
  status: "available" | "occupied";
  elapsedSeconds: number;
  sessionSeconds: number;
  totalSyp: number;
  onStart: () => void;
  onStop: () => void;
  onAddSnack: () => void;
}

export const PcCard = ({
  name,
  status,
  elapsedSeconds,
  sessionSeconds,
  totalSyp,
  onStart,
  onStop,
  onAddSnack,
}: PcCardProps) => {
  const remainingSeconds = Math.max(0, sessionSeconds - elapsedSeconds);

  return (
    <article className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-100">{name}</h3>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            status === "occupied" ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-700 text-slate-200"
          }`}
        >
          {status === "occupied" ? "Occupied" : "Available"}
        </span>
      </div>

      <div className="space-y-2 text-sm text-slate-300">
        <p className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-violet-300" />
          <span>Session Time: {formatDuration(elapsedSeconds)}</span>
        </p>
        <p className="flex items-center gap-2">
          <Monitor className="h-4 w-4 text-violet-300" />
          <span>Remaining: {formatDuration(remainingSeconds)}</span>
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
          onClick={onAddSnack}
          className="col-span-2 flex items-center justify-center gap-1 rounded-lg bg-lime-400 px-3 py-2 text-sm font-semibold text-black"
        >
          <Sandwich className="h-4 w-4" />
          Add Snack
        </button>
      </div>
    </article>
  );
};
