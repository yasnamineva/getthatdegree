// Small typed validators for request bodies. Unknown keys are refused, so a
// typo or an attempt to set a protected field never passes silently.

import { ApiError } from "./errors";

export type Validator<T> = (value: unknown, path: string) => T;
export type Infer<V> = V extends Validator<infer T> ? T : never;

const fail = (path: string, why: string): never => {
  throw new ApiError("invalid", `${path || "body"}: ${why}`);
};

export const str =
  ({ min = 1, max = 200, pattern }: { min?: number; max?: number; pattern?: RegExp } = {}): Validator<string> =>
  (v, path) => {
    if (typeof v !== "string") return fail(path, "must be text");
    const s = v.trim();
    if (s.length < min) return fail(path, min === 1 ? "is required" : `needs at least ${min} characters`);
    if (s.length > max) return fail(path, `can be at most ${max} characters`);
    if (pattern && !pattern.test(s)) return fail(path, "has the wrong format");
    return s;
  };

export const num =
  ({ min = -Infinity, max = Infinity, int = false }: { min?: number; max?: number; int?: boolean } = {}): Validator<number> =>
  (v, path) => {
    if (typeof v !== "number" || !Number.isFinite(v)) return fail(path, "must be a number");
    if (int && !Number.isInteger(v)) return fail(path, "must be a whole number");
    if (v < min || v > max) return fail(path, `must be between ${min} and ${max}`);
    return v;
  };

export const bool: Validator<boolean> = (v, path) => (typeof v === "boolean" ? v : fail(path, "must be true or false"));

export const oneOf =
  <const T extends readonly (string | number)[]>(...values: T): Validator<T[number]> =>
  (v, path) =>
    values.includes(v as T[number]) ? (v as T[number]) : fail(path, `must be one of ${values.join(", ")}`);

export const list =
  <T>(item: Validator<T>, { min = 0, max = 100 }: { min?: number; max?: number } = {}): Validator<T[]> =>
  (v, path) => {
    if (!Array.isArray(v)) return fail(path, "must be a list");
    if (v.length < min || v.length > max) return fail(path, `must have ${min} to ${max} items`);
    return v.map((x, i) => item(x, `${path}[${i}]`));
  };

export const nullable =
  <T>(inner: Validator<T>): Validator<T | null> =>
  (v, path) =>
    v === null ? null : inner(v, path);

export const optional =
  <T>(inner: Validator<T>): Validator<T | undefined> =>
  (v, path) =>
    v === undefined ? undefined : inner(v, path);

type Shape = Record<string, Validator<unknown>>;
type OptionalKeys<S extends Shape> = { [K in keyof S]: undefined extends Infer<S[K]> ? K : never }[keyof S];
type Obj<S extends Shape> = { [K in Exclude<keyof S, OptionalKeys<S>>]: Infer<S[K]> } & { [K in OptionalKeys<S>]?: Infer<S[K]> };

export const obj =
  <S extends Shape>(shape: S): Validator<Obj<S>> =>
  (v, path) => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return fail(path, "must be an object");
    const input = v as Record<string, unknown>;
    for (const key of Object.keys(input)) if (!Object.hasOwn(shape, key)) fail(path ? `${path}.${key}` : key, "isn't a known field");
    const out: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(shape)) {
      const parsed = check(input[key], path ? `${path}.${key}` : key);
      if (parsed !== undefined) out[key] = parsed;
    }
    return out as Obj<S>;
  };

const realDate = (s: string) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};
export const isoDate: Validator<string> = (v, path) =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && realDate(v) ? v : fail(path, "must be a date like 2027-05-01");

export const httpsUrl: Validator<string> = (v, path) => {
  try {
    if (typeof v === "string" && v.length <= 2000 && new URL(v).protocol === "https:") return v;
  } catch {
    // Reported below.
  }
  return fail(path, "must be an https address");
};

export const slug = str({ max: 120, pattern: /^[a-z0-9-]+$/ });
export const uuid = str({ max: 36, pattern: /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i });

export type Page = { limit: number; offset: number };

/** ?limit=1..max and ?cursor= as returned in the previous page. */
export function pageParams(params: URLSearchParams, { fallback = 20, max = 100 } = {}): Page {
  const whole = (name: string, otherwise: number, low: number, high: number) => {
    const raw = params.get(name);
    if (raw === null) return otherwise;
    if (!/^\d{1,6}$/.test(raw) || Number(raw) < low || Number(raw) > high) return fail(name, `must be a whole number from ${low} to ${high}`);
    return Number(raw);
  };
  return { limit: whole("limit", fallback, 1, max), offset: whole("cursor", 0, 0, 999_999) };
}

export const nextCursor = ({ limit, offset }: Page, total: number) => (offset + limit < total ? String(offset + limit) : null);
