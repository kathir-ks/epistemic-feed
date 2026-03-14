import type { RateLimitStatus } from "./types";

interface ModelLimits {
  rpm: number;
  rpd: number;
}

// Gemini free tier limits
const GEMINI_LIMITS: Record<string, ModelLimits> = {
  "gemini-2.5-pro": { rpm: 5, rpd: 100 },
  "gemini-2.5-flash": { rpm: 10, rpd: 250 },
  "gemini-2.0-flash": { rpm: 10, rpd: 250 },
  "gemini-2.0-flash-lite": { rpm: 15, rpd: 1000 },
  "gemini-1.5-pro": { rpm: 5, rpd: 100 },
  "gemini-1.5-flash": { rpm: 10, rpd: 250 },
  // Gemma 3 models (served via Gemini API)
  "gemma-3-27b-it": { rpm: 30, rpd: 14400 },
  "gemma-3-12b-it": { rpm: 30, rpd: 14400 },
  "gemma-3-4b-it": { rpm: 30, rpd: 14400 },
  "gemma-3-1b-it": { rpm: 30, rpd: 14400 },
};

const DEFAULT_LIMITS: ModelLimits = { rpm: 5, rpd: 100 };

interface RequestLog {
  timestamps: number[]; // minute-level request timestamps
  dailyCount: number;
  dailyResetDate: string; // YYYY-MM-DD in Pacific time
}

const requestLogs = new Map<string, RequestLog>();

function getPacificDate(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Los_Angeles",
  });
}

function getLog(model: string): RequestLog {
  const today = getPacificDate();
  let log = requestLogs.get(model);

  if (!log || log.dailyResetDate !== today) {
    log = { timestamps: [], dailyCount: 0, dailyResetDate: today };
    requestLogs.set(model, log);
  }

  return log;
}

function pruneMinuteWindow(log: RequestLog): void {
  const oneMinuteAgo = Date.now() - 60_000;
  log.timestamps = log.timestamps.filter((t) => t > oneMinuteAgo);
}

export function canMakeRequest(model: string): boolean {
  const limits = GEMINI_LIMITS[model] ?? DEFAULT_LIMITS;
  const log = getLog(model);
  pruneMinuteWindow(log);

  return log.timestamps.length < limits.rpm && log.dailyCount < limits.rpd;
}

export function recordRequest(model: string): void {
  const log = getLog(model);
  log.timestamps.push(Date.now());
  log.dailyCount++;
}

export function getRateLimitStatus(model: string): RateLimitStatus {
  const limits = GEMINI_LIMITS[model] ?? DEFAULT_LIMITS;
  const log = getLog(model);
  pruneMinuteWindow(log);

  const rpmUsed = log.timestamps.length;
  const rpdUsed = log.dailyCount;
  const available = rpmUsed < limits.rpm && rpdUsed < limits.rpd;

  let nextAvailableIn: number | undefined;
  if (rpmUsed >= limits.rpm && log.timestamps.length > 0) {
    // Time until the oldest request in the window expires
    nextAvailableIn = log.timestamps[0] + 60_000 - Date.now();
  }

  return {
    model,
    rpm: { used: rpmUsed, limit: limits.rpm },
    rpd: { used: rpdUsed, limit: limits.rpd },
    available,
    nextAvailableIn,
  };
}

export async function waitForAvailability(
  model: string,
  timeoutMs: number = 65_000
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (canMakeRequest(model)) return true;

    const status = getRateLimitStatus(model);
    const waitTime = Math.min(
      status.nextAvailableIn ?? 5000,
      deadline - Date.now()
    );

    if (waitTime <= 0) break;
    await new Promise((resolve) => setTimeout(resolve, waitTime + 100));
  }

  return canMakeRequest(model);
}
