import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { checkPasscode, syncRegistrationsFile } from '@/lib/registrations';

export const dynamic = 'force-dynamic';

/* POST — a visitor registers (entered their name) */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 24) : '';

    if (!name) {
      return NextResponse.json({ ok: false, error: 'name required' }, { status: 400 });
    }

    const row = await db.registration.create({
      data: { name },
    });

    await syncRegistrationsFile();

    return NextResponse.json({ ok: true, id: row.id });
  } catch (err) {
    console.error('register POST failed', err);
    return NextResponse.json({ ok: false, error: 'server error' }, { status: 500 });
  }
}

/* PATCH — the quiz finished, save their path + badge */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const id = Number(body?.id);
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ ok: false, error: 'id required' }, { status: 400 });
    }

    const bool = (v: unknown) => v === true;
    const badgeTitle =
      typeof body?.badgeTitle === 'string' ? body.badgeTitle.slice(0, 60) : '';

    const row = await db.registration
      .update({
        where: { id },
        data: {
          knewBday: bool(body?.flags?.knewBday),
          idkDate: bool(body?.flags?.idkDate),
          jked: bool(body?.flags?.jked),
          giftYes: bool(body?.flags?.giftYes),
          redeemed: bool(body?.flags?.redeemed),
          badgeTitle,
          completed: true,
          completedAt: new Date(),
        },
      })
      .catch(() => null);

    if (!row) {
      return NextResponse.json({ ok: false, error: 'not found' }, { status: 404 });
    }

    await syncRegistrationsFile();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('register PATCH failed', err);
    return NextResponse.json({ ok: false, error: 'server error' }, { status: 500 });
  }
}

/* GET — boss mode: list everyone (passcode required) */
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key');

  if (!checkPasscode(key)) {
    return NextResponse.json({ ok: false, error: 'nope 💀' }, { status: 401 });
  }

  try {
    const rows = await db.registration.findMany({
      orderBy: { id: 'desc' },
      take: 500,
    });

    return NextResponse.json({
      ok: true,
      count: rows.length,
      completed: rows.filter((r) => r.completed).length,
      rows,
    });
  } catch (err) {
    console.error('register GET failed', err);
    return NextResponse.json({ ok: false, error: 'server error' }, { status: 500 });
  }
}
