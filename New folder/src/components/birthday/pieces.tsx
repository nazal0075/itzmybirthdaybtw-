'use client';

import { useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react';

/* ============ chunky sticker button ============ */

export type ChunkyVariant = 'lime' | 'cyan' | 'orange' | 'white';

const CHUNKY_VARIANTS: Record<ChunkyVariant, string> = {
  lime: 'bg-[#a3ff12] text-[#0b0d1a]',
  cyan: 'bg-[#22e0ff] text-[#0b0d1a]',
  orange: 'bg-[#ff7a1a] text-[#0b0d1a]',
  white: 'bg-[#f2f4ff] text-[#0b0d1a]',
};

export function ChunkyButton({
  variant = 'lime',
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ChunkyVariant }) {
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-4 border-[#05070f] px-7 py-3 text-lg font-extrabold shadow-[5px_5px_0_#05070f] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#05070f] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:pointer-events-none disabled:opacity-40 ${CHUNKY_VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

/* ============ sticker-framed meme ============ */

export function MemeFrame({
  src,
  alt,
  caption,
  maxWidth = 330,
  rotate = -2,
  wiggle = false,
}: {
  src: string;
  alt: string;
  caption?: string;
  maxWidth?: number;
  rotate?: number;
  wiggle?: boolean;
}) {
  return (
    <figure
      className={`bd-sticker mx-auto w-full p-3 ${wiggle ? 'bd-wiggle' : ''}`}
      style={{
        maxWidth,
        ...(wiggle ? {} : { transform: `rotate(${rotate}deg)` }),
      }}
    >
      <img
        src={src}
        alt={alt}
        className="w-full rounded-2xl border-2 border-[#05070f] object-cover"
      />
      {caption ? (
        <figcaption className="mt-2 text-center text-sm font-extrabold uppercase tracking-wide text-[#f2f4ff]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/* ============ the button that CANNOT be clicked ============ */

const DODGE_LINES = [
  'nice try 💀',
  'nope 😭',
  'the button said NO.',
  'bro. “yes i know u” is right there 😭',
  'this is getting embarrassing for u 👀',
  'the button has feelings. it said no 🫡',
  'ok NOW ur just doing it for fun 😤',
];

export function RunawayButton() {
  const [pos, setPos] = useState({ x: 50, y: 45 });
  const [dodges, setDodges] = useState(0);

  const dodge = useCallback(() => {
    setDodges((d) => d + 1);
    setPos({
      x: 14 + Math.random() * 72,
      y: 16 + Math.random() * 58,
    });
  }, []);

  const line =
    dodges === 0
      ? 'psst... try clicking “no” 👀'
      : DODGE_LINES[Math.min(dodges - 1, DODGE_LINES.length - 1)];

  const scale = Math.max(0.55, 1 - dodges * 0.045);

  return (
    <div className="w-full">
      <div className="relative h-44 w-full rounded-3xl border-4 border-dashed border-[#a3ff12]/30 bg-[#0e1122]/60 sm:h-48">
        <button
          type="button"
          aria-label="no, i don’t know you (this button will run away from you)"
          onPointerEnter={dodge}
          onPointerDown={(e) => {
            e.preventDefault();
            dodge();
          }}
          onClick={(e) => {
            e.preventDefault();
            dodge();
          }}
          onFocus={dodge}
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            transform: `translate(-50%, -50%) scale(${scale})`,
          }}
          className="absolute whitespace-nowrap rounded-full border-4 border-[#05070f] bg-[#f2f4ff] px-6 py-3 text-lg font-extrabold text-[#0b0d1a] shadow-[4px_4px_0_#05070f] transition-all duration-200"
        >
          no i don’t know u 🤨
        </button>
      </div>
      <p aria-live="polite" className="mt-3 text-center text-base font-bold text-[#f2f4ff]/80">
        {line}
      </p>
    </div>
  );
}

/* ============ floating background emojis ============ */

const DECO_EMOJIS = ['⚡', '🎮', '🎂', '🎉', '⭐', '🏀', '🍕', '💰'];

type DecoItem = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  emoji: string;
};

export function FloatingDeco() {
  const [items, setItems] = useState<DecoItem[] | null>(null);

  useEffect(() => {
    // deferred to after first paint so the emojis are purely client-side (no hydration diff)
    const raf = requestAnimationFrame(() => {
      setItems(
        Array.from({ length: 16 }, (_, i) => ({
          left: 2 + Math.random() * 94,
          size: 22 + Math.random() * 26,
          duration: 14 + Math.random() * 16,
          delay: -Math.random() * 24,
          emoji: DECO_EMOJIS[i % DECO_EMOJIS.length],
        }))
      );
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!items) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className="bd-deco"
          style={{
            left: `${it.left}%`,
            fontSize: it.size,
            animationDuration: `${it.duration}s`,
            animationDelay: `${it.delay}s`,
          }}
        >
          {it.emoji}
        </span>
      ))}
    </div>
  );
}

/* ============ tear rain (the sad way) ============ */

type RainItem = {
  left: number;
  size: number;
  duration: number;
  delay: number;
};

export function TearRain({ count = 20 }: { count?: number }) {
  const [items, setItems] = useState<RainItem[] | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setItems(
        Array.from({ length: count }, () => ({
          left: Math.random() * 96,
          size: 15 + Math.random() * 22,
          duration: 3.2 + Math.random() * 4.2,
          delay: -Math.random() * 7,
        }))
      );
    });
    return () => cancelAnimationFrame(raf);
  }, [count]);

  if (!items) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className="bd-rain"
          style={{
            left: `${it.left}%`,
            fontSize: it.size,
            animationDuration: `${it.duration}s`,
            animationDelay: `${it.delay}s`,
          }}
        >
          💧
        </span>
      ))}
    </div>
  );
}

