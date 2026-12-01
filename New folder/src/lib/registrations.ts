import { promises as fs } from 'fs';
import path from 'path';
import { db } from '@/lib/db';

const REG_FILE_PATH = path.join(process.cwd(), 'db', 'registrations.json');

export type RegistrationRow = {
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

/** writes every registration from the DB into db/registrations.json */
export async function syncRegistrationsFile(): Promise<void> {
  const rows = await db.registration.findMany({
    orderBy: { id: 'desc' },
  });

  const data = rows.map((r) => ({
    id: r.id,
    name: r.name,
    knewBday: r.knewBday,
    idkDate: r.idkDate,
    jked: r.jked,
    giftYes: r.giftYes,
    redeemed: r.redeemed,
    badgeTitle: r.badgeTitle,
    completed: r.completed,
    createdAt: r.createdAt.toISOString(),
    completedAt: r.completedAt ? r.completedAt.toISOString() : null,
  }));

  await fs.mkdir(path.dirname(REG_FILE_PATH), { recursive: true });
  await fs.writeFile(REG_FILE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export function checkPasscode(key: string | null): boolean {
  const expected = process.env.ADMIN_PASSCODE || 'dec23';
  return typeof key === 'string' && key.length > 0 && key === expected;
}
