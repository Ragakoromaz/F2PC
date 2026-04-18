import { useEffect, useMemo, useState } from "react";
import { LayoutDashboard, ReceiptText } from "lucide-react";
import { CheckoutModal } from "../checkout/CheckoutModal";
import { DailyLedger } from "../ledger/DailyLedger";
import { SnackModal } from "../snacks/SnackModal";
import { useTimer } from "../../hooks/useTimer";
import type { CheckoutSummary, ConsoleSession, PcSession, PlayMode, SnackItem } from "../../types/console";
import { calculateGamingCostSyp, calculateSnackTotalSyp, formatSyp, getRatePerMinuteSyp } from "../../utils/currency";
import { loadState, saveState } from "../../utils/storage";
import { formatDuration, getElapsedSeconds } from "../../utils/time";
import { ConsoleCard } from "./ConsoleCard";

const PLAYSTATION_COUNT = 3;
const PC_COUNT = 6;
const PC_SESSION_SECONDS = 45 * 60;
const PC_SESSION_PRICE_SYP = 10_000;

const buildInitialConsoles = (): ConsoleSession[] =>
  Array.from({ length: PLAYSTATION_COUNT }, (_, index) => ({
    id: index + 1,
    name: `PlayStation ${index + 1}`,
    status: "available",
    mode: "standard",
    sessionStartAt: null,
    snacks: [],
    lastCheckout: null,
  }));

const normalizeConsoles = (persistedConsoles: ConsoleSession[] | undefined): ConsoleSession[] => {
  const fallback = buildInitialConsoles();
  if (!persistedConsoles?.length) {
    return fallback;
  }

  return fallback.map((defaultConsole, index) => {
    const saved = persistedConsoles[index];
    if (!saved) {
      return defaultConsole;
    }

    return {
      ...saved,
      id: index + 1,
      name: `PlayStation ${index + 1}`,
    };
  });
};

const buildInitialPcs = (): PcSession[] =>
  Array.from({ length: PC_COUNT }, (_, index) => ({
    id: index + 1,
    name: `PC ${index + 1}`,
    status: "available",
    sessionStartAt: null,
    snacks: [],
    lastCheckout: null,
  }));

const normalizePcs = (persistedPcs: PcSession[] | undefined): PcSession[] => {
  const fallback = buildInitialPcs();
  if (!persistedPcs?.length) {
    return fallback;
  }

  return fallback.map((defaultPc, index) => {
    const saved = persistedPcs[index];
    if (!saved) {
      return defaultPc;
    }

    return {
      ...saved,
      id: index + 1,
      name: `PC ${index + 1}`,
    };
  });
};

interface ActivePcSession {
  sessionStartAt: number;
  deviceCount: number;
  snacks: SnackItem[];
}

const buildCheckoutSummary = (
  consoleSession: ConsoleSession,
  nowMs: number,
  fallbackMode: PlayMode = consoleSession.mode,
): CheckoutSummary => {
  const elapsedSeconds = getElapsedSeconds(consoleSession.sessionStartAt, nowMs);
  const gamingCostSyp = calculateGamingCostSyp(fallbackMode, elapsedSeconds);
  const consumablesCostSyp = calculateSnackTotalSyp(consoleSession.snacks);
  const snacks = consoleSession.snacks.map((snack) => ({
    name: snack.name,
    quantity: snack.quantity,
    unitPriceSyp: snack.unitPriceSyp,
    totalSyp: snack.quantity * snack.unitPriceSyp,
  }));
  return {
    deviceType: "playstation",
    deviceName: consoleSession.name,
    consoleId: consoleSession.id,
    mode: fallbackMode,
    endedAt: nowMs,
    elapsedSeconds,
    gamingCostSyp,
    consumablesCostSyp,
    totalSyp: gamingCostSyp + consumablesCostSyp,
    snacks,
  };
};

