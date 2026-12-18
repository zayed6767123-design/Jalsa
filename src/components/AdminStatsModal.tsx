import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  Activity,
  BarChart3,
  Calendar,
  Download,
  Gamepad2,
  Globe,
  Lock,
  LogIn,
  LogOut,
  Monitor,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import {
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import { AppLanguage } from '../types/game';
import { getAsciiDateId } from '../utils/telemetry';

interface AdminStatsModalProps {
  open: boolean;
  language: AppLanguage;
  onClose: () => void;
}

interface SummaryMetrics {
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
  updatedAt?: Timestamp | null;
}

interface DailyMetricDoc {
  date: string;
  visits: number;
  uniqueDevices: number;
  installs: number;
  standaloneOpens: number;
  gameBaraAlsalfa: number;
  gameSecretWord: number;
  gameCharades: number;
  gameMafia: number;
}

interface PresenceDoc {
  sessionId: string;
  platform: 'android' | 'ios' | 'desktop';
  displayMode: 'browser' | 'standalone';
  game: 'home' | 'bara-alsalfa' | 'secret-word' | 'charades' | 'mafia';
  lastSeenMs: number;
}

const EMPTY_SUMMARY: SummaryMetrics = {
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
  updatedAt: null,
};

export const AdminStatsModal: React.FC<AdminStatsModalProps> = ({ open, language, onClose }) => {
  const isEn = language === 'en';
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [summary, setSummary] = useState<SummaryMetrics>(EMPTY_SUMMARY);
  const [dailyRows, setDailyRows] = useState<DailyMetricDoc[]>([]);
  const [presenceList, setPresenceList] = useState<PresenceDoc[]>([]);
  const [clockMs, setClockMs] = useState<number>(() => Date.now());
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    if (!open) return;
    const updateOnline = () => setIsOnline(navigator.onLine);
    updateOnline();
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    return () => {
      window.removeEventListener('online', updateOnline);
      window.removeEventListener('offline', updateOnline);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [open]);

  const isVerifiedOwner = Boolean(
    user && user.email === OWNER_EMAIL && user.emailVerified === true
  );

  useEffect(() => {
    if (!open || !isVerifiedOwner) return;
    const timer = window.setInterval(() => {
      setClockMs(Date.now());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [open, isVerifiedOwner]);

  useEffect(() => {
    if (!open || !authReady || !isVerifiedOwner) {
      setSummary(EMPTY_SUMMARY);
      setDailyRows([]);
      setPresenceList([]);
      return;
    }

    const summaryPath = 'metrics/summary';
    const unsubSummary = onSnapshot(
      doc(db, 'metrics', 'summary'),
      (snap) => {
        if (!snap.exists()) {
          setSummary(EMPTY_SUMMARY);
          return;
        }
        const d = snap.data();
        setSummary({
          totalVisits: Number(d.totalVisits || 0),
          uniqueDevices: Number(d.uniqueDevices || 0),
          appInstalls: Number(d.appInstalls || 0),
          standaloneOpens: Number(d.standaloneOpens || 0),
          androidCount: Number(d.androidCount || 0),
          iosCount: Number(d.iosCount || 0),
          desktopCount: Number(d.desktopCount || 0),
          gameBaraAlsalfa: Number(d.gameBaraAlsalfa || 0),
          gameSecretWord: Number(d.gameSecretWord || 0),
          gameCharades: Number(d.gameCharades || 0),
          gameMafia: Number(d.gameMafia || 0),
          updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt : null,
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, summaryPath);
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    );

    const dailyPath = 'daily';
    const dailyQuery = query(collection(db, dailyPath), orderBy('date', 'desc'), limit(14));
    const unsubDaily = onSnapshot(
      dailyQuery,
      (snap) => {
        const rows: DailyMetricDoc[] = snap.docs.map((item) => {
          const d = item.data();
          return {
            date: String(d.date || item.id),
            visits: Number(d.visits || 0),
            uniqueDevices: Number(d.uniqueDevices || 0),
            installs: Number(d.installs || 0),
            standaloneOpens: Number(d.standaloneOpens || 0),
            gameBaraAlsalfa: Number(d.gameBaraAlsalfa || 0),
            gameSecretWord: Number(d.gameSecretWord || 0),
            gameCharades: Number(d.gameCharades || 0),
            gameMafia: Number(d.gameMafia || 0),
          };
        });
        setDailyRows(rows);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, dailyPath);
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    );

    const presencePath = 'presence';
    const cutoff = Timestamp.fromMillis(Date.now() - 120_000);
    const presenceQuery = query(
      collection(db, presencePath),
      where('lastSeen', '>=', cutoff),
      limit(200)
    );
    const unsubPresence = onSnapshot(
      presenceQuery,
      (snap) => {
        const items: PresenceDoc[] = snap.docs.map((item) => {
          const d = item.data();
          const ts = d.lastSeen instanceof Timestamp ? d.lastSeen.toMillis() : Date.now();
          return {
            sessionId: String(d.sessionId || item.id),
            platform: (d.platform as PresenceDoc['platform']) || 'desktop',
            displayMode: (d.displayMode as PresenceDoc['displayMode']) || 'browser',
            game: (d.game as PresenceDoc['game']) || 'home',
            lastSeenMs: ts,
          };
        });
        setPresenceList(items);
        setClockMs(Date.now());
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, presencePath);
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    );

    return () => {
      unsubSummary();
      unsubDaily();
      unsubPresence();
    };
  }, [open, authReady, isVerifiedOwner]);

  const activePresence = useMemo(() => {
    const threshold = clockMs - 95_000;
    return presenceList.filter((item) => item.lastSeenMs >= threshold);
  }, [presenceList, clockMs]);

  const todayId = useMemo(() => getAsciiDateId(), []);
  const todayStats = useMemo(
    () => dailyRows.find((r) => r.date === todayId) || null,
    [dailyRows, todayId]
  );

  const handleGoogleSignIn = async () => {
    setAuthMessage(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setAuthMessage(isEn ? 'Sign-in popup was closed.' : 'تم إغلاق نافذة تسجيل الدخول.');
      } else if (msg.includes('popup-blocked')) {
        setAuthMessage(
          isEn
            ? 'Browser blocked the sign-in popup. Please allow popups and retry.'
            : 'المتصفح حجب نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة وجرب مرة ثانية.'
        );
      } else {
        setAuthMessage(
          isEn ? 'Could not sign in right now. Check connection.' : 'تعذر تسجيل الدخول حالياً، تأكد من الاتصال.'
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setAuthMessage(null);
    } finally {
      setAuthBusy(false);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  const totalPlatformCount = Math.max(
    1,
    summary.androidCount + summary.iosCount + summary.desktopCount
  );

  const gamesRanking = [
    {
      id: 'bara-alsalfa',
      label: isEn ? 'Out of the Loop' : 'برا السالفة',
      count: summary.gameBaraAlsalfa,
    },
    {
      id: 'mafia',
      label: isEn ? 'Mafia' : 'المافيا',
      count: summary.gameMafia,
    },
    {
      id: 'secret-word',
      label: isEn ? 'Secret Word' : 'كلمة السر',
      count: summary.gameSecretWord,
    },
    {
      id: 'charades',
      label: isEn ? 'Charades' : 'بدون كلام',
      count: summary.gameCharades,
    },
  ].sort((a, b) => b.count - a.count);

  const topGameCount = Math.max(1, gamesRanking[0]?.count || 1);

  const liveGameCounts = {
    home: activePresence.filter((p) => p.game === 'home').length,
    'bara-alsalfa': activePresence.filter((p) => p.game === 'bara-alsalfa').length,
    mafia: activePresence.filter((p) => p.game === 'mafia').length,
    'secret-word': activePresence.filter((p) => p.game === 'secret-word').length,
    charades: activePresence.filter((p) => p.game === 'charades').length,
  };

  const liveStandaloneCount = activePresence.filter((p) => p.displayMode === 'standalone').length;
  const liveBrowserCount = activePresence.filter((p) => p.displayMode === 'browser').length;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs"
      dir={isEn ? 'ltr' : 'rtl'}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display-ar text-base sm:text-lg font-extrabold truncate">
                {isEn ? 'Owner Analytics Vault' : 'إحصائيات المالك السرية'}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {isEn ? 'Private live telemetry · Owner only' : 'بيانات مباشرة ومحمية للمالك فقط'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="btn-arcade-soft min-h-[36px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] px-2.5 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEn ? 'Sign Out' : 'خروج'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close' : 'إغلاق'}
              className="btn-arcade-soft w-9 h-9 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {!isOnline && (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold text-amber-600 dark:text-amber-300">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>
                {isEn
                  ? 'You are currently offline. Live stats need an internet connection.'
                  : 'أنت الآن بدون إنترنت. عرض الإحصائيات المباشرة يحتاج اتصال بالشبكة.'}
              </span>
            </div>
          )}

          {!authReady ? (
            <div className="py-12 text-center text-sm font-bold text-[var(--text-muted)]">
              {isEn ? 'Checking access...' : 'جاري التحقق من الجلسة...'}
            </div>
          ) : !user ? (
            <div className="rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] p-6 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display-ar text-lg font-extrabold">
                  {isEn ? 'Owner Verification Required' : 'تسجيل دخول المالك'}
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                  {isEn
                    ? 'Only the verified owner account can read live visitor numbers, installs, and game statistics.'
                    : 'هذه الصفحة مقفلة على حسابك فقط. سجل دخول بحساب Google المالك لعرض الزوار والتثبيتات والعداد المباشر.'}
                </p>
              </div>
              {authMessage && (
                <p className="text-xs font-bold text-rose-500">{authMessage}</p>
              )}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authBusy || !isOnline}
                className="btn-arcade mx-auto min-h-[46px] px-5 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {authBusy
                    ? isEn
                      ? 'Signing in...'
                      : 'جاري تسجيل الدخول...'
                    : isEn
                      ? 'Sign in with Google'
                      : 'تسجيل الدخول بحساب Google'}
                </span>
              </button>
            </div>
          ) : !isVerifiedOwner ? (
            <div className="rounded-3xl border-2 border-rose-500/40 bg-rose-500/10 p-6 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/20 text-rose-500 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="font-display-ar text-lg font-extrabold text-rose-500">
                {isEn ? 'Access Denied' : 'غير مصرح لهذا الحساب'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {isEn
                  ? `Signed in as ${user.email || 'unknown'}. Database rules restrict analytics strictly to the app owner.`
                  : `الحساب المسجل (${user.email || 'غير معروف'}) لا يملك صلاحية قراءة الإحصائيات.`}
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="btn-arcade-soft mx-auto min-h-[42px] px-4 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold cursor-pointer"
              >
                {isEn ? 'Switch Account' : 'تبديل الحساب'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Live Online Banner */}
              <div className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Live Active Now' : 'المتواجدون الآن (مباشر)'}</span>
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn
                          ? 'Active tabs/apps in the last 90 seconds'
                          : 'أجهزة فاتحة الموقع أو التطبيق خلال آخر 90 ثانية'}
                      </p>
                    </div>
                  </div>
                  <div className="text-3xl font-black tabular-nums text-emerald-600 dark:text-emerald-300">
                    {activePresence.length}
                  </div>
                </div>

                {activePresence.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-emerald-500/20 text-[11px] font-bold">
                    <span className="rounded-lg bg-[var(--bg-card)] px-2 py-1 border border-[var(--border-card)] tabular-nums">
                      {isEn ? `App: ${liveStandaloneCount}` : `من التطبيق: ${liveStandaloneCount}`}
                    </span>
                    <span className="rounded-lg bg-[var(--bg-card)] px-2 py-1 border border-[var(--border-card)] tabular-nums">
                      {isEn ? `Web: ${liveBrowserCount}` : `من المتصفح: ${liveBrowserCount}`}
                    </span>
                    {liveGameCounts.mafia > 0 && (
                      <span className="rounded-lg bg-[var(--bg-card)] px-2 py-1 border border-[var(--border-card)] tabular-nums">
                        {isEn ? `Mafia: ${liveGameCounts.mafia}` : `المافيا: ${liveGameCounts.mafia}`}
                      </span>
                    )}
                    {liveGameCounts['bara-alsalfa'] > 0 && (
                      <span className="rounded-lg bg-[var(--bg-card)] px-2 py-1 border border-[var(--border-card)] tabular-nums">
                        {isEn
                          ? `Loop: ${liveGameCounts['bara-alsalfa']}`
                          : `برا السالفة: ${liveGameCounts['bara-alsalfa']}`}
                      </span>
                    )}
                    {liveGameCounts['secret-word'] > 0 && (
                      <span className="rounded-lg bg-[var(--bg-card)] px-2 py-1 border border-[var(--border-card)] tabular-nums">
                        {isEn
                          ? `Word: ${liveGameCounts['secret-word']}`
                          : `كلمة السر: ${liveGameCounts['secret-word']}`}
                      </span>
                    )}
                    {liveGameCounts.charades > 0 && (
                      <span className="rounded-lg bg-[var(--bg-card)] px-2 py-1 border border-[var(--border-card)] tabular-nums">
                        {isEn
                          ? `Charades: ${liveGameCounts.charades}`
                          : `بدون كلام: ${liveGameCounts.charades}`}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Main KPI Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3 space-y-1">
                  <div className="flex items-center justify-between text-[var(--text-muted)]">
                    <span className="text-[11px] font-bold">
                      {isEn ? 'Total Visits' : 'إجمالي الزيارات'}
                    </span>
                    <Globe className="w-3.5 h-3.5 text-[var(--accent)]" />
                  </div>
                  <p className="text-2xl font-black tabular-nums">{summary.totalVisits}</p>
                  {todayStats && (
                    <p className="text-[10px] font-bold text-[var(--accent)] tabular-nums">
                      {isEn ? `Today: +${todayStats.visits}` : `اليوم: +${todayStats.visits}`}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3 space-y-1">
                  <div className="flex items-center justify-between text-[var(--text-muted)]">
                    <span className="text-[11px] font-bold">
                      {isEn ? 'Unique Devices' : 'أجهزة فريدة'}
                    </span>
                    <Users className="w-3.5 h-3.5 text-[var(--accent)]" />
                  </div>
                  <p className="text-2xl font-black tabular-nums">{summary.uniqueDevices}</p>
                  {todayStats && (
                    <p className="text-[10px] font-bold text-[var(--accent)] tabular-nums">
                      {isEn
                        ? `Today: +${todayStats.uniqueDevices}`
                        : `اليوم: +${todayStats.uniqueDevices}`}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3 space-y-1">
                  <div className="flex items-center justify-between text-[var(--text-muted)]">
                    <span className="text-[11px] font-bold">
                      {isEn ? 'App Installs' : 'تثبيت التطبيق'}
                    </span>
                    <Download className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                  <p className="text-2xl font-black tabular-nums">{summary.appInstalls}</p>
                  {todayStats && (
                    <p className="text-[10px] font-bold text-emerald-500 tabular-nums">
                      {isEn ? `Today: +${todayStats.installs}` : `اليوم: +${todayStats.installs}`}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3 space-y-1">
                  <div className="flex items-center justify-between text-[var(--text-muted)]">
                    <span className="text-[11px] font-bold">
                      {isEn ? 'App Launches' : 'فتح من الأيقونة'}
                    </span>
                    <Smartphone className="w-3.5 h-3.5 text-[var(--secondary)]" />
                  </div>
                  <p className="text-2xl font-black tabular-nums">{summary.standaloneOpens}</p>
                  {todayStats && (
                    <p className="text-[10px] font-bold text-[var(--secondary)] tabular-nums">
                      {isEn
                        ? `Today: +${todayStats.standaloneOpens}`
                        : `اليوم: +${todayStats.standaloneOpens}`}
                    </p>
                  )}
                </div>
              </div>

              {/* Platforms & Games */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Platforms */}
                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5">
                  <h3 className="text-xs font-extrabold flex items-center gap-1.5">
                    <Monitor className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Devices Breakdown' : 'توزيع الأجهزة'}</span>
                  </h3>
                  {[
                    { label: isEn ? 'Android' : 'أندرويد', count: summary.androidCount },
                    { label: isEn ? 'iPhone / iPad (iOS)' : 'آيفون / آيباد', count: summary.iosCount },
                    { label: isEn ? 'Desktop / Other' : 'كمبيوتر / أخرى', count: summary.desktopCount },
                  ].map((row) => {
                    const pct = Math.round((row.count / totalPlatformCount) * 100);
                    return (
                      <div key={row.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>{row.label}</span>
                          <span className="tabular-nums text-[var(--text-muted)]">
                            {row.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--accent)] transition-all"
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Popular Games */}
                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5">
                  <h3 className="text-xs font-extrabold flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Most Opened Games' : 'الألعاب الأكثر تشغيلاً'}</span>
                  </h3>
                  {gamesRanking.map((game) => {
                    const pct = Math.round((game.count / topGameCount) * 100);
                    return (
                      <div key={game.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>{game.label}</span>
                          <span className="tabular-nums text-[var(--accent)]">{game.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--secondary)] transition-all"
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Daily History */}
              <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5">
                <h3 className="text-xs font-extrabold flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[var(--accent)]" />
                  <span>{isEn ? 'Recent Days (up to 14 days)' : 'إحصائيات آخر الأيام'}</span>
                </h3>
                {dailyRows.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] py-2">
                    {isEn ? 'No daily records yet.' : 'لا توجد سجلات يومية بعد.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-[var(--text-muted)] border-b border-[var(--border-card)]">
                          <th className="py-1.5 text-start font-bold">
                            {isEn ? 'Date' : 'التاريخ'}
                          </th>
                          <th className="py-1.5 text-center font-bold">
                            {isEn ? 'Visits' : 'زيارات'}
                          </th>
                          <th className="py-1.5 text-center font-bold">
                            {isEn ? 'New Dev' : 'أجهزة جديدة'}
                          </th>
                          <th className="py-1.5 text-center font-bold">
                            {isEn ? 'Installs' : 'تثبيت'}
                          </th>
                          <th className="py-1.5 text-center font-bold">
                            {isEn ? 'App Opens' : 'فتح تطبيق'}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {dailyRows.map((row) => (
                          <tr
                            key={row.date}
                            className="border-b border-[var(--border-card)]/50 last:border-b-0 font-semibold tabular-nums"
                          >
                            <td className="py-1.5 text-start" dir="ltr">
                              {row.date}
                            </td>
                            <td className="py-1.5 text-center">{row.visits}</td>
                            <td className="py-1.5 text-center">{row.uniqueDevices}</td>
                            <td className="py-1.5 text-center text-emerald-500">{row.installs}</td>
                            <td className="py-1.5 text-center">{row.standaloneOpens}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] px-1">
                <span className="flex items-center gap-1">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>{user.email}</span>
                </span>
                <span>
                  {summary.updatedAt
                    ? summary.updatedAt.toDate().toLocaleTimeString(isEn ? 'en-US' : 'ar-SA', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '--:--'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
