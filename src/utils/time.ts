const pad = (value: number) => String(value).padStart(2, "0");

export const formatDuration = (seconds: number) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
};

export const getElapsedSeconds = (sessionStartAt: number | null, nowMs: number) => {
  if (!sessionStartAt) {
    return 0;
  }

  return Math.max(0, Math.floor((nowMs - sessionStartAt) / 1_000));
};

export const isSameDay = (timestamp: number, today = new Date()) => {
  const target = new Date(timestamp);
  return (
    target.getFullYear() === today.getFullYear() &&
    target.getMonth() === today.getMonth() &&
    target.getDate() === today.getDate()
  );
};
