import type { CheckoutSummary } from "../../types/console";
import { formatSyp } from "../../utils/currency";
import { formatDuration } from "../../utils/time";

interface CheckoutModalProps {
  summary: CheckoutSummary;
  onClose: () => void;
  onConfirm: () => void;
}

export const CheckoutModal = ({ summary, onClose, onConfirm }: CheckoutModalProps) => (
  <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
    <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6">
      <h3 className="text-lg font-bold text-slate-100">
        Checkout - {summary.deviceName || `Console ${summary.consoleId}`}
      </h3>
      <div className="mt-4 space-y-2 rounded-lg bg-slate-800/70 p-4 text-sm text-slate-200">
        {summary.deviceType === "pc" && (
          <p className="flex justify-between">
            <span>Running PCs</span>
            <span>{summary.deviceCount ?? 1}</span>
          </p>
        )}
        <p className="flex justify-between">
          <span>Mode</span>
          <span>{summary.mode === "standard" ? "Standard" : "4-Player"}</span>
        </p>
        <p className="flex justify-between">
          <span>Time Played</span>
          <span>{formatDuration(summary.elapsedSeconds)}</span>
        </p>
        <p className="flex justify-between">
          <span>Gaming Cost</span>
          <span>{formatSyp(summary.gamingCostSyp)}</span>
        </p>
        <p className="flex justify-between">
          <span>Consumables Cost</span>
          <span>{formatSyp(summary.consumablesCostSyp)}</span>
        </p>
        {summary.snacks.length > 0 && (
          <div className="rounded-md border border-slate-700 bg-slate-900/60 p-2">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Snack Items</p>
            <div className="space-y-1 text-xs text-slate-300">
              {summary.snacks.map((snack, index) => (
                <p key={`${snack.name}-${index}`} className="flex justify-between">
                  <span>
                    {snack.name} x{snack.quantity}
                  </span>
                  <span>{formatSyp(snack.totalSyp)}</span>
                </p>
              ))}
            </div>
          </div>
        )}
        <p className="mt-2 flex justify-between border-t border-slate-700 pt-3 text-base font-semibold text-violet-300">
          <span>Final Total</span>
          <span>{formatSyp(summary.totalSyp)}</span>
        </p>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-black"
        >
          Confirm Checkout
        </button>
      </div>
    </div>
  </div>
);
