'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  ChunkyButton,
  Confetti,
  Countdown,
  FloatingDeco,
  MemeFrame,
  RunawayButton,
  TearRain,
} from '@/components/birthday/pieces';

/* ================= constants ================= */

type Stage =
  | 'intro'
  | 'name'
  | 'know'
  | 'quiz'
  | 'wallahi'
  | 'jk-fake'
  | 'nofake'
  | 'date'
  | 'date-idk'
  | 'gift'
  | 'real'
  | 'gift-fake'
  | 'quick'
  | 'finale';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const TARGET_MONTH = 11; // december
const TARGET_DAY = 23;
const BIRTH_YEAR_FOR_AGE = 2012; // turns 14 on dec 23, 2026

const DATE_ROASTS = [
  'NAH 😭 that is NOT it. try again.',
  'bro. 💀 it is in DECEMBER. de-cem-ber.',
  'it is the 23RD. of DECEMBER. TWENTY. THREE. 🤡',
  'i am literally losing faith in u rn 👀',
  'just... click things until something works 💀',
];

type Badge = { emoji: string; title: string; note: string };

type PathFlags = {
  knewBday: boolean;
  idkDate: boolean;
  jked: boolean;
  giftYes: boolean;
  redeemed: boolean;
};

function getBadge(f: PathFlags): Badge {
  if (!f.knewBday) {
    return {
      emoji: '💀',
      title: 'FAKE FRIEND (recovering)',
      note: 'didn’t even know my birthday was coming... tragic.',
    };
  }
  if (f.idkDate) {
    return {
      emoji: '😢',
      title: 'FRIEND (the sad way)',
      note: 'swore wallahi... then didn’t know the date. we became frnds in a sad way.',
    };
  }
  if (f.jked) {
    return {
      emoji: '😤',
      title: 'SWEARS UNDER PRESSURE',
      note: 'tried to JK a wallahi... bold move.',
    };
  }
  if (f.giftYes) {
    return {
      emoji: '🏆',
      title: 'CERTIFIED REAL FRIEND',
      note: 'knew the date AND volunteering gifts. elite behavior.',
    };
  }
  if (f.redeemed) {
    return {
      emoji: '💸',
      title: 'REAL FRIEND (pending payment)',
      note: 'said no at first... i saw that 👀',
    };
  }
  return { emoji: '🎂', title: 'FRIEND', note: 'u made it to the end. somehow.' };
}

function getBirthdayTarget(now: Date): Date {
  const target = new Date(now.getFullYear(), TARGET_MONTH, TARGET_DAY);
  const dayAfter = new Date(now.getFullYear(), TARGET_MONTH, TARGET_DAY + 1);
  if (now.getTime() >= dayAfter.getTime()) {
    return new Date(now.getFullYear() + 1, TARGET_MONTH, TARGET_DAY);
  }
  return target;
}

/* ================= finale ================= */

