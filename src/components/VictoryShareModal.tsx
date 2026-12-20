import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Download, Share2, X } from 'lucide-react';
import { AppLanguage } from '../types/game';
import { getGameShareUrl, getShareableAppUrl } from '../utils/share';
import { soundFX } from '../utils/sound';
import { VictoryCardPayload, generateVictoryCardBlob } from '../utils/victoryCard';

interface VictoryShareModalProps {
  open: boolean;
  payload: VictoryCardPayload | null;
  language?: AppLanguage;
  soundEnabled?: boolean;
  onClose: () => void;
}

export const VictoryShareModal: React.FC<VictoryShareModalProps> = ({
  open,
  payload,
  language = 'ar',
  soundEnabled = true,
  onClose,
}) => {
  const isEn = language === 'en';
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!open || !payload) return;
    let active = true;
    let objectUrl = '';
    setBusy(true);
    setError('');
    setFeedback('');

    generateVictoryCardBlob({ ...payload, language })
      .then((nextBlob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(nextBlob);
        setBlob(nextBlob);
        setPreviewUrl(objectUrl);
        setBusy(false);
      })
      .catch(() => {
        if (!active) return;
        setError(isEn ? 'Could not render the card image' : 'تعذر إنشاء صورة البطاقة');
        setBusy(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setPreviewUrl('');
      setBlob(null);
    };
  }, [open, payload, language, isEn]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open || !payload || typeof document === 'undefined') return null;

  const fileName = 'jalsa-card.png';

  const handleDownload = () => {
    if (!previewUrl) return;
    soundFX.success(soundEnabled);
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setFeedback(isEn ? 'Saved to your device!' : 'تم حفظ البطاقة في جهازك!');
    window.setTimeout(() => setFeedback(''), 2500);
  };

  const handleShare = async () => {
    if (!blob) return;
    soundFX.tap(soundEnabled);
    const file = new File([blob], fileName, { type: 'image/png' });
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    const shareUrl = payload.gameId ? getGameShareUrl(payload.gameId) : getShareableAppUrl();
    const shareText = isEn
      ? `${payload.headline}\nPlay on Jalsa (offline):\n${shareUrl}`
      : `${payload.headline}\nالعبوها مع شلتكم على تطبيق جلسة بدون نت:\n${shareUrl}`;
    if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [file] }))) {
      try {
        await nav.share({
          files: [file],
          title: isEn ? 'Jalsa Result' : 'نتيجة جلسة',
          text: shareText,
        });
        soundFX.success(soundEnabled);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    handleDownload();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] flex flex-col rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 pt-4 pb-3 border-b border-[var(--border-card)]/60">
          <div className="text-start min-w-0">
            <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
              {isEn ? 'Victory Card' : 'بطاقة النتيجة'}
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              {isEn ? 'Save or share directly to Stories & WhatsApp' : 'احفظها أو شاركها مباشرة على ستوري وواتساب'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              onClose();
            }}
            aria-label={isEn ? 'Close' : 'إغلاق'}
            className="w-9 h-9 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 flex flex-col items-center justify-center gap-2.5">
          <div className="w-full max-w-[340px] rounded-2xl overflow-hidden border border-[var(--border-card)] bg-[#0E1324] aspect-[4/5] flex items-center justify-center shrink-0">
            {busy ? (
              <p className="text-xs font-bold text-white/75">
                {isEn ? 'Designing your card...' : 'جاري تصميم البطاقة...'}
              </p>
            ) : error ? (
              <p className="text-xs font-bold text-red-400 px-4 text-center">{error}</p>
            ) : previewUrl ? (
              <img
                src={previewUrl}
                alt={isEn ? 'Shareable Victory Card' : 'بطاقة النتيجة للمشاركة'}
                className="w-full h-full object-contain"
              />
            ) : null}
          </div>

          {feedback && (
            <p className="text-xs font-extrabold text-emerald-500 flex items-center justify-center gap-1.5 shrink-0">
              <Check className="w-4 h-4" />
              <span>{feedback}</span>
            </p>
          )}
        </div>

        <div className="shrink-0 grid grid-cols-2 gap-2.5 px-4 pt-3 pb-4 border-t border-[var(--border-card)]/60 bg-[var(--bg-card)]">
          <button
            type="button"
            disabled={busy || !blob}
            onClick={handleShare}
            className="btn-arcade min-h-[46px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-3 text-sm font-extrabold text-[var(--accent-fg)] disabled:opacity-45 cursor-pointer"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Share Card' : 'مشاركة البطاقة'}</span>
          </button>

          <button
            type="button"
            disabled={busy || !previewUrl}
            onClick={handleDownload}
            className="btn-arcade-soft min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-extrabold text-[var(--text-main)] disabled:opacity-45 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Save Image' : 'حفظ الصورة'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
