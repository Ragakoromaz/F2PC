import { useEffect, useMemo, useState } from "react";
import { LayoutDashboard, ReceiptText } from "lucide-react";
import { CheckoutModal } from "../checkout/CheckoutModal";
import { DailyLedger } from "../ledger/DailyLedger";
import { SnackModal } from "../snacks/SnackModal";
import { useTimer } from "../../hooks/useTimer";
import type { CheckoutSummary, ConsoleSession, PlayMode, SnackItem } from "../../types/console";
import { calculateGamingCostSyp, calculateSnackTotalSyp, formatSyp, getRatePerMinuteSyp } from "../../utils/currency";
import { loadState, saveState } from "../../utils/storage";
import { getElapsedSeconds } from "../../utils/time";
import { ConsoleCard } from "./ConsoleCard";

const buildInitialConsoles = (): ConsoleSession[] =>
  Array.from({ length: 10 }, (_, index) => ({
    id: index + 1,
    name: `Console ${index + 1}`,
    status: "available",
    mode: "standard",
    sessionStartAt: null,
    snacks: [],
    lastCheckout: null,
  }));

const buildCheckoutSummary = (
  consoleSession: ConsoleSession,
  nowMs: number,
  fallbackMode: PlayMode = consoleSession.mode,
): CheckoutSummary => {
  const elapsedSeconds = getElapsedSeconds(consoleSession.sessionStartAt, nowMs);
  const gamingCostSyp = calculateGamingCostSyp(fallbackMode, elapsedSeconds);
  const consumablesCostSyp = calculateSnackTotalSyp(consoleSession.snacks);
  return {
    consoleId: consoleSession.id,
    mode: fallbackMode,
    endedAt: nowMs,
    elapsedSeconds,
    gamingCostSyp,
    consumablesCostSyp,
    totalSyp: gamingCostSyp + consumablesCostSyp,
  };
};

export const Dashboard = () => {
  const persisted = useMemo(() => loadState(), []);
  const [consoles, setConsoles] = useState<ConsoleSession[]>(
    persisted?.consoles ?? buildInitialConsoles(),
  );
  const [checkoutHistory, setCheckoutHistory] = useState<CheckoutSummary[]>(
    persisted?.checkoutHistory ?? [],
  );
  const [activeTab, setActiveTab] = useState<"dashboard" | "ledger">("dashboard");
  const [snackConsoleId, setSnackConsoleId] = useState<number | null>(null);
  const [checkoutConsoleId, setCheckoutConsoleId] = useState<number | null>(null);

  const hasActiveSessions = consoles.some((item) => item.status === "occupied");
  const nowMs = useTimer(hasActiveSessions);

  useEffect(() => {
    saveState({ consoles, checkoutHistory });
  }, [checkoutHistory, consoles]);

  const computedConsoles = useMemo(
    () =>
      consoles.map((consoleSession) => {
        const elapsedSeconds = getElapsedSeconds(consoleSession.sessionStartAt, nowMs);
        const gamingCostSyp = calculateGamingCostSyp(consoleSession.mode, elapsedSeconds);
        const snackCostSyp = calculateSnackTotalSyp(consoleSession.snacks);
        return {
          ...consoleSession,
          elapsedSeconds,
          gamingCostSyp,
          snackCostSyp,
          totalSyp: gamingCostSyp + snackCostSyp,
        };
      }),
    [consoles, nowMs],
  );

  const selectedSnackConsole = snackConsoleId
    ? consoles.find((consoleSession) => consoleSession.id === snackConsoleId) ?? null
    : null;

  const checkoutPreview = checkoutConsoleId
    ? (() => {
        const consoleSession = consoles.find((item) => item.id === checkoutConsoleId);
        return consoleSession ? buildCheckoutSummary(consoleSession, nowMs) : null;
      })()
    : null;

  const startSession = (id: number) => {
    setConsoles((prev) =>
      prev.map((consoleSession) =>
        consoleSession.id === id
          ? {
              ...consoleSession,
              status: "occupied",
              sessionStartAt: Date.now(),
              snacks: [],
            }
          : consoleSession,
      ),
    );
  };

  const switchMode = (id: number) => {
    setConsoles((prev) =>
      prev.map((consoleSession) =>
        consoleSession.id === id
          ? {
              ...consoleSession,
              mode: consoleSession.mode === "standard" ? "fourPlayer" : "standard",
            }
          : consoleSession,
      ),
    );
  };

  const addSnack = (id: number, snack: SnackItem) => {
    setConsoles((prev) =>
      prev.map((consoleSession) =>
        consoleSession.id === id
          ? { ...consoleSession, snacks: [...consoleSession.snacks, snack] }
          : consoleSession,
      ),
    );
    setSnackConsoleId(null);
  };

  const confirmCheckout = () => {
    if (!checkoutPreview) {
      return;
    }

    setCheckoutHistory((prev) => [...prev, checkoutPreview]);
    setConsoles((prev) =>
      prev.map((consoleSession) =>
        consoleSession.id === checkoutPreview.consoleId
          ? {
              ...consoleSession,
              status: "available",
              sessionStartAt: null,
              snacks: [],
              lastCheckout: checkoutPreview,
            }
          : consoleSession,
      ),
    );
    setCheckoutConsoleId(null);
  };

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-slate-100 md:p-6">
      <header className="mb-4 rounded-xl border border-slate-700 bg-slate-900/80 p-4">
        <h1 className="text-2xl font-bold text-violet-300 md:text-3xl">Gaming Lounge Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Standard: {formatSyp(getRatePerMinuteSyp("standard"))}/min | 4-Player:{" "}
          {formatSyp(getRatePerMinuteSyp("fourPlayer"))}/min
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
              activeTab === "dashboard" ? "bg-violet-500 text-black" : "bg-slate-800 text-slate-200"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ledger")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
              activeTab === "ledger" ? "bg-violet-500 text-black" : "bg-slate-800 text-slate-200"
            }`}
          >
            <ReceiptText className="h-4 w-4" />
            Daily Ledger
          </button>
        </div>
      </header>

      {activeTab === "dashboard" ? (
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {computedConsoles.map((consoleSession) => (
            <ConsoleCard
              key={consoleSession.id}
              name={consoleSession.name}
              status={consoleSession.status}
              mode={consoleSession.mode}
              elapsedSeconds={consoleSession.elapsedSeconds}
              totalSyp={consoleSession.totalSyp}
              onStart={() => startSession(consoleSession.id)}
              onStop={() => setCheckoutConsoleId(consoleSession.id)}
              onSwitchMode={() => switchMode(consoleSession.id)}
              onAddSnack={() => setSnackConsoleId(consoleSession.id)}
            />
          ))}
        </section>
      ) : (
        <DailyLedger checkoutHistory={checkoutHistory} />
      )}

      {selectedSnackConsole && (
        <SnackModal
          consoleName={selectedSnackConsole.name}
          onClose={() => setSnackConsoleId(null)}
          onSubmit={(snack) => addSnack(selectedSnackConsole.id, snack)}
        />
      )}

      {checkoutPreview && (
        <CheckoutModal
          summary={checkoutPreview}
          onClose={() => setCheckoutConsoleId(null)}
          onConfirm={confirmCheckout}
        />
      )}
    </main>
  );
};