function FinaleScreen({
  name,
  badge,
  regId,
  flags,
}: {
  name: string;
  badge: Badge;
  regId: number | null;
  flags: PathFlags;
}) {
  // this screen only ever renders after user interaction (never during SSR),
  // so lazy initializers reading the clock are safe
  const [target] = useState(() => getBirthdayTarget(new Date()));
  const [isToday] = useState(() => {
    const n = new Date();
    return n.getMonth() === TARGET_MONTH && n.getDate() === TARGET_DAY;
  });
  const { toast } = useToast();

  // backend: save their final results once (only if they registered)
  const savedRef = useRef(false);
  useEffect(() => {
    if (!regId || savedRef.current) return;
    savedRef.current = true;
    fetch('/api/register', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: regId,
        flags,
        badgeTitle: `${badge.emoji} ${badge.title}`,
      }),
    }).catch(() => {});
  }, []);
  const year = target.getFullYear();
  const age = year - BIRTH_YEAR_FOR_AGE;
  const weekday = target.toLocaleDateString('en-US', { weekday: 'long' });

  const googleCal = () => {
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      `🎂 MY BIRTHDAY — i’m turning ${age}`
    )}&dates=${year}1223/${year}1224&details=${encodeURIComponent(
      'u officially know now. no excuses. bring gifts 🎁 (u got quizzed for this reminder. it was earned.)'
    )}`;
    window.open(url, '_blank', 'noopener');
  };

  const downloadIcs = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Bday Quiz//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:bday-quiz-${year}@dec23`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${year}1223`,
      `DTEND;VALUE=DATE:${year}1224`,
      'SUMMARY:🎂 MY BIRTHDAY (save the date!)',
      'DESCRIPTION:u officially know now. no excuses. bring gifts 🎁',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-birthday-dec23.ics';
    a.click();
    URL.revokeObjectURL(a.href);
    toast({
      title: 'downloaded 📥',
      description: 'open the file and it goes straight into ur calendar 🫡',
    });
  };

  const share = async () => {
    const data = {
      title: 'do u even know my birthday? 👀',
      text: 'i just got quizzed on my best friend’s birthday 💀 take the test:',
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: 'link copied 📋',
          description: 'now go make someone else prove their friendship 💀',
        });
      }
    } catch {
      /* user cancelled, no drama */
    }
  };

  return (
    <div className="bd-sticker p-6 text-center sm:p-10">
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#a3ff12] sm:text-sm">
        official announcement 📢
      </p>
      <h1 className="mt-2 font-display text-5xl leading-none text-[#f2f4ff] sm:text-7xl">
        MY BIRTHDAY 🎂
      </h1>
      <p className="mt-4 text-2xl font-extrabold text-[#f2f4ff] sm:text-3xl">
        DECEMBER 23 • {weekday.toUpperCase()}
      </p>
      <p className="mt-2 text-base font-bold text-[#f2f4ff]/70 sm:text-lg">
        yes {name}, THE birthday. the one u just got quizzed on 💀
      </p>

      {isToday ? (
        <div className="mt-8 rounded-3xl border-4 border-[#05070f] bg-[#a3ff12] p-6 shadow-[6px_6px_0_#05070f]">
          <p className="font-display text-4xl text-[#0b0d1a] sm:text-5xl">IT’S TODAYYYY 🥳</p>
          <p className="mt-2 text-lg font-extrabold text-[#0b0d1a]">where’s my gift 👀🎉</p>
        </div>
      ) : (
        <div className="mt-8">
          <p className="text-lg font-extrabold text-[#f2f4ff] sm:text-xl">
            time until i turn {age} 🥳
          </p>
          <Countdown target={target} />
        </div>
      )}

      <div className="mt-8 rounded-3xl border-4 border-dashed border-[#a3ff12]/40 p-4">
        <p className="text-sm font-extrabold uppercase tracking-widest text-[#a3ff12]/80">
          ur official friend status
        </p>
        <p className="mt-2 font-display text-3xl text-[#f2f4ff] sm:text-4xl">
          {badge.emoji} {badge.title}
        </p>
        <p className="mt-1 text-sm font-bold text-[#f2f4ff]/60">{badge.note}</p>
      </div>

      <p className="mt-8 text-base font-extrabold text-[#f2f4ff] sm:text-lg">
        now SAVE. THE. DATE. 📅{' '}
        <span className="font-bold text-[#f2f4ff]/60">(i’ve seen ur memory. it’s needed.)</span>
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <ChunkyButton variant="lime" onClick={googleCal}>
          google calendar 📅
        </ChunkyButton>
        <ChunkyButton variant="cyan" onClick={downloadIcs}>
          iphone / calendar 🍎
        </ChunkyButton>
        <ChunkyButton variant="orange" onClick={share}>
          share 🔗
        </ChunkyButton>
      </div>
      <p className="mt-5 text-xs font-bold text-[#f2f4ff]/50">
        no reminder after this = fake friend behavior. just saying 💀
      </p>
    </div>
  );
}

/* ================= main page ================= */

export default function Page() {
  const [stage, setStage] = useState<Stage>('intro');
  const [nameInput, setNameInput] = useState('');
  const [name, setName] = useState('');
  const [wallahiInput, setWallahiInput] = useState('');
  const [wallahiError, setWallahiError] = useState(false);
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [dateAttempts, setDateAttempts] = useState(0);
  const [dateWrong, setDateWrong] = useState(false);
  const [burst, setBurst] = useState(0);
  const [regId, setRegId] = useState<number | null>(null);
  const [flags, setFlags] = useState<PathFlags>({
    knewBday: false,
    idkDate: false,
    jked: false,
    giftYes: false,
    redeemed: false,
  });

  const { toast } = useToast();

  const submitName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean) return;
    setName(clean);
    setStage('know');
    // backend: register this visitor (fire-and-forget — quiz keeps working even if it fails)
    fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: clean }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && typeof data.id === 'number') setRegId(data.id);
      })
      .catch(() => {});
  };

  const submitWallahi = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = wallahiInput.trim().toLowerCase();
    if (normalized.includes('wallahi')) {
      setStage('date');
    } else {
      setWallahiError(true);
    }
  };

  const submitDate = () => {
    const m = month === '' ? null : Number(month);
    const d = Number(day);
    if (m === null || !d || d < 1 || d > 31) {
      toast({ title: 'pick a month AND a day pls 😭' });
      return;
    }
    if (m === TARGET_MONTH && d === TARGET_DAY) {
      setDateWrong(false);
      setBurst((b) => b + 1);
      setStage('gift');
    } else {
      setDateAttempts((a) => a + 1);
      setDateWrong(true);
    }
  };

  const badge = getBadge(flags);

  const screen = (() => {
    switch (stage) {
      case 'intro':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <div className="mx-auto mb-2 text-6xl sm:text-7xl">🎂</div>
            <h1 className="font-display text-4xl leading-tight text-[#f2f4ff] sm:text-6xl">
              yo. YO. you. 👋
            </h1>
            <p className="mt-4 text-lg font-bold text-[#f2f4ff] sm:text-xl">
              u got this link in ur DMs for a reason...
              <br />
              ur{' '}
              <span className="rounded-xl bg-[#a3ff12] px-2 py-0.5 text-[#0b0d1a]">
                someone i know
              </span>{' '}
              🤨
            </p>
            <p className="mt-3 text-sm font-semibold text-[#f2f4ff]/60">
              (if u don’t know me... just ignore this. but u won’t. keep going 👀)
            </p>
            <div className="mt-8">
              <ChunkyButton onClick={() => setStage('name')}>LET’S GO 🚀</ChunkyButton>
            </div>
          </div>
        );

      case 'name':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <h2 className="font-display text-3xl text-[#f2f4ff] sm:text-5xl">
              first things first 😏
            </h2>
            <p className="mt-4 text-lg font-bold text-[#f2f4ff] sm:text-xl">
              what’s ur name bro?
              <br />
              <span className="text-sm text-[#f2f4ff]/60">
                (be honest — i’ll know if ur lying 💀)
              </span>
            </p>
            <form onSubmit={submitName} className="mx-auto mt-6 max-w-sm">
              <Input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value.slice(0, 24))}
                placeholder="type it here..."
                aria-label="ur name"
                className="h-14 rounded-2xl border-4 border-[#3d4677] bg-[#0e1122] text-center text-xl font-extrabold text-[#f2f4ff] placeholder:text-[#f2f4ff]/40 focus-visible:ring-[#a3ff12]/60"
              />
              <div className="mt-5">
                <ChunkyButton type="submit" disabled={!nameInput.trim()}>
                  that’s me 😤
                </ChunkyButton>
              </div>
            </form>
            <p className="mt-4 text-xs font-bold text-[#f2f4ff]/50">
              ur name never leaves ur phone — it’s just here so the roasts hit harder 💀
            </p>
          </div>
        );

      case 'know':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <h2 className="font-display text-3xl text-[#f2f4ff] sm:text-5xl">
              {name}, how do i know u? 🤨
            </h2>
            <p className="mt-4 text-lg font-bold text-[#f2f4ff] sm:text-xl">
              u got this link in ur DM → so ur{' '}
              <span className="rounded-xl bg-[#a3ff12] px-2 py-0.5 text-[#0b0d1a]">
                someone i know
              </span>
              . RIGHT??
            </p>
            <div className="mt-7">
              <ChunkyButton
                variant="lime"
                className="bd-pulse-glow px-10 py-4 text-xl"
                onClick={() => setStage('quiz')}
              >
                yes, i know u 🤝
              </ChunkyButton>
            </div>
            <div className="mt-6">
              <RunawayButton />
            </div>
          </div>
        );

      case 'quiz':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <h2 className="font-display text-3xl text-[#f2f4ff] sm:text-5xl">
              ok {name}... pop quiz 📢
            </h2>
            <p className="mt-4 text-xl font-extrabold text-[#f2f4ff] sm:text-2xl">
              do u KNOW my birthday is coming??
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <ChunkyButton
                variant="lime"
                onClick={() => {
                  setFlags((f) => ({ ...f, knewBday: true }));
                  setStage('wallahi');
                }}
              >
                YES obviously 😏
              </ChunkyButton>
              <ChunkyButton variant="white" onClick={() => setStage('nofake')}>
                no... 💀
              </ChunkyButton>
            </div>
          </div>
        );

      case 'wallahi':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <MemeFrame
              src="/memes/wallahi.png"
              alt="SAY WALLAHI BRO meme"
              caption="bro said: SAY WALLAHI"
              wiggle
            />
            <h2 className="mt-6 font-display text-3xl text-[#f2f4ff] sm:text-4xl">
              oh u “know”? 👀 PROVE IT.
            </h2>
            <p className="mt-3 text-lg font-bold text-[#f2f4ff]">
              type <span className="rounded-xl bg-[#a3ff12] px-2 py-0.5 text-[#0b0d1a]">WALLAHI</span>{' '}
              right now. no takebacks 😤
            </p>
            <form onSubmit={submitWallahi} className="mx-auto mt-5 max-w-sm">
              <Input
                value={wallahiInput}
                onChange={(e) => {
                  setWallahiInput(e.target.value.slice(0, 40));
                  setWallahiError(false);
                }}
                placeholder="type wallahi..."
                aria-label="type wallahi"
                className="h-14 rounded-2xl border-4 border-[#3d4677] bg-[#0e1122] text-center text-xl font-extrabold text-[#f2f4ff] placeholder:text-[#f2f4ff]/40 focus-visible:ring-[#a3ff12]/60"
              />
              <div className="mt-4">
                <ChunkyButton type="submit" variant="cyan">
                  i swear ✋
                </ChunkyButton>
              </div>
            </form>
            {wallahiError ? (
              <p className="mt-3 text-base font-extrabold text-[#ff6b6b]">
                nah that’s not it 💀 W-A-L-L-A-H-I. even bro said so.
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setFlags((f) => ({ ...f, jked: true }));
                setStage('jk-fake');
              }}
              className="mt-4 text-sm font-bold text-[#f2f4ff]/50 underline underline-offset-4 hover:text-[#f2f4ff]"
            >
              jk 😈
            </button>
          </div>
        );

      case 'jk-fake':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <MemeFrame
              src="/memes/fake-friends.png"
              alt="FAKE FRIENDS meme"
              caption="FAKE FRIENDS 💀"
              rotate={2}
            />
            <h2 className="mt-6 font-display text-3xl text-[#f2f4ff] sm:text-4xl">
              U SWORE... THEN TOOK IT BACK??
            </h2>
            <p className="mt-3 text-lg font-bold text-[#f2f4ff]">
              {name}. WALLAHI is wallahi. there’s no “jk” in swearing 😭
            </p>
            <div className="mt-7">
              <ChunkyButton variant="cyan" onClick={() => setStage('date')}>
                ok fine, WALLAHI 🙄
              </ChunkyButton>
            </div>
          </div>
        );

      case 'nofake':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <MemeFrame
              src="/memes/fake-friends.png"
              alt="FAKE FRIENDS meme"
              caption="FAKE FRIENDS 💀"
              rotate={-2}
            />
            <h2 className="mt-6 font-display text-3xl text-[#f2f4ff] sm:text-4xl">FAKE FRND 💀</h2>
            <p className="mt-3 text-lg font-bold text-[#f2f4ff]">
              HOW do u not know my birthday is coming... and u call urself my friend 😭
            </p>
            <p className="mt-2 text-sm font-semibold text-[#f2f4ff]/60">
              it’s ok. i’m fine. totally fine.
            </p>
            <div className="mt-7">
              <ChunkyButton variant="cyan" onClick={() => setStage('date')}>
                continue... i guess
              </ChunkyButton>
            </div>
          </div>
        );

      case 'date':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <h2 className="font-display text-3xl text-[#f2f4ff] sm:text-5xl">
              so WHEN is it? 👀
            </h2>
            <p className="mt-4 text-lg font-bold text-[#f2f4ff] sm:text-xl">
              my birthday. month + day.
              <br />
              <span className="text-sm text-[#f2f4ff]/60">
                (no year needed, i’m not asking for a kidney 😭)
              </span>
            </p>
            <div className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
              <Select
                value={month}
                onValueChange={(v) => {
                  setMonth(v);
                  setDateWrong(false);
                }}
              >
                <SelectTrigger
                  aria-label="month"
                  className="h-14 w-full rounded-2xl border-4 border-[#3d4677] bg-[#0e1122] text-lg font-extrabold text-[#f2f4ff] shadow-[4px_4px_0_#05070f]"
                >
                  <SelectValue placeholder="month" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-4 border-[#05070f]">
                  {MONTHS.map((m, i) => (
                    <SelectItem key={m} value={String(i)} className="text-base font-bold">
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={day}
                onChange={(e) => {
                  setDay(e.target.value.replace(/\D/g, '').slice(0, 2));
                  setDateWrong(false);
                }}
                placeholder="day"
                inputMode="numeric"
                aria-label="day"
                className="h-14 w-full rounded-2xl border-4 border-[#3d4677] bg-[#0e1122] text-center text-xl font-extrabold text-[#f2f4ff] shadow-[4px_4px_0_#05070f] placeholder:text-[#f2f4ff]/40 sm:w-28 focus-visible:ring-[#a3ff12]/60"
              />
            </div>
            <motion.div
              animate={dateWrong ? { x: [0, -12, 12, -8, 8, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-6"
            >
              <ChunkyButton variant="orange" onClick={submitDate}>
                that’s my final answer 🎯
              </ChunkyButton>
            </motion.div>
            {dateWrong ? (
              <p className="mt-4 text-lg font-extrabold text-[#ff6b6b]">
                {DATE_ROASTS[Math.min(dateAttempts - 1, DATE_ROASTS.length - 1)]}
              </p>
            ) : null}
            <div className="mt-6">
              <ChunkyButton
                variant="white"
                className="px-5 py-2 text-base"
                onClick={() => {
                  setFlags((f) => ({ ...f, idkDate: true }));
                  setStage('date-idk');
                }}
              >
                ok i don’t know it 😔
              </ChunkyButton>
            </div>
          </div>
        );

      case 'date-idk':
        return (
          <div className="bd-sticker bd-sticker-sad p-6 text-center sm:p-10">
            <div
              className="relative mx-auto mb-2 w-fit text-6xl sm:text-7xl"
              aria-hidden="true"
            >
              <span>😢</span>
              <span className="bd-tear" style={{ left: '16%', animationDelay: '0s' }}>
                💧
              </span>
              <span className="bd-tear" style={{ left: '50%', animationDelay: '0.6s' }}>
                💧
              </span>
              <span className="bd-tear" style={{ left: '84%', animationDelay: '1.2s' }}>
                💧
              </span>
            </div>
            <p
              className="font-display text-2xl text-[#22e0ff] sm:text-3xl"
              aria-label="womp womp (sad violin)"
            >
              <span className="bd-womp">womp womp 🎻</span>
            </p>
            <h2 className="mt-3 font-display text-3xl text-[#f2f4ff] sm:text-5xl">
              it’s ok... it’s ok 😔
            </h2>
            <p className="mt-4 text-lg font-bold text-[#f2f4ff] sm:text-xl">
              i think u became frnds with me in a{' '}
              <span className="text-[#22e0ff]">SAD way</span> 💧
              <br />
              u swore wallahi and everything... then blanked on the date 😭
            </p>
            <p className="mt-2 text-sm font-semibold text-[#f2f4ff]/60">
              (we’re still frnds. it’s just... a sad way.)
            </p>
            <div className="mx-auto mt-6 max-w-sm rounded-2xl border-4 border-[#05070f] bg-[#22e0ff] p-4 shadow-[5px_5px_0_#05070f]">
              <p className="text-lg font-extrabold text-[#0b0d1a]">it’s DECEMBER 23 📌</p>
              <p className="mt-1 text-sm font-bold text-[#0b0d1a]/70">
                lock that in. no excuses now.
              </p>
            </div>
            <div className="mt-7">
              <ChunkyButton variant="cyan" onClick={() => setStage('gift')}>
                dec 23. locked in 🫡
              </ChunkyButton>
            </div>
          </div>
        );

      case 'gift':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#a3ff12]">
              correct 🎉 okok u passed...
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#f2f4ff] sm:text-5xl">
              now the REAL question {name} 😤
            </h2>
            <p className="mt-4 text-xl font-extrabold text-[#f2f4ff] sm:text-2xl">
              will u buy me a gift?
            </p>
            <p className="mt-2 text-sm font-semibold text-[#f2f4ff]/60">
              (be honest. this determines EVERYTHING.)
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <ChunkyButton
                variant="lime"
                onClick={() => {
                  setFlags((f) => ({ ...f, giftYes: true }));
                  setBurst((b) => b + 1);
                  setStage('real');
                }}
              >
                YES obviously 💯
              </ChunkyButton>
              <ChunkyButton variant="white" onClick={() => setStage('gift-fake')}>
                no 😐
              </ChunkyButton>
            </div>
          </div>
        );

      case 'real':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <MemeFrame
              src="/memes/real-friends.png"
              alt="REAL FRIENDS fist bump meme"
              caption="REAL FRIENDS 🤜🤛"
              wiggle
            />
            <h2 className="mt-6 font-display text-4xl text-[#f2f4ff] sm:text-5xl">MUUAAHH 😘</h2>
            <p className="mt-3 text-lg font-bold text-[#f2f4ff] sm:text-xl">
              {name}... ur the REAL frnd fr 💯
              <br />
              VIP list. front row. first slice of cake 🏆
            </p>
            <div className="mt-7">
              <ChunkyButton
                onClick={() => {
                  setBurst((b) => b + 1);
                  setStage('finale');
                }}
              >
                awe thanks 🫡
              </ChunkyButton>
            </div>
          </div>
        );

      case 'gift-fake':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <MemeFrame
              src="/memes/fake-friends.png"
              alt="FAKE FRIENDS meme"
              caption="FAKE FRIENDS 💀"
              rotate={2}
            />
            <h2 className="mt-6 font-display text-3xl text-[#f2f4ff] sm:text-4xl">
              WHHHYY U FAKKE FRND 😭
            </h2>
            <p className="mt-3 text-lg font-bold text-[#f2f4ff]">
              u knew the date. u swore wallahi. and THIS is my thanks??
            </p>
            <div className="mt-7">
              <ChunkyButton
                variant="orange"
                onClick={() => {
                  setFlags((f) => ({ ...f, redeemed: true }));
                  setStage('quick');
                }}
              >
                ok ok fine, i’ll buy 💸
              </ChunkyButton>
            </div>
          </div>
        );

      case 'quick':
        return (
          <div className="bd-sticker p-6 text-center sm:p-10">
            <MemeFrame
              src="/memes/make-it-quick.png"
              alt="YOU MAKE IT QUICK meme"
              caption="YOU MAKE IT QUICK 👀"
              wiggle
            />
            <h2 className="mt-6 font-display text-3xl text-[#f2f4ff] sm:text-4xl">
              GOOD 😤 and u heard the man
            </h2>
            <p className="mt-3 text-lg font-bold text-[#f2f4ff]">
              u make it QUICK. december is closer than u think 👀
            </p>
            <div className="mt-7">
              <ChunkyButton
                onClick={() => {
                  setBurst((b) => b + 1);
                  setStage('finale');
                }}
              >
                i’m on it sir 🫡
              </ChunkyButton>
            </div>
          </div>
        );

      case 'finale':
        return <FinaleScreen name={name} badge={badge} regId={regId} flags={flags} />;
    }
  })();

  return (
    <main className="bd-gradient relative flex min-h-screen flex-col">
      {stage === 'date-idk' ? <TearRain /> : <FloatingDeco />}
      {burst > 0 ? <Confetti key={burst} amount={230} /> : null}
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
        <AnimatePresence mode="wait">
          <motion.section
            key={stage}
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="w-full max-w-2xl"
          >
            {screen}
          </motion.section>
        </AnimatePresence>
      </div>
      <footer className="relative z-10 pb-5 pt-2 text-center text-xs font-extrabold text-[#f2f4ff]/50">
        made with 🎂 + ⚡ • dec 23, save the date
      </footer>
    </main>
  );
}
