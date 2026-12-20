import type { GameId } from '../types/game';
import type { TelemetryGame } from './telemetry';

type TelemetryModule = typeof import('./telemetry');

let modPromise: Promise<TelemetryModule> | null = null;
let loadedMod: TelemetryModule | null = null;
let pendingGame: TelemetryGame | null = null;
const pendingGameOpens: GameId[] = [];
let pendingInstall = false;
let cleanupFn: (() => void) | null = null;
let disposed = false;

function loadTelemetry(): Promise<TelemetryModule> {
  if (loadedMod) return Promise.resolve(loadedMod);
  if (!modPromise) {
    modPromise = import('./telemetry').then((mod) => {
      loadedMod = mod;
      if (!disposed) {
        cleanupFn = mod.initTelemetry();
        if (pendingGame) {
          mod.setPresenceGame(pendingGame);
          pendingGame = null;
        }
        while (pendingGameOpens.length > 0) {
          const gid = pendingGameOpens.shift();
          if (gid) mod.recordGameOpen(gid);
        }
        if (pendingInstall) {
          pendingInstall = false;
          mod.recordAppInstall();
        }
      }
      return mod;
    });
  }
  return modPromise;
}

/**
 * Defers downloading the large Firebase SDK chunk until after initial paint
 * so players get instant offline startup without waiting on analytics.
 */
export function initTelemetryLazy(): () => void {
  disposed = false;
  let timerId: number | null = null;
  let idleId: number | null = null;

  const scheduleLoad = () => {
    if (disposed) return;
    void loadTelemetry().catch(() => {
      // Never affect gameplay if analytics fail to load (e.g. offline first open)
    });
  };

  if (typeof window !== 'undefined') {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(scheduleLoad, { timeout: 2500 });
    } else {
      timerId = window.setTimeout(scheduleLoad, 1800);
    }

    return () => {
      disposed = true;
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      if (cleanupFn) {
        cleanupFn();
        cleanupFn = null;
      }
    };
  }

  return () => {
    disposed = true;
  };
}

export function setPresenceGameLazy(game: TelemetryGame): void {
  if (loadedMod) {
    loadedMod.setPresenceGame(game);
  } else {
    pendingGame = game;
  }
}

export function recordGameOpenLazy(id: GameId): void {
  if (loadedMod) {
    loadedMod.recordGameOpen(id);
  } else if (!pendingGameOpens.includes(id)) {
    pendingGameOpens.push(id);
  }
}

export function recordAppInstallLazy(): void {
  if (loadedMod) {
    loadedMod.recordAppInstall();
  } else {
    pendingInstall = true;
  }
}
