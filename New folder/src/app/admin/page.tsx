'use client';

import { useCallback, useState } from 'react';
import { Input } from '@/components/ui/input';
import { ChunkyButton } from '@/components/birthday/pieces';

type Row = {
  id: number;
  name: string;
  knewBday: boolean;
  idkDate: boolean;
  jked: boolean;
  giftYes: boolean;
  redeemed: boolean;
  badgeTitle: string;
  completed: boolean;
  createdAt: string;
  completedAt: string | null;
};

type Payload = {
  ok: boolean;
  count?: number;
  completed?: number;
  rows?: Row[];
  error?: string;
};

function fmtWhen(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminPage() {
  const [passcode, setPasscode] = useState('');
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (key: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/register?key=${encodeURIComponent(key)}`);
      const json = (await res.json()) as Payload;
      if (!res.ok || !json.ok) {
        setError(res.status === 401 ? 'wrong passcode 💀' : 'something broke, try again');
        setData(null);
      } else {
        setData(json);
      }
    } catch {
      setError('server not responding 💀');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;
    void load(passcode.trim());
  };

  const downloadJson = () => {
    if (!data?.rows) return;
    const blob = new Blob([JSON.stringify(data.rows, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'registrations.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const realFriends = (data?.rows ?? []).filter(
    (r) => r.completed && !r.idkDate && !r.jked && (r.giftYes || r.redeemed)
  ).length;
  const fakes = (data?.rows ?? []).filter((r) => r.completed && !r.knewBday).length;

  /* ---------- gate ---------- */
  if (!data) {
    return (
      <main className="bd-gradient relative flex min-h-screen flex-col items-center justify-center px-4">
        <div className="bd-sticker w-full max-w-md p-6 text-center sm:p-10">
          <div className="mb-2 text-6xl">🕵️</div>
          <h1 className="font-display text-3xl text-[#f2f4ff] sm:text-4xl">BOSS MODE</h1>
          <p className="mt-3 text-base font-bold text-[#f2f4ff]/70">
            who took the quiz. how they did. all of it 😏
          </p>
          <form onSubmit={submit} className="mt-6">
            <Input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value.slice(0, 40))}
              placeholder="passcode..."
              aria-label="passcode"
              className="h-14 rounded-2xl border-4 border-[#3d4677] bg-[#0e1122] text-center text-xl font-extrabold text-[#f2f4ff] placeholder:text-[#f2f4ff]/40 focus-visible:ring-[#a3ff12]/60"
            />
            <div className="mt-5">
              <ChunkyButton type="submit" disabled={!passcode.trim() || loading}>
                {loading ? 'checking...' : 'let me in 🔓'}
              </ChunkyButton>
            </div>
          </form>
          {error ? (
            <p className="mt-4 text-base font-extrabold text-[#ff6b6b]">{error}</p>
          ) : null}
          <p className="mt-6 text-xs font-bold text-[#f2f4ff]/40">
            (only the birthday legend knows this page)
          </p>
        </div>
      </main>
    );
  }

  /* ---------- dashboard ---------- */
  return (
    <main className="bd-gradient relative min-h-screen px-4 py-10">
      <div className="mx-auto w-full max-w-4xl">
        <div className="bd-sticker p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl text-[#f2f4ff] sm:text-4xl">
                🕵️ BOSS MODE
              </h1>
              <p className="mt-1 text-sm font-bold text-[#f2f4ff]/60">
                everyone who registered on ur birthday quiz
              </p>
            </div>
            <div className="flex gap-3">
              <ChunkyButton
                variant="cyan"
                className="px-5 py-2 text-base"
                onClick={() => void load(passcode.trim())}
              >
                refresh 🔄
              </ChunkyButton>
              <ChunkyButton
                variant="orange"
                className="px-5 py-2 text-base"
                onClick={downloadJson}
              >
                download file 📥
              </ChunkyButton>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border-4 border-[#a3ff12] bg-[#0e1122] p-3 text-center shadow-[4px_4px_0_#05070f]">
              <div className="font-display text-3xl text-[#f2f4ff]">{data.count}</div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#a3ff12]/80">
                registered
              </div>
            </div>
            <div className="rounded-2xl border-4 border-[#a3ff12] bg-[#0e1122] p-3 text-center shadow-[4px_4px_0_#05070f]">
              <div className="font-display text-3xl text-[#f2f4ff]">{realFriends}</div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#a3ff12]/80">
                real frnds
              </div>
            </div>
            <div className="rounded-2xl border-4 border-[#ff6b6b] bg-[#0e1122] p-3 text-center shadow-[4px_4px_0_#05070f]">
              <div className="font-display text-3xl text-[#f2f4ff]">{fakes}</div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#ff6b6b]/80">
                fakes 💀
              </div>
            </div>
          </div>

          {data.rows?.length ? (
            <div className="mt-6 overflow-x-auto rounded-2xl border-4 border-[#3d4677]">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-[#0e1122] text-[#a3ff12]">
                  <tr>
                    <th className="px-3 py-2.5 font-extrabold uppercase tracking-wider">#</th>
                    <th className="px-3 py-2.5 font-extrabold uppercase tracking-wider">name</th>
                    <th className="px-3 py-2.5 font-extrabold uppercase tracking-wider">badge</th>
                    <th className="px-3 py-2.5 font-extrabold uppercase tracking-wider">path</th>
                    <th className="px-3 py-2.5 font-extrabold uppercase tracking-wider">
                      registered
                    </th>
                    <th className="px-3 py-2.5 font-extrabold uppercase tracking-wider">
                      finished
                    </th>
                  </tr>
                </thead>
                <tbody className="text-[#f2f4ff]">
                  {data.rows.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t-2 border-[#3d4677]/60 odd:bg-[#141830] even:bg-[#12162b]"
                    >
                      <td className="px-3 py-2.5 font-bold text-[#f2f4ff]/50">{r.id}</td>
                      <td className="px-3 py-2.5 font-extrabold">{r.name}</td>
                      <td className="px-3 py-2.5 font-bold">
                        {r.completed ? (
                          r.badgeTitle || '—'
                        ) : (
                          <span className="text-[#ffd166]">⏳ still mid-quiz</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-[#f2f4ff]/70">
                        {[
                          r.knewBday ? 'knew bday ✓' : 'didn’t know 💀',
                          r.jked ? 'jk’d 😤' : '',
                          r.idkDate ? 'no date 😢' : '',
                          r.giftYes ? 'gift ✓' : '',
                          r.redeemed ? 'redeemed 💸' : '',
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </td>
                      <td className="px-3 py-2.5 text-[#f2f4ff]/60">{fmtWhen(r.createdAt)}</td>
                      <td className="px-3 py-2.5 text-[#f2f4ff]/60">
                        {r.completed ? fmtWhen(r.completedAt) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-8 text-center text-lg font-bold text-[#f2f4ff]/60">
              nobody registered yet 💀 go drop the link in ur DMs
            </p>
          )}

          <p className="mt-5 text-xs font-bold text-[#f2f4ff]/40">
            data lives in the DB + db/registrations.json • passcode changeable in .env
            (ADMIN_PASSCODE)
          </p>
        </div>
      </div>
    </main>
  );
}
