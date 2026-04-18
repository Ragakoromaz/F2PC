import { useState } from "react";
import type { CheckoutSummary } from "../../types/console";
import { formatSyp } from "../../utils/currency";
import { formatDuration } from "../../utils/time";

interface DailyLedgerProps {
  checkoutHistory: CheckoutSummary[];
  onDeleteInvoice: (historyIndex: number) => void;
  onEditInvoice: (historyIndex: number, invoice: CheckoutSummary) => void;
}

const toDateTimeLocal = (timestamp: number) => {
  const date = new Date(timestamp);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
};

export const DailyLedger = ({ checkoutHistory, onDeleteInvoice, onEditInvoice }: DailyLedgerProps) => {
  const [editingState, setEditingState] = useState<{
    index: number;
    endedAt: string;
    elapsedSeconds: number;
    gamingCostSyp: number;
    consumablesCostSyp: number;
  } | null>(null);

  const allRecords = checkoutHistory
    .map((item, index) => ({ item, index }))
    .sort((a, b) => b.item.endedAt - a.item.endedAt);

  const gamingRevenue = allRecords.reduce((sum, entry) => sum + entry.item.gamingCostSyp, 0);
  const snacksRevenue = allRecords.reduce((sum, entry) => sum + entry.item.consumablesCostSyp, 0);
  const totalRevenue = gamingRevenue + snacksRevenue;
  const groupedByDay = allRecords.reduce<
    Array<{ dayKey: string; dayLabel: string; entries: Array<{ item: CheckoutSummary; index: number }> }>
  >((groups, entry) => {
    const date = new Date(entry.item.endedAt);
    const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    const dayLabel = date.toLocaleDateString([], {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
    const existing = groups.find((group) => group.dayKey === dayKey);
    if (existing) {
      existing.entries.push(entry);
      return groups;
    }

    return [...groups, { dayKey, dayLabel, entries: [entry] }];
  }, []);

  const saveInvoiceEdit = () => {
    if (!editingState) {
      return;
    }

    const original = checkoutHistory[editingState.index];
    if (!original) {
      setEditingState(null);
      return;
    }

    const parsedEndedAt = Date.parse(editingState.endedAt);
    const nextInvoice: CheckoutSummary = {
      ...original,
      endedAt: Number.isFinite(parsedEndedAt) ? parsedEndedAt : original.endedAt,
      elapsedSeconds: Math.max(0, Math.floor(editingState.elapsedSeconds)),
      gamingCostSyp: Math.max(0, Math.floor(editingState.gamingCostSyp)),
      consumablesCostSyp: Math.max(0, Math.floor(editingState.consumablesCostSyp)),
      totalSyp:
        Math.max(0, Math.floor(editingState.gamingCostSyp)) +
        Math.max(0, Math.floor(editingState.consumablesCostSyp)),
    };

    onEditInvoice(editingState.index, nextInvoice);
    setEditingState(null);
  };

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/80 p-4">
      <h2 className="text-xl font-semibold text-slate-100">Daily Ledger</h2>
      <p className="mt-1 text-sm text-slate-400">Invoices are grouped by day, each invoice shows its date/time.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <article className="rounded-lg bg-slate-800 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">Gaming</p>
          <p className="mt-2 text-2xl font-bold text-violet-300">{formatSyp(gamingRevenue)}</p>
        </article>
        <article className="rounded-lg bg-slate-800 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">Snacks</p>
          <p className="mt-2 text-2xl font-bold text-lime-300">{formatSyp(snacksRevenue)}</p>
        </article>
        <article className="rounded-lg bg-slate-800 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">Final Total</p>
          <p className="mt-2 text-2xl font-bold text-emerald-300">{formatSyp(totalRevenue)}</p>
        </article>
      </div>

      <p className="mt-4 text-sm text-slate-400">Total invoices: {allRecords.length}</p>

      <div className="mt-4 space-y-3">
        {allRecords.length === 0 ? (
          <p className="rounded-lg bg-slate-800 p-4 text-sm text-slate-300">
            No invoices yet.
          </p>
        ) : (
          groupedByDay.map((group) => {
            const dayTotal = group.entries.reduce((sum, entry) => sum + entry.item.totalSyp, 0);
            return (
              <div key={group.dayKey} className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-700 pb-2">
                  <h3 className="text-sm font-semibold text-cyan-300">{group.dayLabel}</h3>
                  <span className="text-xs text-slate-400">
                    {group.entries.length} invoices | {formatSyp(dayTotal)}
                  </span>
                </div>

                <div className="space-y-3">
                  {group.entries.map(({ item, index }, invoiceOrder) => {
                    const checkoutDateTime = new Date(item.endedAt).toLocaleString([], {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                    const modeLabel = item.mode === "standard" ? "Standard" : "4-Player";
                    return (
                      <article
                        key={`${item.consoleId}-${item.endedAt}-${invoiceOrder}`}
                        className="rounded-lg border border-slate-700 bg-slate-800/80 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h4 className="text-base font-semibold text-violet-300">Invoice</h4>
                            <p className="text-xs text-slate-400">
                              {item.deviceName || `Console ${item.consoleId}`} | {modeLabel} | {checkoutDateTime}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteInvoice(index)}
                            className="rounded-md border border-rose-500/50 px-3 py-1 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingState({
                                index,
                                endedAt: toDateTimeLocal(item.endedAt),
                                elapsedSeconds: item.elapsedSeconds,
                                gamingCostSyp: item.gamingCostSyp,
                                consumablesCostSyp: item.consumablesCostSyp,
                              })
                            }
                            className="rounded-md border border-cyan-500/50 px-3 py-1 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
                          >
                            Edit
                          </button>
                        </div>
                        <div className="mt-3 grid gap-2 text-sm text-slate-200 sm:grid-cols-3">
                          <p className="flex items-center justify-between rounded-md bg-slate-900/70 px-3 py-2">
                            <span>Gaming</span>
                            <span>{formatSyp(item.gamingCostSyp)}</span>
                          </p>
                          <p className="flex items-center justify-between rounded-md bg-slate-900/70 px-3 py-2">
                            <span>Snacks</span>
                            <span>{formatSyp(item.consumablesCostSyp)}</span>
                          </p>
                          <p className="flex items-center justify-between rounded-md bg-slate-900/70 px-3 py-2 font-semibold text-emerald-300">
                            <span>Total</span>
                            <span>{formatSyp(item.totalSyp)}</span>
                          </p>
                        </div>
                        {item.snacks.length > 0 && (
                          <div className="mt-2 rounded-md border border-slate-700 bg-slate-900/60 p-2">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                              Snack Items
                            </p>
                            <div className="space-y-1 text-xs text-slate-300">
                              {item.snacks.map((snack, snackIndex) => (
                                <p key={`${snack.name}-${snackIndex}`} className="flex justify-between">
                                  <span>
                                    {snack.name} x{snack.quantity}
                                  </span>
                                  <span>{formatSyp(snack.totalSyp)}</span>
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                        <p className="mt-2 text-xs text-slate-400">Duration: {formatDuration(item.elapsedSeconds)}</p>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {editingState && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5">
            <h3 className="text-lg font-semibold text-slate-100">Edit Invoice</h3>
            <div className="mt-4 space-y-3">
              <label className="block text-sm text-slate-300">
                Date & Time
                <input
                  type="datetime-local"
                  value={editingState.endedAt}
                  onChange={(event) =>
                    setEditingState((prev) => (prev ? { ...prev, endedAt: event.target.value } : prev))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Duration (seconds)
                <input
                  type="number"
                  min={0}
                  value={editingState.elapsedSeconds}
                  onChange={(event) =>
                    setEditingState((prev) =>
                      prev ? { ...prev, elapsedSeconds: Number(event.target.value) } : prev,
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Gaming Cost
                <input
                  type="number"
                  min={0}
                  value={editingState.gamingCostSyp}
                  onChange={(event) =>
                    setEditingState((prev) =>
                      prev ? { ...prev, gamingCostSyp: Number(event.target.value) } : prev,
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Snacks Cost
                <input
                  type="number"
                  min={0}
                  value={editingState.consumablesCostSyp}
                  onChange={(event) =>
                    setEditingState((prev) =>
                      prev ? { ...prev, consumablesCostSyp: Number(event.target.value) } : prev,
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
                />
              </label>
              <p className="text-sm text-emerald-300">
                Updated Total: {formatSyp(Math.max(0, editingState.gamingCostSyp) + Math.max(0, editingState.consumablesCostSyp))}
              </p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingState(null)}
                className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveInvoiceEdit}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-black"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
