import { AppLanguage, GameId, MatchPlayerRecord } from '../types/game';

export interface VictoryCardPayload {
  gameId?: GameId;
  gameTitle: string;
  headline: string;
  subtitle?: string;
  groupName?: string;
  players: MatchPlayerRecord[];
  playedAt?: number;
  language?: AppLanguage;
}

function readThemeVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

function hexToRgb(color: string): { r: number; g: number; b: number } | null {
  const c = color.trim();
  if (!c.startsWith('#')) return null;
  const clean = c.slice(1);
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function hexToRgba(color: string, alpha: number): string {
  const rgb = hexToRgb(color);
  if (!rgb) return color;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

function mixWithBlack(color: string, factor: number): string {
  const rgb = hexToRgb(color);
  if (!rgb) return '#0A0E1C';
  const r = Math.round(rgb.r * factor);
  const g = Math.round(rgb.g * factor);
  const b = Math.round(rgb.b * factor);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

/** Draw the exact signature Jalsa geometric Arabic logo from /public/icon.svg */
function drawJalsaLogoBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  accent: string,
  secondary: string
) {
  const x = cx - size / 2;
  const y = cy - size / 2;
  const scale = size / 512;

  ctx.save();
  // Soft glow behind badge
  ctx.shadowColor = hexToRgba(accent, 0.5);
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 10;

  drawRoundedRect(ctx, x, y, size, size, size * 0.24);
  const badgeGrad = ctx.createLinearGradient(x, y, x + size, y + size);
  badgeGrad.addColorStop(0, accent);
  badgeGrad.addColorStop(1, secondary);
  ctx.fillStyle = badgeGrad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Inner glass rim
  drawRoundedRect(ctx, x + 2, y + 2, size - 4, size - 4, size * 0.23);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Exact vector paths from /public/icon.svg scaled cleanly
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Main baseline
  ctx.lineWidth = 28;
  ctx.stroke(new Path2D('M168 292H392'));
  // Jeem curve
  ctx.stroke(new Path2D('M332 238C346 220 374 220 392 240L404 256C386 274 358 292 330 292'));
  // Lam stem
  ctx.stroke(new Path2D('M300 162V292'));
  // Seen teeth
  ctx.lineWidth = 24;
  ctx.stroke(new Path2D('M262 254V292M230 254V292M198 254V292'));
  // Ta marbuta circle
  ctx.lineWidth = 25;
  ctx.beginPath();
  ctx.arc(144, 264, 28, 0, Math.PI * 2);
  ctx.stroke();
  // Dots above ta marbuta
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(128, 202, 13, 0, Math.PI * 2);
  ctx.arc(160, 202, 13, 0, Math.PI * 2);
  ctx.fill();

  // Signature golden-coral dot below jeem
  const dotGrad = ctx.createLinearGradient(348, 326, 388, 366);
  dotGrad.addColorStop(0, '#FDE68A');
  dotGrad.addColorStop(1, '#FF5E3A');
  ctx.beginPath();
  ctx.arc(368, 346, 22, 0, Math.PI * 2);
  ctx.fillStyle = dotGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.restore();
}

function drawCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const w = size;
  const h = size * 0.68;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(251,191,36,0.55)';
  ctx.shadowBlur = 18;

  const gold = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  gold.addColorStop(0, '#FEF08A');
  gold.addColorStop(0.5, '#FBBF24');
  gold.addColorStop(1, '#D97706');
  ctx.fillStyle = gold;

  ctx.beginPath();
  ctx.moveTo(-w * 0.45, h * 0.36);
  ctx.lineTo(-w * 0.52, -h * 0.24);
  ctx.lineTo(-w * 0.2, h * 0.05);
  ctx.lineTo(0, -h * 0.42);
  ctx.lineTo(w * 0.2, h * 0.05);
  ctx.lineTo(w * 0.52, -h * 0.24);
  ctx.lineTo(w * 0.45, h * 0.36);
  ctx.closePath();
  ctx.fill();

  drawRoundedRect(ctx, -w * 0.46, h * 0.42, w * 0.92, h * 0.14, 6);
  ctx.fill();
  ctx.restore();
}

async function ensureCanvasFontsLoaded() {
  if (typeof document === 'undefined' || !document.fonts) return;
  const arSample = 'جلسة الفائز نتيجة الجولة المافيا نقطة 0123456789';
  const enSample = 'Jalsa Winner Match Result 0123456789';
  try {
    await Promise.allSettled([
      document.fonts.load('700 48px "Readex Pro"', arSample),
      document.fonts.load('600 32px "Readex Pro"', arSample),
      document.fonts.load('500 24px "Readex Pro"', arSample),
      document.fonts.load('400 22px "Readex Pro"', arSample),
      document.fonts.load('700 48px "Readex Pro"', enSample),
      document.fonts.load('700 32px "IBM Plex Sans Arabic"', arSample),
      document.fonts.load('500 24px "IBM Plex Sans Arabic"', arSample),
    ]);
    await document.fonts.ready;
  } catch {
    // Fallback quietly if font loading API fails on older webviews
  }
}

export async function generateVictoryCardBlob(payload: VictoryCardPayload): Promise<Blob> {
  await ensureCanvasFontsLoaded();

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const isEn = payload.language === 'en';
  ctx.direction = isEn ? 'ltr' : 'rtl';
  const displayFont = '"Readex Pro", "IBM Plex Sans Arabic", sans-serif';
  const bodyFont = '"IBM Plex Sans Arabic", "Readex Pro", sans-serif';

  const accent = readThemeVar('--accent', '#4F46E5');
  const secondary = readThemeVar('--secondary', '#FF5E3A');

  // Deep obsidian theme-tinted poster background
  const bg = ctx.createLinearGradient(0, 0, width * 0.4, height);
  bg.addColorStop(0, mixWithBlack(accent, 0.2));
  bg.addColorStop(0.45, '#0D1224');
  bg.addColorStop(1, '#060812');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Ambient studio spotlights
  const topGlow = ctx.createRadialGradient(width / 2, 160, 20, width / 2, 220, 620);
  topGlow.addColorStop(0, hexToRgba(accent, 0.36));
  topGlow.addColorStop(0.55, hexToRgba(accent, 0.08));
  topGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  const sideGlow = ctx.createRadialGradient(width * 0.85, height * 0.72, 20, width * 0.85, height * 0.72, 520);
  sideGlow.addColorStop(0, hexToRgba(secondary, 0.26));
  sideGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sideGlow;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative circular arc behind podium
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(width / 2, 240, 340, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.beginPath();
  ctx.arc(width / 2, 240, 460, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Elegant poster border with inner gold-tinted highlight at top
  drawRoundedRect(ctx, 44, 44, width - 88, height - 88, 52);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const topLine = ctx.createLinearGradient(220, 44, width - 220, 44);
  topLine.addColorStop(0, 'rgba(251,191,36,0)');
  topLine.addColorStop(0.5, 'rgba(251,191,36,0.85)');
  topLine.addColorStop(1, 'rgba(251,191,36,0)');
  ctx.fillStyle = topLine;
  ctx.fillRect(220, 43, width - 440, 4);

  // 1) Centered REAL Jalsa Logo + Wordmark
  drawJalsaLogoBadge(ctx, width / 2, 128, 108, accent, secondary);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 34px ${displayFont}`;
  ctx.fillText(isEn ? 'Jalsa' : 'جلسة', width / 2, 214);

  // 2) Game badge pill
  ctx.font = `600 21px ${bodyFont}`;
  const gameText = payload.groupName
    ? `${payload.gameTitle}  ·  ${payload.groupName}`
    : payload.gameTitle;
  const trimmedGame = truncateText(ctx, gameText, 760);
  const gPillW = Math.min(820, ctx.measureText(trimmedGame).width + 64);
  const gPillH = 44;
  const gPillX = (width - gPillW) / 2;
  const gPillY = 248;
  drawRoundedRect(ctx, gPillX, gPillY, gPillW, gPillH, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accent, 0.55);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(trimmedGame, width / 2, gPillY + gPillH / 2 + 1);

  // 3) Winner Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 50px ${displayFont}`;
  ctx.fillText(truncateText(ctx, payload.headline, width - 140), width / 2, 348);

  if (payload.subtitle) {
    ctx.fillStyle = '#FBBF24';
    ctx.font = `600 23px ${bodyFont}`;
    ctx.fillText(truncateText(ctx, payload.subtitle, width - 160), width / 2, 398);
  }

  // Sort players by round score then total score
  const sorted = [...payload.players].sort((a, b) => {
    const diff = b.roundScore - a.roundScore;
    if (diff !== 0) return diff;
    return (b.totalScore ?? 0) - (a.totalScore ?? 0);
  });

  // Helper to format score text cleanly
  const formatScore = (score: number) =>
    isEn ? `${score > 0 ? `+${score}` : '0'} pts` : score > 0 ? `+${score} نقطة` : '0 نقطة';

  // 4) Visual Top-3 Podium Stage (when 2+ players exist)
  const usePodium = sorted.length >= 2;
  let listStartY = payload.subtitle ? 470 : 440;

  if (usePodium) {
    const podiumBaseY = 824;
    const pSlots: {
      player: MatchPlayerRecord;
      rank: number;
      cx: number;
      pedW: number;
      pedH: number;
      color: string;
    }[] = [];

    const first = sorted[0];
    const second = sorted[1];
    const third = sorted[2];

    if (second) {
      pSlots.push({
        player: second,
        rank: 2,
        cx: isEn ? 260 : width - 260,
        pedW: 244,
        pedH: 222,
        color: '#94A3B8',
      });
    }
    pSlots.push({
      player: first,
      rank: 1,
      cx: width / 2,
      pedW: 274,
      pedH: 262,
      color: '#FBBF24',
    });
    if (third) {
      pSlots.push({
        player: third,
        rank: 3,
        cx: isEn ? width - 260 : 260,
        pedW: 244,
        pedH: 196,
        color: '#D97706',
      });
    }

    // Ground reflection bar
    const floorGrad = ctx.createLinearGradient(100, podiumBaseY, width - 100, podiumBaseY);
    floorGrad.addColorStop(0, 'rgba(255,255,255,0)');
    floorGrad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    floorGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(100, podiumBaseY, width - 200, 3);

    pSlots.forEach((slot) => {
      const px = slot.cx - slot.pedW / 2;
      const py = podiumBaseY - slot.pedH;
      const isWinnerSlot = slot.rank === 1 && slot.player.roundScore > 0;

      // Pedestal body
      const pedGrad = ctx.createLinearGradient(px, py, px, podiumBaseY);
      if (isWinnerSlot) {
        pedGrad.addColorStop(0, 'rgba(251,191,36,0.26)');
        pedGrad.addColorStop(1, 'rgba(251,191,36,0.06)');
      } else {
        pedGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
        pedGrad.addColorStop(1, 'rgba(255,255,255,0.03)');
      }
      drawRoundedRect(ctx, px, py, slot.pedW, slot.pedH, 26);
      ctx.fillStyle = pedGrad;
      ctx.fill();
      ctx.strokeStyle = isWinnerSlot ? 'rgba(251,191,36,0.65)' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = isWinnerSlot ? 3 : 2;
      ctx.stroke();

      // Clip interior content to pedestal so nothing can ever bleed out
      ctx.save();
      drawRoundedRect(ctx, px + 2, py + 2, slot.pedW - 4, slot.pedH - 4, 24);
      ctx.clip();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Rank numeral inside pedestal (generous clearance below hovering avatar)
      const rankNum = sorted.findIndex((item) => item.roundScore === slot.player.roundScore) + 1;
      const rankY = py + (slot.rank === 1 ? 52 : 46);
      ctx.fillStyle = slot.color;
      ctx.font = `700 ${slot.rank === 1 ? 28 : 24}px ${displayFont}`;
      ctx.fillText(String(rankNum), slot.cx, rankY);

      // Player name (guaranteed clear gap above score pill and below rank numeral)
      const nameY = slot.rank === 1 ? py + 104 : slot.rank === 2 ? py + 102 : py + 96;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${slot.rank === 1 ? 28 : 24}px ${displayFont}`;
      ctx.fillText(truncateText(ctx, slot.player.name, slot.pedW - 28), slot.cx, nameY);

      // Optional short note/role cleanly positioned on #1 pedestal only
      if (slot.player.note && slot.rank === 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.font = `500 18px ${bodyFont}`;
        ctx.fillText(truncateText(ctx, slot.player.note, slot.pedW - 30), slot.cx, py + 148);
      }

      // Score pill anchored at uniform height near bottom of every pedestal
      const scoreText = formatScore(slot.player.roundScore);
      ctx.font = `700 ${slot.rank === 1 ? 22 : 19}px ${displayFont}`;
      const scorePillW = Math.min(slot.pedW - 36, Math.max(122, ctx.measureText(scoreText).width + 36));
      const scorePillH = slot.rank === 1 ? 42 : 38;
      const scorePillX = slot.cx - scorePillW / 2;
      const scorePillY = podiumBaseY - 26 - scorePillH;

      drawRoundedRect(ctx, scorePillX, scorePillY, scorePillW, scorePillH, scorePillH / 2);
      ctx.fillStyle = isWinnerSlot ? 'rgba(251,191,36,0.22)' : 'rgba(255,255,255,0.09)';
      ctx.fill();
      ctx.strokeStyle = isWinnerSlot ? 'rgba(251,191,36,0.55)' : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = isWinnerSlot ? '#FEF08A' : 'rgba(255,255,255,0.92)';
      ctx.fillText(scoreText, slot.cx, scorePillY + scorePillH / 2 + 1);

      ctx.restore();

      // Avatar hovering above pedestal (drawn after clip so it floats cleanly)
      const avR = slot.rank === 1 ? 44 : 36;
      const avY = py - avR + 12;
      ctx.save();
      ctx.shadowColor = hexToRgba(slot.player.accent || accent, 0.5);
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(slot.cx, avY, avR, 0, Math.PI * 2);
      ctx.fillStyle = slot.player.accent || accent;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(slot.cx, avY, avR, 0, Math.PI * 2);
      ctx.strokeStyle = slot.color;
      ctx.lineWidth = slot.rank === 1 ? 5 : 3.5;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${slot.rank === 1 ? 38 : 30}px ${displayFont}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((Array.from(slot.player.name || '?')[0] || '?').toUpperCase(), slot.cx, avY + 2);

      // Crown above #1 winner
      if (isWinnerSlot) {
        drawCrown(ctx, slot.cx, avY - avR - 22, 58);
      }
    });

    listStartY = podiumBaseY + 34;
  }

  // 5) Remaining Players List (up to 4 clean rows below podium, or up to 6 if single player)
  const remaining = usePodium ? sorted.slice(3, 7) : sorted.slice(0, 6);
  const hiddenCount = Math.max(0, sorted.length - (usePodium ? 7 : 6));

  if (remaining.length > 0) {
    const panelX = 86;
    const panelW = width - panelX * 2;
    const rowH = 68;
    const rowGap = 10;

    remaining.forEach((p, i) => {
      const ry = listStartY + i * (rowH + rowGap);
      drawRoundedRect(ctx, panelX, ry, panelW, rowH, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Clip interior so nothing can ever bleed outside the row border
      ctx.save();
      drawRoundedRect(ctx, panelX + 2, ry + 2, panelW - 4, rowH - 4, 18);
      ctx.clip();

      const rankNum = sorted.findIndex((item) => item.roundScore === p.roundScore) + 1;
      const midY = ry + rowH / 2;

      // Rank badge
      const badgeSize = 38;
      const badgeX = isEn ? panelX + 18 : panelX + panelW - 18 - badgeSize;
      const badgeY = ry + (rowH - badgeSize) / 2;
      drawRoundedRect(ctx, badgeX, badgeY, badgeSize, badgeSize, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#E2E8F0';
      ctx.font = `700 19px ${displayFont}`;
      ctx.fillText(String(rankNum), badgeX + badgeSize / 2, midY + 1);

      // Player color dot
      const dotR = 18;
      const dotCx = isEn ? badgeX + badgeSize + 28 : badgeX - 28;
      ctx.beginPath();
      ctx.arc(dotCx, midY, dotR, 0, Math.PI * 2);
      ctx.fillStyle = p.accent || accent;
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 17px ${displayFont}`;
      ctx.fillText((Array.from(p.name || '?')[0] || '?').toUpperCase(), dotCx, midY + 1);

      // Score text anchored with measureText + textAlign='center' to prevent RTL Canvas overflow bugs
      const scoreText = formatScore(p.roundScore);
      ctx.font = `700 21px ${displayFont}`;
      const scoreW = ctx.measureText(scoreText).width;
      const scoreEdgePad = 24;
      const scoreCx = isEn
        ? panelX + panelW - scoreEdgePad - scoreW / 2
        : panelX + scoreEdgePad + scoreW / 2;

      ctx.fillStyle = p.roundScore > 0 ? '#FBBF24' : 'rgba(255,255,255,0.68)';
      ctx.fillText(scoreText, scoreCx, midY + 1);

      // Player name + note anchored with measureText + textAlign='center' inside remaining safe width
      const nameGap = 16;
      const nameStart = isEn ? dotCx + dotR + nameGap : dotCx - dotR - nameGap;
      const scoreInnerEdge = isEn
        ? panelX + panelW - scoreEdgePad - scoreW - 18
        : panelX + scoreEdgePad + scoreW + 18;
      const maxLabelW = Math.max(80, Math.abs(nameStart - scoreInnerEdge));

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 23px ${bodyFont}`;
      const label = p.note ? `${p.name} · ${p.note}` : p.name;
      const trimmedLabel = truncateText(ctx, label, maxLabelW);
      const labelW = ctx.measureText(trimmedLabel).width;
      const labelCx = isEn ? nameStart + labelW / 2 : nameStart - labelW / 2;
      ctx.fillText(trimmedLabel, labelCx, midY + 1);

      ctx.restore();
    });

    if (hiddenCount > 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.font = `500 20px ${bodyFont}`;
      ctx.fillText(
        isEn ? `+ ${hiddenCount} more players` : `+ ${hiddenCount} لاعبين آخرين`,
        width / 2,
        listStartY + remaining.length * (rowH + rowGap) + 18
      );
    }
  }

  // 6) Ultra-clean minimal footer (NO URL, NO filename!)
  const dateStr = new Date(payload.playedAt ?? Date.now()).toLocaleDateString(
    isEn ? 'en-US' : 'ar-EG',
    { year: 'numeric', month: 'short', day: 'numeric' }
  );

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(160, height - 132);
  ctx.lineTo(width - 160, height - 132);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = `600 22px ${displayFont}`;
  ctx.fillText(
    isEn ? 'Jalsa · Offline Party Games' : 'تطبيق جلسة · ألعاب الجماعة بدون نت',
    width / 2,
    height - 96
  );

  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = `500 18px ${bodyFont}`;
  ctx.fillText(dateStr, width / 2, height - 66);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to export victory card image'));
      },
      'image/png',
      0.95
    );
  });
}
