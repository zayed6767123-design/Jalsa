import { FirebaseError } from 'firebase/app';
import { doc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { detectIOSDevice, detectStandaloneMode } from '../hooks/usePWAInstall';
import { OperationType, db, handleFirestoreError, testConnection } from '../lib/firebase';
import { GameId } from '../types/game';

export type TelemetryPlatform = 'android' | 'ios' | 'desktop';
export type TelemetryDisplayMode = 'browser' | 'standalone';
export type TelemetryGame = 'home' | GameId | 'left';

const STORAGE_KEYS = {
  deviceId: 'jalsa_anon_device_id_v1',
  uniqueCounted: 'jalsa_unique_counted_v1',
  installCounted: 'jalsa_install_counted_v1',
  offlineQueue: 'jalsa_telemetry_queue_v1',
  sessionId: 'jalsa_session_id_v1',
  sessionVisited: 'jalsa_session_visited_v1',
  sessionGames: 'jalsa_session_games_v1',
};

interface PendingCounterBatch {
  dateId: string;
  totalVisits: number;
  uniqueDevices: number;
  appInstalls: number;
  standaloneOpens: number;
  androidCount: number;
  iosCount: number;
  desktopCount: number;
  gameBaraAlsalfa: number;
  gameSecretWord: number;
  gameCharades: number;
  gameMafia: number;
}

const HEARTBEAT_MS = 25_000;

let initialized = false;
let currentGame: TelemetryGame = 'home';
let heartbeatTimer: number | null = null;
let flushing = false;
let flushAgainRequested = false;
let memorySessionId: string | null = null;
let lastPresenceState: 'active' | 'left' | null = null;

function generateRandomId(prefix: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
  const bytes = new Uint8Array(18);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = '';
  for (let i = 0; i < bytes.length; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `${prefix}${suffix}`;
}

export function getOrCreateSessionId(): string {
  if (memorySessionId) return memorySessionId;
  try {
    const existing = sessionStorage.getItem(STORAGE_KEYS.sessionId);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      memorySessionId = existing;
      return existing;
    }
    const created = generateRandomId('ses_');
    sessionStorage.setItem(STORAGE_KEYS.sessionId, created);
    memorySessionId = created;
    return created;
  } catch {
    memorySessionId = generateRandomId('ses_');
    return memorySessionId;
  }
}

function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.deviceId);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateRandomId('dev_');
    localStorage.setItem(STORAGE_KEYS.deviceId, created);
    return created;
  } catch {
    return generateRandomId('dev_');
  }
}

export function detectPlatform(): TelemetryPlatform {
  if (detectIOSDevice()) return 'ios';
  if (typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent)) {
    return 'android';
  }
  return 'desktop';
}

export function detectDisplayMode(): TelemetryDisplayMode {
  return detectStandaloneMode() ? 'standalone' : 'browser';
}

