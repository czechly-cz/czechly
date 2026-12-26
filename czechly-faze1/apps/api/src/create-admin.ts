import * as argon2 from 'argon2';
import { db } from './db';

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) throw new Error('Nastavte ADMIN_EMAIL a ADMIN_PASSWORD (min. 12 znaků).');
  const passwordHash = await argon2.hash(password);
  await db.user.upsert({ where: { email }, update: { role: 'admin', passwordHash },
    create: { email, passwordHash, role: 'admin' } });
  await db.$disconnect();
}
main();
