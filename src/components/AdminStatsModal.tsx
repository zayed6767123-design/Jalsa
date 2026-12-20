import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { FirebaseError } from 'firebase/app';
import {
  User,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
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
  Calendar,
  Download,
  Eye,
  EyeOff,
  Gamepad2,
  Globe,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  MailCheck,
  Monitor,
  RefreshCw,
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
  isFirestoreUnavailableError,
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
  game: 'home' | 'bara-alsalfa' | 'secret-word' | 'charades' | 'mafia' | 'left';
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

const LIVE_WINDOW_MS = 75_000;

export const AdminStatsModal: React.FC<AdminStatsModalProps> = ({ open, language, onClose }) => {
  const isEn = language === 'en';
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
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

  const isOwnerEmail = Boolean(user && user.email === OWNER_EMAIL);
  const isVerifiedOwner = Boolean(isOwnerEmail && user?.emailVerified === true);

  useEffect(() => {
    if (!open || !isVerifiedOwner) return;
    const timer = window.setInterval(() => {
      setClockMs(Date.now());
    }, 5_000);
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
        const d = snap.data({ serverTimestamps: 'estimate' });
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
        if (isFirestoreUnavailableError(error)) return;
        try {
          handleFirestoreError(error, OperationType.GET, summaryPath);
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    );

    const dailyPath = 'daily';
    const dailyQuery = query(collection(db, dailyPath), orderBy('date', 'desc'), limit(7));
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
        if (isFirestoreUnavailableError(error)) return;
        try {
          handleFirestoreError(error, OperationType.LIST, dailyPath);
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    );

    const presencePath = 'presence';
    const cutoff = Timestamp.fromMillis(Date.now() - LIVE_WINDOW_MS);
    const presenceQuery = query(
      collection(db, presencePath),
      where('lastSeen', '>=', cutoff),
      limit(200)
    );
    const unsubPresence = onSnapshot(
      presenceQuery,
      (snap) => {
        const items: PresenceDoc[] = snap.docs.map((item) => {
          const d = item.data({ serverTimestamps: 'estimate' });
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
        if (isFirestoreUnavailableError(error)) return;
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
    const threshold = clockMs - LIVE_WINDOW_MS;
    return presenceList.filter((item) => item.game !== 'left' && item.lastSeenMs >= threshold);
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
      const code = error instanceof FirebaseError ? error.code : '';
      if (code === 'auth/unauthorized-domain') {
        setAuthMessage(
          isEn
            ? 'Google Sign-In only works on the authorized preview link.'
            : 'تسجيل الدخول بحساب Google يعمل فقط من رابط المعاينة المعتمد.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthMessage(isEn ? 'Sign-in popup was closed.' : 'تم إغلاق نافذة تسجيل الدخول.');
      } else if (code === 'auth/popup-blocked') {
        setAuthMessage(
          isEn
            ? 'Browser blocked the sign-in popup. Please allow popups and retry.'
            : 'المتصفح منع النافذة المنبثقة. اسمح بالنوافذ وجرب مرة ثانية.'
        );
      } else {
        setAuthMessage(
          isEn
            ? 'Could not sign in right now. Check connection.'
            : 'تعذر تسجيل الدخول حالياً، تأكد من الاتصال.'
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = password.trim();
    if (!trimmed) {
      setAuthMessage(isEn ? 'Enter the owner password.' : 'اكتب كلمة المرور أولاً.');
      return;
    }

    setAuthMessage(null);
    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(auth, OWNER_EMAIL, trimmed);
      setPassword('');
    } catch (error) {
      const code = error instanceof FirebaseError ? error.code : '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setAuthMessage(
          isEn ? 'Incorrect password.' : 'كلمة المرور غير صحيحة أو الحساب غير مضاف بعد.'
        );
      } else if (code === 'auth/operation-not-allowed') {
        setAuthMessage(
          isEn
            ? 'Password login is disabled. Use Google Sign-In above.'
            : 'الدخول بكلمة المرور غير مفعل، استخدم زر Google بالأعلى.'
        );
      } else {
        setAuthMessage(
          isEn ? 'Could not sign in right now.' : 'تعذر تسجيل الدخول حالياً.'
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendVerification = async () => {
    if (!auth.currentUser) return;
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      await sendEmailVerification(auth.currentUser);
      setVerificationSent(true);
    } catch {
      setAuthMessage(isEn ? 'Could not send verification email.' : 'تعذر إرسال رابط التأكيد.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleReloadUser = async () => {
    if (!auth.currentUser) return;
    setAuthBusy(true);
    try {
      await auth.currentUser.reload();
      setUser(auth.currentUser);
      if (auth.currentUser.emailVerified) {
        setVerificationSent(false);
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
      setVerificationSent(false);
      setPassword('');
    } finally {
      setAuthBusy(false);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  const liveStandaloneCount = activePresence.filter((p) => p.displayMode === 'standalone').length;
  const liveBrowserCount = activePresence.filter((p) => p.displayMode === 'browser').length;

  const todayVisitsTotal = todayStats?.visits || 0;
  const todayAppOpens = todayStats?.standaloneOpens || 0;
  const todayWebVisits = Math.max(0, todayVisitsTotal - todayAppOpens);
  const todayInstalls = todayStats?.installs || 0;

  const totalAppOpens = summary.standaloneOpens;
  const totalWebVisits = Math.max(0, summary.totalVisits - summary.standaloneOpens);

  const liveGameCounts = {
    'bara-alsalfa': activePresence.filter((p) => p.game === 'bara-alsalfa').length,
    mafia: activePresence.filter((p) => p.game === 'mafia').length,
    'secret-word': activePresence.filter((p) => p.game === 'secret-word').length,
    charades: activePresence.filter((p) => p.game === 'charades').length,
  };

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

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs"
      dir={isEn ? 'ltr' : 'rtl'}
    >
      <div className="w-full max-w-xl max-h-[90dvh] rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display-ar text-base sm:text-lg font-extrabold truncate">
                {isEn ? 'Jalsa Live Stats' : 'إحصائيات جلسة المباشرة'}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {isEn ? 'Real-time owner dashboard' : 'أرقام حقيقية ومباشرة لك فقط'}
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
                  ? 'You are currently offline. Live stats need internet.'
                  : 'أنت بدون إنترنت الآن، يلزم اتصال لعرض الأرقام المباشرة.'}
              </span>
            </div>
          )}

          {!authReady ? (
            <div className="py-12 text-center text-sm font-bold text-[var(--text-muted)]">
              {isEn ? 'Checking access...' : 'جاري التحقق...'}
            </div>
          ) : !user ? (
            <div className="rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] p-6 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display-ar text-lg font-extrabold">
                  {isEn ? 'Owner Sign In' : 'دخول المالك'}
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                  {isEn
                    ? 'Sign in with your Google account to open your live dashboard.'
                    : 'سجل دخول بحسابك لفتح لوحة الإحصائيات المباشرة.'}
                </p>
              </div>

              {authMessage && (
                <p className="text-xs font-bold text-rose-500 max-w-sm mx-auto leading-relaxed">
                  {authMessage}
                </p>
              )}

              <div className="max-w-xs mx-auto space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={authBusy || !isOnline}
                  className="btn-arcade w-full min-h-[46px] px-5 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>
                    {authBusy && !showPasswordForm
                      ? isEn
                        ? 'Signing in...'
                        : 'جاري الدخول...'
                      : isEn
                        ? 'Sign in with Google'
                        : 'دخول بحساب Google'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordForm((prev) => !prev);
                    setAuthMessage(null);
                  }}
                  className="text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Or use password' : 'أو بكلمة المرور'}</span>
                </button>

                {showPasswordForm && (
                  <form onSubmit={handlePasswordSignIn} className="space-y-2.5 pt-1">
                    <div className="relative" dir="ltr">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isEn ? 'Enter password' : 'كلمة المرور'}
                        autoComplete="current-password"
                        dir="ltr"
                        className="w-full min-h-[44px] rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] pl-4 pr-11 text-sm font-bold text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-2 flex items-center justify-center px-2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={authBusy || !isOnline}
                      className="btn-arcade-soft w-full min-h-[42px] px-4 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      {isEn ? 'Unlock' : 'دخول'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : isOwnerEmail && !isVerifiedOwner ? (
            <div className="rounded-3xl border-2 border-amber-500/40 bg-amber-500/10 p-6 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center">
                <MailCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display-ar text-lg font-extrabold">
                  {isEn ? 'Confirm Email Once' : 'تأكيد البريد لمرة واحدة'}
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                  {isEn
                    ? `Verify ${OWNER_EMAIL} once via Gmail then refresh.`
                    : `أكد بريدك (${OWNER_EMAIL}) عبر الرابط ثم اضغط تحديث.`}
                </p>
              </div>
              {verificationSent && (
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {isEn ? 'Link sent!' : 'تم إرسال الرابط لبريدك.'}
                </p>
              )}
              {authMessage && <p className="text-xs font-bold text-rose-500">{authMessage}</p>}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleSendVerification}
                  disabled={authBusy}
                  className="btn-arcade min-h-[42px] px-4 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-extrabold cursor-pointer disabled:opacity-50"
                >
                  {isEn ? 'Send Link' : 'إرسال الرابط'}
                </button>
                <button
                  type="button"
                  onClick={handleReloadUser}
                  disabled={authBusy}
                  className="btn-arcade-soft min-h-[42px] px-4 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Refresh' : 'تحديث'}</span>
                </button>
              </div>
            </div>
          ) : !isVerifiedOwner ? (
            <div className="rounded-3xl border-2 border-rose-500/40 bg-rose-500/10 p-6 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/20 text-rose-500 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="font-display-ar text-lg font-extrabold text-rose-500">
                {isEn ? 'Access Denied' : 'حساب غير مصرح'}
              </h3>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="btn-arcade-soft mx-auto min-h-[42px] px-4 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold cursor-pointer"
              >
                {isEn ? 'Sign Out' : 'خروج'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 1. RIGHT NOW (LIVE) */}
              <div className="rounded-3xl border-2 border-emerald-500/45 bg-emerald-500/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <Activity className="w-4 h-4" />
                        <span>{isEn ? 'Online Right Now' : 'حالياً الآن (مباشر)'}</span>
                      </h3>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn
                          ? 'Real devices open right now (drops when exited)'
                          : 'الأجهزة المفتوحة الآن فعلياً (ينقص فوراً عند الخروج)'}
                      </p>
                    </div>
                  </div>
                  <div className="text-4xl font-black tabular-nums text-emerald-600 dark:text-emerald-300">
                    {activePresence.length}
                  </div>
                </div>

                {/* Clear 2-way split: App vs Website right now */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-emerald-500/30 bg-[var(--bg-card)] p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="text-xs font-extrabold">
                        {isEn ? 'Inside App' : 'داخل التطبيق'}
                      </span>
                    </div>
                    <span className="text-xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                      {liveStandaloneCount}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-emerald-500/30 bg-[var(--bg-card)] p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      <span className="text-xs font-extrabold">
                        {isEn ? 'On Website' : 'داخل الموقع'}
                      </span>
                    </div>
                    <span className="text-xl font-black tabular-nums text-[var(--accent)]">
                      {liveBrowserCount}
                    </span>
                  </div>
                </div>

                {/* Live games currently open */}
                {(liveGameCounts.mafia > 0 ||
                  liveGameCounts['bara-alsalfa'] > 0 ||
                  liveGameCounts['secret-word'] > 0 ||
                  liveGameCounts.charades > 0) && (
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold">
                    {liveGameCounts.mafia > 0 && (
                      <span className="rounded-lg bg-[var(--bg-card)] px-2.5 py-1 border border-[var(--border-card)] tabular-nums">
                        {isEn
                          ? `Playing Mafia: ${liveGameCounts.mafia}`
                          : `يلعبون المافيا الآن: ${liveGameCounts.mafia}`}
                      </span>
                    )}
                    {liveGameCounts['bara-alsalfa'] > 0 && (
                      <span className="rounded-lg bg-[var(--bg-card)] px-2.5 py-1 border border-[var(--border-card)] tabular-nums">
                        {isEn
                          ? `Playing Out of the Loop: ${liveGameCounts['bara-alsalfa']}`
                          : `يلعبون برا السالفة الآن: ${liveGameCounts['bara-alsalfa']}`}
                      </span>
                    )}
                    {liveGameCounts['secret-word'] > 0 && (
                      <span className="rounded-lg bg-[var(--bg-card)] px-2.5 py-1 border border-[var(--border-card)] tabular-nums">
                        {isEn
                          ? `Playing Secret Word: ${liveGameCounts['secret-word']}`
                          : `يلعبون كلمة السر الآن: ${liveGameCounts['secret-word']}`}
                      </span>
                    )}
                    {liveGameCounts.charades > 0 && (
                      <span className="rounded-lg bg-[var(--bg-card)] px-2.5 py-1 border border-[var(--border-card)] tabular-nums">
                        {isEn
                          ? `Playing Charades: ${liveGameCounts.charades}`
                          : `يلعبون بدون كلام الآن: ${liveGameCounts.charades}`}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* 2. TODAY */}
              <div className="rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Today' : 'إحصائيات اليوم'}</span>
                  </h3>
                  <span className="text-[11px] font-bold text-[var(--text-muted)]" dir="ltr">
                    {todayId}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-3 text-center space-y-1">
                    <p className="text-[11px] font-bold text-[var(--text-muted)]">
                      {isEn ? 'From App' : 'في التطبيق اليوم'}
                    </p>
                    <p className="text-2xl font-black tabular-nums text-[var(--secondary)]">
                      {todayAppOpens}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-3 text-center space-y-1">
                    <p className="text-[11px] font-bold text-[var(--text-muted)]">
                      {isEn ? 'From Website' : 'في الموقع اليوم'}
                    </p>
                    <p className="text-2xl font-black tabular-nums text-[var(--accent)]">
                      {todayWebVisits}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-3 text-center space-y-1">
                    <p className="text-[11px] font-bold text-[var(--text-muted)]">
                      {isEn ? 'Installed Today' : 'تثبيت اليوم'}
                    </p>
                    <p className="text-2xl font-black tabular-nums text-emerald-500">
                      {todayInstalls}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. ALL-TIME TOTALS */}
              <div className="rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  <Users className="w-4 h-4 text-[var(--accent)]" />
                  <span>{isEn ? 'All-Time Totals' : 'المجموع الكلي من البداية'}</span>
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-3 text-center space-y-1">
                    <p className="text-[11px] font-bold text-[var(--text-muted)]">
                      {isEn ? 'App Opens' : 'فتح التطبيق'}
                    </p>
                    <p className="text-xl font-black tabular-nums text-[var(--secondary)]">
                      {totalAppOpens}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-3 text-center space-y-1">
                    <p className="text-[11px] font-bold text-[var(--text-muted)]">
                      {isEn ? 'Website Visits' : 'فتح الموقع'}
                    </p>
                    <p className="text-xl font-black tabular-nums text-[var(--accent)]">
                      {totalWebVisits}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-3 text-center space-y-1">
                    <p className="text-[11px] font-bold text-[var(--text-muted)]">
                      {isEn ? 'Total Installs' : 'تثبيت التطبيق'}
                    </p>
                    <p className="text-xl font-black tabular-nums text-emerald-500">
                      {summary.appInstalls}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-3 text-center space-y-1">
                    <p className="text-[11px] font-bold text-[var(--text-muted)]">
                      {isEn ? 'Unique Devices' : 'عدد الأجهزة'}
                    </p>
                    <p className="text-xl font-black tabular-nums">{summary.uniqueDevices}</p>
                  </div>
                </div>
              </div>

              {/* 4. DEVICES & GAMES (SIMPLE) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 space-y-2">
                  <h3 className="text-xs font-extrabold flex items-center gap-1.5">
                    <Monitor className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Device Types' : 'أجهزة اللاعبين'}</span>
                  </h3>
                  <div className="space-y-1.5 text-xs font-bold">
                    <div className="flex items-center justify-between rounded-xl bg-[var(--bg-card)] px-3 py-2 border border-[var(--border-card)]">
                      <span>{isEn ? 'Android' : 'أندرويد'}</span>
                      <span className="tabular-nums text-[var(--accent)]">
                        {summary.androidCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-[var(--bg-card)] px-3 py-2 border border-[var(--border-card)]">
                      <span>{isEn ? 'iPhone / iPad' : 'آيفون / آيباد'}</span>
                      <span className="tabular-nums text-[var(--accent)]">{summary.iosCount}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-[var(--bg-card)] px-3 py-2 border border-[var(--border-card)]">
                      <span>{isEn ? 'Computer' : 'كمبيوتر'}</span>
                      <span className="tabular-nums text-[var(--accent)]">
                        {summary.desktopCount}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 space-y-2">
                  <h3 className="text-xs font-extrabold flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Games Played' : 'الألعاب الأكثر تشغيلاً'}</span>
                  </h3>
                  <div className="space-y-2">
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
              </div>

              {/* 5. LAST 7 DAYS (SIMPLE LIST) */}
              {dailyRows.length > 0 && (
                <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 space-y-2">
                  <h3 className="text-xs font-extrabold flex items-center gap-1.5">
                    <Download className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Last 7 Days' : 'ملخص آخر الأيام'}</span>
                  </h3>
                  <div className="space-y-1.5">
                    {dailyRows.map((row) => {
                      const dayWeb = Math.max(0, row.visits - row.standaloneOpens);
                      return (
                        <div
                          key={row.date}
                          className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold tabular-nums"
                        >
                          <span dir="ltr" className="text-[var(--text-muted)]">
                            {row.date}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-[var(--secondary)]">
                              {isEn ? `App: ${row.standaloneOpens}` : `تطبيق: ${row.standaloneOpens}`}
                            </span>
                            <span className="text-[var(--accent)]">
                              {isEn ? `Web: ${dayWeb}` : `موقع: ${dayWeb}`}
                            </span>
                            <span className="text-emerald-500">
                              {isEn ? `Inst: ${row.installs}` : `تثبيت: ${row.installs}`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
