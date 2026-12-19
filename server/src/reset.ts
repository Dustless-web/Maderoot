import { resetAndSeed, seedIfEmpty } from './seed';
import { closeDb, getDb } from './db';

const keepUsers = process.argv.includes('--keep-users');

try {
  if (keepUsers) {
    const db = getDb();
    const userCount = Number((db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c);
    if (userCount > 0) {
      console.log(`Database already has ${userCount} user(s). --keep-users prevented a destructive reset. Run "npm run db:reset" to rebuild from scratch.`);
    } else {
      const seeded = seedIfEmpty();
      console.log('Seeded empty database:', seeded);
    }
  } else {
    const result = resetAndSeed();
    console.log('Database reset and seeded:', result);
  }
} catch (err) {
  console.error('Failed to reset database:', err);
  process.exitCode = 1;
} finally {
  closeDb();
}
