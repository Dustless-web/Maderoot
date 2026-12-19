import type { z } from 'zod';
import { HttpError } from './services';

export function parseWith<T extends z.ZodTypeAny>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'form';
      if (!fields[key]) fields[key] = issue.message;
    }
    const first = result.error.issues[0];
    const label = first && first.path.length ? `${first.path.join('.')}: ` : '';
    throw new HttpError(400, `${label}${first?.message ?? 'Please check the form.'}`, fields);
  }
  return result.data;
}

export function intParam(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export function boolParam(value: unknown): boolean {
  return value === '1' || value === 'true' || value === 'yes' || value === true;
}

export function strParam(value: unknown): string | undefined {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : undefined;
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}