/* ============ confetti ============ */

type ConfettiParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vrot: number;
  shape: 'rect' | 'circle';
};

const CONFETTI_COLORS = ['#a3ff12', '#22e0ff', '#ff7a1a', '#ffd166', '#8b5cf6', '#f2f4ff'];

export function Confetti({ amount = 220 }: { amount?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = () => window.innerWidth;
    const h = () => window.innerHeight;

    const resize = () => {
      canvas.width = w() * dpr;
      canvas.height = h() * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: ConfettiParticle[] = Array.from({ length: amount }, () => ({
      x: Math.random() * w(),
      y: -20 - Math.random() * h() * 0.5,
      vx: (Math.random() - 0.5) * 2.4,
      vy: 2 + Math.random() * 3.6,
      size: 6 + Math.random() * 8,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.3,
      shape: Math.random() < 0.55 ? 'rect' : 'circle',
    }));

    const tick = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w(), h());
      let alive = false;
      for (const p of particles) {
        if (p.y > h() + 30) continue;
        alive = true;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.6;
        p.y += p.vy;
        p.vy += 0.045;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (alive) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w(), h());
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [amount]);

  return (
    <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50" />
  );
}

/* ============ live countdown ============ */

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const raf = requestAnimationFrame(tick);
    const id = setInterval(tick, intervalMs);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, [intervalMs]);
  return now;
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function Countdown({ target }: { target: Date }) {
  const now = useNow(1000);

  const diff = now ? Math.max(0, target.getTime() - now.getTime()) : 0;

  const cards = [
    { label: 'days', value: now ? String(Math.floor(diff / 86400000)) : '––' },
    { label: 'hours', value: now ? pad(Math.floor(diff / 3600000) % 24) : '––' },
    { label: 'mins', value: now ? pad(Math.floor(diff / 60000) % 60) : '––' },
    { label: 'secs', value: now ? pad(Math.floor(diff / 1000) % 60) : '––' },
  ];

  return (
    <div
      className="mx-auto mt-4 grid max-w-lg grid-cols-4 gap-2 sm:gap-4"
      role="timer"
      aria-label="countdown to the birthday"
    >
      {cards.map((c) => (
        <div key={c.label} className="rounded-2xl border-4 border-[#a3ff12] bg-[#0e1122] p-2 shadow-[4px_4px_0_#05070f] sm:p-3">
          <div className="font-display text-3xl leading-none text-[#f2f4ff] sm:text-5xl">
            {c.value}
          </div>
          <div className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#a3ff12]/80 sm:text-xs sm:tracking-widest">
            {c.label}
          </div>
        </div>
      ))}
    </div>
  );
}