export function getAsciiDateId(date: Date = new Date()): string {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function readQueue(): PendingCounterBatch[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.offlineQueue);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingCounterBatch[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: PendingCounterBatch[]): void {
  try {
    if (queue.length === 0) {
      localStorage.removeItem(STORAGE_KEYS.offlineQueue);
    } else {
      localStorage.setItem(STORAGE_KEYS.offlineQueue, JSON.stringify(queue.slice(-25)));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function enqueueBatch(patch: Partial<PendingCounterBatch>): void {
  const dateId = patch.dateId || getAsciiDateId();
  const queue = readQueue();
  const existing = queue.find((item) => item.dateId === dateId);
  const next: PendingCounterBatch = existing || {
    dateId,
    totalVisits: 0,
    uniqueDevices: 0,
    appInstalls: 0,
    standaloneOpens: 0,
    androidCount: 0,
    iosCount: 0,
    desktopCount: 0,
    gameBaraAlsalfa: 0,
    gameSecretWord: 0,
    gameCharades: 0,
    gameMafia: 0,
  };

  next.totalVisits = Math.min(5, next.totalVisits + (patch.totalVisits || 0));
  next.uniqueDevices = Math.min(1, next.uniqueDevices + (patch.uniqueDevices || 0));
  next.appInstalls = Math.min(1, next.appInstalls + (patch.appInstalls || 0));
  next.standaloneOpens = Math.min(5, next.standaloneOpens + (patch.standaloneOpens || 0));
  next.androidCount = Math.min(5, next.androidCount + (patch.androidCount || 0));
  next.iosCount = Math.min(5, next.iosCount + (patch.iosCount || 0));
  next.desktopCount = Math.min(5, next.desktopCount + (patch.desktopCount || 0));
  next.gameBaraAlsalfa = Math.min(5, next.gameBaraAlsalfa + (patch.gameBaraAlsalfa || 0));
  next.gameSecretWord = Math.min(5, next.gameSecretWord + (patch.gameSecretWord || 0));
  next.gameCharades = Math.min(5, next.gameCharades + (patch.gameCharades || 0));
  next.gameMafia = Math.min(5, next.gameMafia + (patch.gameMafia || 0));

  if (!existing) {
    queue.push(next);
  }
  writeQueue(queue);
}

function isTransientNetworkError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  if (error instanceof FirebaseError) {
    return (
      error.code === 'unavailable' ||
      error.code === 'deadline-exceeded' ||
      error.code === 'aborted' ||
      error.code === 'cancelled' ||
      error.code === 'internal'
    );
  }
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return msg.includes('offline') || msg.includes('network') || msg.includes('fetch');
}

function shouldTryCreateOnUpdateError(error: unknown): boolean {
  if (error instanceof FirebaseError) {
    return error.code === 'not-found' || error.code === 'permission-denied';
  }
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return msg.includes('no document to update') || msg.includes('insufficient permissions');
}

async function applySummaryStep(step: {
  totalVisits: number;
  uniqueDevices: number;
  appInstalls: number;
  standaloneOpens: number;
  androidCount: number;
  iosCount: number;
  desktopCount: number;
  gameBaraAlsalfa: number;
  gameSecretWord: number;
  gameCharades: number;
  gameMafia: number;
}): Promise<void> {
  const path = 'metrics/summary';
  const ref = doc(db, 'metrics', 'summary');
  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  const keys = Object.keys(step) as (keyof typeof step)[];
  let hasDelta = false;
  for (const key of keys) {
    if (step[key] > 0) {
      updatePayload[key] = increment(1);
      hasDelta = true;
    }
  }
  if (!hasDelta) return;

  try {
    await updateDoc(ref, updatePayload);
  } catch (error) {
    if (isTransientNetworkError(error)) throw error;
    if (shouldTryCreateOnUpdateError(error)) {
      try {
        await setDoc(ref, {
          totalVisits: step.totalVisits > 0 ? 1 : 0,
          uniqueDevices: step.uniqueDevices > 0 ? 1 : 0,
          appInstalls: step.appInstalls > 0 ? 1 : 0,
          standaloneOpens: step.standaloneOpens > 0 ? 1 : 0,
          androidCount: step.androidCount > 0 ? 1 : 0,
          iosCount: step.iosCount > 0 ? 1 : 0,
          desktopCount: step.desktopCount > 0 ? 1 : 0,
          gameBaraAlsalfa: step.gameBaraAlsalfa > 0 ? 1 : 0,
          gameSecretWord: step.gameSecretWord > 0 ? 1 : 0,
          gameCharades: step.gameCharades > 0 ? 1 : 0,
          gameMafia: step.gameMafia > 0 ? 1 : 0,
          updatedAt: serverTimestamp(),
        });
        return;
      } catch (createError) {
        if (isTransientNetworkError(createError)) throw createError;
        try {
          await updateDoc(ref, updatePayload);
          return;
        } catch (retryError) {
          if (isTransientNetworkError(retryError)) throw retryError;
          handleFirestoreError(retryError, OperationType.WRITE, path);
        }
      }
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function applyDailyStep(
  dateId: string,
  step: {
    visits: number;
    uniqueDevices: number;
    installs: number;
    standaloneOpens: number;
    gameBaraAlsalfa: number;
    gameSecretWord: number;
    gameCharades: number;
    gameMafia: number;
  }
): Promise<void> {
  if (!/^20[2-9][0-9]-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/.test(dateId)) return;
  const path = `daily/${dateId}`;
  const ref = doc(db, 'daily', dateId);
  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  const keys = Object.keys(step) as (keyof typeof step)[];
  let hasDelta = false;
  for (const key of keys) {
    if (step[key] > 0) {
      updatePayload[key] = increment(1);
      hasDelta = true;
    }
  }
  if (!hasDelta) return;

  try {
    await updateDoc(ref, updatePayload);
  } catch (error) {
    if (isTransientNetworkError(error)) throw error;
    if (shouldTryCreateOnUpdateError(error)) {
      try {
        await setDoc(ref, {
          date: dateId,
          visits: step.visits > 0 ? 1 : 0,
          uniqueDevices: step.uniqueDevices > 0 ? 1 : 0,
          installs: step.installs > 0 ? 1 : 0,
          standaloneOpens: step.standaloneOpens > 0 ? 1 : 0,
          gameBaraAlsalfa: step.gameBaraAlsalfa > 0 ? 1 : 0,
          gameSecretWord: step.gameSecretWord > 0 ? 1 : 0,
          gameCharades: step.gameCharades > 0 ? 1 : 0,
          gameMafia: step.gameMafia > 0 ? 1 : 0,
          updatedAt: serverTimestamp(),
        });
        return;
      } catch (createError) {
        if (isTransientNetworkError(createError)) throw createError;
        try {
          await updateDoc(ref, updatePayload);
          return;
        } catch (retryError) {
          if (isTransientNetworkError(retryError)) throw retryError;
          handleFirestoreError(retryError, OperationType.WRITE, path);
        }
      }
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function flushTelemetryQueue(): Promise<void> {
  if (flushing) {
    flushAgainRequested = true;
    return;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  flushing = true;
  try {
    while (true) {
      flushAgainRequested = false;
      const queue = readQueue();
      if (queue.length === 0) break;
      const head = queue[0];

      const summaryStep = {
        totalVisits: head.totalVisits > 0 ? 1 : 0,
        uniqueDevices: head.uniqueDevices > 0 ? 1 : 0,
        appInstalls: head.appInstalls > 0 ? 1 : 0,
        standaloneOpens: head.standaloneOpens > 0 ? 1 : 0,
        androidCount: head.androidCount > 0 ? 1 : 0,
        iosCount: head.iosCount > 0 ? 1 : 0,
        desktopCount: head.desktopCount > 0 ? 1 : 0,
        gameBaraAlsalfa: head.gameBaraAlsalfa > 0 ? 1 : 0,
        gameSecretWord: head.gameSecretWord > 0 ? 1 : 0,
        gameCharades: head.gameCharades > 0 ? 1 : 0,
        gameMafia: head.gameMafia > 0 ? 1 : 0,
      };

      const dailyStep = {
        visits: summaryStep.totalVisits,
        uniqueDevices: summaryStep.uniqueDevices,
        installs: summaryStep.appInstalls,
        standaloneOpens: summaryStep.standaloneOpens,
        gameBaraAlsalfa: summaryStep.gameBaraAlsalfa,
        gameSecretWord: summaryStep.gameSecretWord,
        gameCharades: summaryStep.gameCharades,
        gameMafia: summaryStep.gameMafia,
      };

      const hasAny = Object.values(summaryStep).some((v) => v > 0);
      if (!hasAny) {
        queue.shift();
        writeQueue(queue);
        continue;
      }

      try {
        await Promise.all([
          applySummaryStep(summaryStep),
          applyDailyStep(head.dateId, dailyStep),
        ]);
      } catch (error) {
        if (isTransientNetworkError(error)) {
          break;
        }
        const latestOnFail = readQueue();
        const failIdx = latestOnFail.findIndex((item) => item.dateId === head.dateId);
        if (failIdx !== -1) {
          latestOnFail.splice(failIdx, 1);
          writeQueue(latestOnFail);
        }
        continue;
      }

      const latestQueue = readQueue();
      const targetIdx = latestQueue.findIndex((item) => item.dateId === head.dateId);
      if (targetIdx === -1) continue;

      const target = latestQueue[targetIdx];
      target.totalVisits = Math.max(0, target.totalVisits - summaryStep.totalVisits);
      target.uniqueDevices = Math.max(0, target.uniqueDevices - summaryStep.uniqueDevices);
      target.appInstalls = Math.max(0, target.appInstalls - summaryStep.appInstalls);
      target.standaloneOpens = Math.max(0, target.standaloneOpens - summaryStep.standaloneOpens);
      target.androidCount = Math.max(0, target.androidCount - summaryStep.androidCount);
      target.iosCount = Math.max(0, target.iosCount - summaryStep.iosCount);
      target.desktopCount = Math.max(0, target.desktopCount - summaryStep.desktopCount);
      target.gameBaraAlsalfa = Math.max(0, target.gameBaraAlsalfa - summaryStep.gameBaraAlsalfa);
      target.gameSecretWord = Math.max(0, target.gameSecretWord - summaryStep.gameSecretWord);
      target.gameCharades = Math.max(0, target.gameCharades - summaryStep.gameCharades);
      target.gameMafia = Math.max(0, target.gameMafia - summaryStep.gameMafia);

      const remaining =
        target.totalVisits +
        target.uniqueDevices +
        target.appInstalls +
        target.standaloneOpens +
        target.androidCount +
        target.iosCount +
        target.desktopCount +
        target.gameBaraAlsalfa +
        target.gameSecretWord +
        target.gameCharades +
        target.gameMafia;

      if (remaining === 0) {
        latestQueue.splice(targetIdx, 1);
      } else {
        latestQueue[targetIdx] = target;
      }
      writeQueue(latestQueue);
    }
  } finally {
    flushing = false;
    if (flushAgainRequested) {
      flushAgainRequested = false;
      void flushTelemetryQueue();
    }
  }
}

async function sendPresencePing(force = false): Promise<void> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
  if (!force && lastPresenceState === 'active' && document.visibilityState !== 'visible') return;

  const sessionId = getOrCreateSessionId();
  const path = `presence/${sessionId}`;
  lastPresenceState = 'active';
  try {
    await setDoc(doc(db, 'presence', sessionId), {
      sessionId,
      platform: detectPlatform(),
      displayMode: detectDisplayMode(),
      game: currentGame,
      lastSeen: serverTimestamp(),
    });
  } catch (error) {
    if (isTransientNetworkError(error)) return;
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch {
      // Logged in handleFirestoreError; never crash background gameplay telemetry
    }
  }
}

function sendPresenceLeave(): void {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  if (lastPresenceState === 'left') return;
  lastPresenceState = 'left';

  const sessionId = getOrCreateSessionId();
  const platform = detectPlatform();
  const displayMode = detectDisplayMode();

  const docName = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/presence/${sessionId}`;
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents:commit?key=${encodeURIComponent(firebaseConfig.apiKey)}`;

  try {
    void fetch(commitUrl, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        writes: [
          {
            update: {
              name: docName,
              fields: {
                sessionId: { stringValue: sessionId },
                platform: { stringValue: platform },
                displayMode: { stringValue: displayMode },
                game: { stringValue: 'left' },
              },
            },
            updateTransforms: [
              {
                fieldPath: 'lastSeen',
                setToServerValue: 'REQUEST_TIME',
              },
            ],
          },
        ],
      }),
    }).catch(() => {});
  } catch {
    // Ignore keepalive transport failures
  }

  try {
    void setDoc(doc(db, 'presence', sessionId), {
      sessionId,
      platform,
      displayMode,
      game: 'left',
      lastSeen: serverTimestamp(),
    }).catch(() => {});
  } catch {
    // Ignore unload write failures
  }
}

function scheduleHeartbeat(): void {
  if (heartbeatTimer !== null) {
    window.clearInterval(heartbeatTimer);
  }
  heartbeatTimer = window.setInterval(() => {
    void sendPresencePing(true);
  }, HEARTBEAT_MS);
}

export function setPresenceGame(game: TelemetryGame): void {
  if (currentGame === game) return;
  currentGame = game;
  void sendPresencePing(true);
}

export function recordGameOpen(gameId: GameId): void {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.sessionGames);
    const seen = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    if (seen[gameId]) return;
    seen[gameId] = true;
    sessionStorage.setItem(STORAGE_KEYS.sessionGames, JSON.stringify(seen));
  } catch {
    // Fallback: continue
  }

  const patch: Partial<PendingCounterBatch> = { dateId: getAsciiDateId() };
  if (gameId === 'bara-alsalfa') patch.gameBaraAlsalfa = 1;
  else if (gameId === 'secret-word') patch.gameSecretWord = 1;
  else if (gameId === 'charades') patch.gameCharades = 1;
  else if (gameId === 'mafia') patch.gameMafia = 1;

  enqueueBatch(patch);
  void flushTelemetryQueue();
}

export function recordAppInstall(): void {
  try {
    if (localStorage.getItem(STORAGE_KEYS.installCounted) === '1') return;
    localStorage.setItem(STORAGE_KEYS.installCounted, '1');
  } catch {
    // Continue
  }
  enqueueBatch({
    dateId: getAsciiDateId(),
    appInstalls: 1,
  });
  void flushTelemetryQueue();
}

export function initTelemetry(): () => void {
  if (initialized) return () => {};
  initialized = true;

  void testConnection();
  getOrCreateDeviceId();
  getOrCreateSessionId();

  const isStandalone = detectDisplayMode() === 'standalone';
  let alreadyVisitedSession = false;
  try {
    alreadyVisitedSession = sessionStorage.getItem(STORAGE_KEYS.sessionVisited) === '1';
    if (!alreadyVisitedSession) {
      sessionStorage.setItem(STORAGE_KEYS.sessionVisited, '1');
    }
  } catch {
    alreadyVisitedSession = false;
  }

  let standaloneFirstInstall = false;
  if (isStandalone) {
    try {
      if (localStorage.getItem(STORAGE_KEYS.installCounted) !== '1') {
        localStorage.setItem(STORAGE_KEYS.installCounted, '1');
        standaloneFirstInstall = true;
      }
    } catch {
      standaloneFirstInstall = false;
    }
  }

  if (!alreadyVisitedSession) {
    const platform = detectPlatform();
    let isUniqueDevice = false;

    try {
      if (localStorage.getItem(STORAGE_KEYS.uniqueCounted) !== '1') {
        localStorage.setItem(STORAGE_KEYS.uniqueCounted, '1');
        isUniqueDevice = true;
      }
    } catch {
      isUniqueDevice = false;
    }

    enqueueBatch({
      dateId: getAsciiDateId(),
      totalVisits: 1,
      uniqueDevices: isUniqueDevice ? 1 : 0,
      appInstalls: standaloneFirstInstall ? 1 : 0,
      standaloneOpens: isStandalone ? 1 : 0,
      androidCount: platform === 'android' ? 1 : 0,
      iosCount: platform === 'ios' ? 1 : 0,
      desktopCount: platform === 'desktop' ? 1 : 0,
    });
  } else if (standaloneFirstInstall) {
    enqueueBatch({
      dateId: getAsciiDateId(),
      appInstalls: 1,
    });
  }

  void flushTelemetryQueue();
  void sendPresencePing(true);
  scheduleHeartbeat();

  const onOnline = () => {
    void flushTelemetryQueue();
    void sendPresencePing(true);
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      void flushTelemetryQueue();
      void sendPresencePing(true);
    } else if (document.visibilityState === 'hidden') {
      sendPresenceLeave();
    }
  };

  const onPageHide = () => {
    sendPresenceLeave();
  };

  const onAppInstalled = () => {
    recordAppInstall();
  };

  const onFocus = () => {
    void flushTelemetryQueue();
    void sendPresencePing(true);
  };

  window.addEventListener('online', onOnline);
  window.addEventListener('focus', onFocus);
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('beforeunload', onPageHide);
  window.addEventListener('appinstalled', onAppInstalled);
  document.addEventListener('visibilitychange', onVisibilityChange);

  return () => {
    initialized = false;
    if (heartbeatTimer !== null) {
      window.clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    window.removeEventListener('online', onOnline);
    window.removeEventListener('focus', onFocus);
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('beforeunload', onPageHide);
    window.removeEventListener('appinstalled', onAppInstalled);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