export const Dashboard = () => {
  const persisted = useMemo(() => loadState(), []);
  const [consoles, setConsoles] = useState<ConsoleSession[]>(normalizeConsoles(persisted?.consoles));
  const [pcs, setPcs] = useState<PcSession[]>(normalizePcs(persisted?.pcs));
  const [checkoutHistory, setCheckoutHistory] = useState<CheckoutSummary[]>(
    persisted?.checkoutHistory ?? [],
  );
  const [activeTab, setActiveTab] = useState<"dashboard" | "ledger">("dashboard");
  const [snackTarget, setSnackTarget] = useState<{ type: "playstation" | "pc"; id: number } | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<{ type: "playstation" | "pc"; id: number } | null>(null);
  const [activePcSession, setActivePcSession] = useState<ActivePcSession | null>(null);
  const [pausedCheckout, setPausedCheckout] = useState<{
    type: "playstation" | "pc";
    id: number;
    pausedAt: number;
  } | null>(null);

  const hasActiveSessions = consoles.some((item) => item.status === "occupied") || Boolean(activePcSession);
  const nowMs = useTimer(hasActiveSessions);

  useEffect(() => {
    saveState({ consoles, pcs, checkoutHistory });
  }, [checkoutHistory, consoles, pcs]);

  const computedConsoles = useMemo(
    () =>
      consoles.map((consoleSession) => {
        const referenceMs =
          pausedCheckout?.type === "playstation" && pausedCheckout.id === consoleSession.id
            ? pausedCheckout.pausedAt
            : nowMs;
        const elapsedSeconds = getElapsedSeconds(consoleSession.sessionStartAt, referenceMs);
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
    [consoles, nowMs, pausedCheckout],
  );

  const computedPcs = useMemo(
    () => pcs.map((pc) => ({ ...pc, enabled: pc.status === "occupied" })),
    [pcs],
  );

  const pcElapsedSeconds = activePcSession
    ? getElapsedSeconds(
        activePcSession.sessionStartAt,
        pausedCheckout?.type === "pc" ? pausedCheckout.pausedAt : nowMs,
      )
    : 0;
  const pcSnackTotalSyp = activePcSession ? calculateSnackTotalSyp(activePcSession.snacks) : 0;
  const pcGamingCostSyp = activePcSession ? activePcSession.deviceCount * PC_SESSION_PRICE_SYP : 0;
  const pcTotalSyp = pcGamingCostSyp + pcSnackTotalSyp;

  const selectedSnackSession = snackTarget
    ? (() => {
        if (snackTarget.type === "playstation") {
          const consoleSession = consoles.find((consoleItem) => consoleItem.id === snackTarget.id);
          return consoleSession ? { ...consoleSession, type: "playstation" as const } : null;
        }

        if (!activePcSession) {
          return null;
        }

        return { id: 1, name: "PC Session", type: "pc" as const };
      })()
    : null;

  const checkoutPreview = checkoutTarget
    ? (() => {
        if (checkoutTarget.type === "playstation") {
          const consoleSession = consoles.find((item) => item.id === checkoutTarget.id);
          if (!consoleSession) {
            return null;
          }

          const checkoutTime =
            pausedCheckout?.type === "playstation" && pausedCheckout.id === checkoutTarget.id
              ? pausedCheckout.pausedAt
              : nowMs;
          return buildCheckoutSummary(consoleSession, checkoutTime);
        }

        if (!activePcSession) {
          return null;
        }

        const checkoutTime =
          pausedCheckout?.type === "pc"
            ? pausedCheckout.pausedAt
            : nowMs;
        const elapsedSeconds = getElapsedSeconds(activePcSession.sessionStartAt, checkoutTime);
        const consumablesCostSyp = calculateSnackTotalSyp(activePcSession.snacks);
        const gamingCostSyp = activePcSession.deviceCount * PC_SESSION_PRICE_SYP;
        const snacks = activePcSession.snacks.map((snack) => ({
          name: snack.name,
          quantity: snack.quantity,
          unitPriceSyp: snack.unitPriceSyp,
          totalSyp: snack.quantity * snack.unitPriceSyp,
        }));

        return {
          deviceType: "pc" as const,
          deviceName: "PC Session",
          consoleId: 1,
          mode: "standard" as const,
          endedAt: checkoutTime,
          elapsedSeconds,
          gamingCostSyp,
          consumablesCostSyp,
          totalSyp: gamingCostSyp + consumablesCostSyp,
          snacks,
          deviceCount: activePcSession.deviceCount,
        };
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
    setSnackTarget(null);
  };

  const addPcSnack = (id: number, snack: SnackItem) => {
    if (id !== 1) {
      return;
    }
    setActivePcSession((prev) => (prev ? { ...prev, snacks: [...prev.snacks, snack] } : prev));
    setSnackTarget(null);
  };

  const togglePcDevice = (id: number) => {
    if (activePcSession) {
      return;
    }
    setPcs((prev) =>
      prev.map((pc) =>
        pc.id === id
          ? { ...pc, status: pc.status === "occupied" ? "available" : "occupied" }
          : pc,
      ),
    );
  };

  const startPcSession = () => {
    if (activePcSession) {
      return;
    }

    const activeDevices = pcs.filter((pc) => pc.status === "occupied");
    if (activeDevices.length === 0) {
      return;
    }

    setActivePcSession({
      sessionStartAt: Date.now(),
      deviceCount: activeDevices.length,
      snacks: [],
    });
  };

  const confirmCheckout = () => {
    if (!checkoutPreview) {
      return;
    }

    setCheckoutHistory((prev) => [...prev, checkoutPreview]);
    if (checkoutTarget?.type === "pc") {
      setActivePcSession(null);
      setPcs((prev) =>
        prev.map((pc) => ({
          ...pc,
          status: "available",
          sessionStartAt: null,
          snacks: [],
          lastCheckout: checkoutPreview,
        })),
      );
    } else {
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
    }
    setPausedCheckout(null);
    setCheckoutTarget(null);
  };

  const openCheckout = (type: "playstation" | "pc", id: number) => {
    setPausedCheckout({ type, id, pausedAt: Date.now() });
    setCheckoutTarget({ type, id });
  };

  const cancelCheckout = () => {
    if (!checkoutTarget || !pausedCheckout || pausedCheckout.type !== checkoutTarget.type || pausedCheckout.id !== checkoutTarget.id) {
      setPausedCheckout(null);
      setCheckoutTarget(null);
      return;
    }

    const pausedDurationMs = Math.max(0, Date.now() - pausedCheckout.pausedAt);
    if (checkoutTarget.type === "pc") {
      setActivePcSession((prev) =>
        prev ? { ...prev, sessionStartAt: prev.sessionStartAt + pausedDurationMs } : prev,
      );
    } else {
      setConsoles((prev) =>
        prev.map((consoleSession) =>
          consoleSession.id === checkoutTarget.id && consoleSession.sessionStartAt
            ? {
                ...consoleSession,
                // Shift start time forward so paused time is not billed.
                sessionStartAt: consoleSession.sessionStartAt + pausedDurationMs,
              }
            : consoleSession,
        ),
      );
    }
    setPausedCheckout(null);
    setCheckoutTarget(null);
  };

  const deleteInvoice = (historyIndex: number) => {
    setCheckoutHistory((prev) => prev.filter((_, index) => index !== historyIndex));
  };

  const editInvoice = (historyIndex: number, invoice: CheckoutSummary) => {
    setCheckoutHistory((prev) => prev.map((item, index) => (index === historyIndex ? invoice : item)));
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
        <section className="space-y-6">
          <div>
            <h2 className="mb-3 text-lg font-semibold text-violet-300">PlayStation</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {computedConsoles.map((consoleSession) => (
                <ConsoleCard
                  key={consoleSession.id}
                  name={consoleSession.name}
                  status={consoleSession.status}
                  mode={consoleSession.mode}
                  elapsedSeconds={consoleSession.elapsedSeconds}
                  totalSyp={consoleSession.totalSyp}
                  onStart={() => startSession(consoleSession.id)}
                  onStop={() => openCheckout("playstation", consoleSession.id)}
                  onSwitchMode={() => switchMode(consoleSession.id)}
                  onAddSnack={() => setSnackTarget({ type: "playstation", id: consoleSession.id })}
                />
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-lg font-semibold text-cyan-300">PC Sessions (45 min)</h2>
            <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 shadow-lg">
              <p className="text-sm text-slate-300">فعّل الأجهزة قبل بدء الجلسة. السعر يحسب مرة واحدة حسب العدد المفعّل.</p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {computedPcs.map((pc) => (
                  <button
                    key={pc.id}
                    type="button"
                    onClick={() => togglePcDevice(pc.id)}
                    disabled={Boolean(activePcSession)}
                    className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                      pc.enabled
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-600 bg-slate-800 text-slate-200"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {pc.name} {pc.enabled ? "ON" : "OFF"}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-2 text-sm text-slate-200 sm:grid-cols-3">
                <p className="rounded-md bg-slate-800 px-3 py-2">
                  Active Devices: <span className="font-semibold">{activePcSession?.deviceCount ?? pcs.filter((pc) => pc.status === "occupied").length}</span>
                </p>
                <p className="rounded-md bg-slate-800 px-3 py-2">
                  Duration: <span className="font-semibold">{formatDuration(pcElapsedSeconds)}</span>
                </p>
                <p className="rounded-md bg-slate-800 px-3 py-2">
                  Remaining: <span className="font-semibold">{formatDuration(Math.max(0, PC_SESSION_SECONDS - pcElapsedSeconds))}</span>
                </p>
              </div>

              <p className="mt-3 text-lg font-semibold text-violet-300">{formatSyp(pcTotalSyp)}</p>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={startPcSession}
                  disabled={Boolean(activePcSession) || pcs.every((pc) => pc.status === "available")}
                  className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Start PC Session
                </button>
                <button
                  type="button"
                  onClick={() => openCheckout("pc", 1)}
                  disabled={!activePcSession}
                  className="rounded-lg bg-rose-500 px-3 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Stop / Checkout
                </button>
                <button
                  type="button"
                  onClick={() => setSnackTarget({ type: "pc", id: 1 })}
                  disabled={!activePcSession}
                  className="rounded-lg bg-lime-400 px-3 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Add Snack
                </button>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-400">
              PC section is separate: الفاتورة = (عدد الأجهزة المفعّلة × {formatSyp(PC_SESSION_PRICE_SYP)}) + الطلبات
            </p>
          </div>
        </section>
      ) : (
        <DailyLedger
          checkoutHistory={checkoutHistory}
          onDeleteInvoice={deleteInvoice}
          onEditInvoice={editInvoice}
        />
      )}

      {selectedSnackSession && (
        <SnackModal
          consoleName={selectedSnackSession.name}
          onClose={() => setSnackTarget(null)}
          onSubmit={(snack) =>
            selectedSnackSession.type === "pc"
              ? addPcSnack(selectedSnackSession.id, snack)
              : addSnack(selectedSnackSession.id, snack)
          }
        />
      )}

      {checkoutPreview && (
        <CheckoutModal
          summary={checkoutPreview}
          onClose={cancelCheckout}
          onConfirm={confirmCheckout}
        />
      )}
    </main>
  );
};
