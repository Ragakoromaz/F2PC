import type { CheckoutSummary } from "../../types/console";
import { formatSyp } from "../../utils/currency";
import { isSameDay } from "../../utils/time";

interface DailyLedgerProps {
  checkoutHistory: CheckoutSummary[];
}

export const DailyLedger = ({ checkoutHistory }: DailyLedgerProps) => {
  const todayRecords = checkoutHistory.filter((item) => isSameDay(item.endedAt));

  const gamingRevenue = todayRecords.reduce((sum, item) => sum + item.gamingCostSyp, 0);
  const snacksRevenue = todayRecords.reduce((sum, item) => sum + item.consumablesCostSyp, 0);
  const totalRevenue = gamingRevenue + snacksRevenue;

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/80 p-4">
      <h2 className="text-xl font-semibold text-slate-100">Daily Ledger</h2>
      <p className="mt-1 text-sm text-slate-400">Today only: gaming vs consumables totals.</p>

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

      <p className="mt-4 text-sm text-slate-400">Sessions checked out today: {todayRecords.length}</p>
    </section>
  );
};
