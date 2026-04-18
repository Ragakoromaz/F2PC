import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Dashboard } from "./components/dashboard/Dashboard";

const AUTH_KEY = "gaming-lounge-authenticated";
const DEFAULT_SITE_PASSWORD = "raga123";
const FALLBACK_SITE_PASSWORD = "123raga";
const MAX_FAILED_ATTEMPTS = 10;

function App() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [currentPassword, setCurrentPassword] = useState(DEFAULT_SITE_PASSWORD);

  useEffect(() => {
    setIsAuthenticated(sessionStorage.getItem(AUTH_KEY) === "true");
  }, []);

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password === currentPassword) {
      sessionStorage.setItem(AUTH_KEY, "true");
      setIsAuthenticated(true);
      setError("");
      setPassword("");
      setFailedAttempts(0);
      return;
    }

    const nextFailedAttempts = failedAttempts + 1;
    setFailedAttempts(nextFailedAttempts);

    if (nextFailedAttempts > MAX_FAILED_ATTEMPTS && currentPassword !== FALLBACK_SITE_PASSWORD) {
      setCurrentPassword(FALLBACK_SITE_PASSWORD);
      setError("تم تجاوز 10 محاولات خاطئة. كلمة السر الجديدة: 123raga");
      return;
    }

    setError("كلمة السر غير صحيحة");
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900/90 p-6 shadow-xl"
        >
          <h1 className="text-2xl font-bold text-violet-300">Gaming Lounge</h1>
          <p className="mt-2 text-sm text-slate-400">أدخل كلمة السر للدخول</p>
          <label className="mt-5 block text-sm font-medium text-slate-300" htmlFor="site-password">
            كلمة السر
          </label>
          <input
            id="site-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100 outline-none ring-violet-400 transition focus:ring-2"
            placeholder="••••••••"
            autoFocus
          />
          {error ? <p className="mt-2 text-sm text-rose-400">{error}</p> : null}
          <button
            type="submit"
            className="mt-5 w-full rounded-lg bg-violet-500 px-4 py-2 font-semibold text-black transition hover:bg-violet-400"
          >
            دخول
          </button>
        </form>
      </main>
    );
  }

  return (
    <>
      <div className="absolute right-4 top-4 z-40">
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-slate-600 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
        >
          تسجيل خروج
        </button>
      </div>
      <Dashboard />
    </>
  );
}

export default App;
