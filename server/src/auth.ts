import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { Role, User } from '../../shared/types';
import { getDb, nowIso } from './db';

export const SESSION_COOKIE = 'mr_session';
const SESSION_DAYS = 14;

export interface SessionUser extends User {
  artisanProfileId?: number;
  artisanSlug?: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createSession(userId: number, res: Response): string {
  const db = getDb();
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(hashToken(token), userId, expires.toISOString());
  // Opportunistically clear expired sessions
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(nowIso());
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
  return token;
}

export function clearSession(req: Request, res: Response): void {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    getDb().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(String(token)));
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}

export function getSessionUser(req: Request): SessionUser | null {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token || typeof token !== 'string') return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.created_at as createdAt,
              ap.id as artisanProfileId, ap.slug as artisanSlug
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN artisan_profiles ap ON ap.user_id = u.id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(hashToken(token), nowIso()) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: row.role as Role,
    createdAt: String(row.createdAt),
    artisanProfileId: row.artisanProfileId ? Number(row.artisanProfileId) : undefined,
    artisanSlug: row.artisanSlug ? String(row.artisanSlug) : undefined,
  };
}

export function getUserById(id: number): SessionUser | null {
  const row = getDb()
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.created_at as createdAt,
              ap.id as artisanProfileId, ap.slug as artisanSlug
       FROM users u
       LEFT JOIN artisan_profiles ap ON ap.user_id = u.id
       WHERE u.id = ?`,
    )
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: row.role as Role,
    createdAt: String(row.createdAt),
    artisanProfileId: row.artisanProfileId ? Number(row.artisanProfileId) : undefined,
    artisanSlug: row.artisanSlug ? String(row.artisanSlug) : undefined,
  };
}

export function attachUser(req: Request, _res: Response, next: NextFunction): void {
  try {
    const user = getSessionUser(req);
    if (user) req.user = user;
  } catch {
    /* treat as anonymous */
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: { message: 'Please sign in to continue.' } });
    return;
  }
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: { message: 'Please sign in to continue.' } });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: { message: 'You do not have access to this area.' } });
      return;
    }
    next();
  };
}

export function requireArtisan(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: { message: 'Please sign in to continue.' } });
    return;
  }
  if (req.user.role !== 'artisan' || !req.user.artisanProfileId) {
    res.status(403).json({ error: { message: 'This area is for approved makers.' } });
    return;
  }
  next();
}

export function publicUser(user: SessionUser): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    artisanProfileId: user.artisanProfileId,
    artisanSlug: user.artisanSlug,
  };
}
