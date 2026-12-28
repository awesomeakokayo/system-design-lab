import { cache } from "react";
import { cookies, headers } from "next/headers";
import { randomBytes, createHash, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { PoolClient } from "pg";
import { one, query, withTransaction } from "./db";
import { HttpError } from "./http";

const scrypt = promisify(scryptCb) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

export const SESSION_COOKIE = "sdl_session";
const SESSION_DAYS = 30;

export type Profile = {
  user_id: string;
  experience_level: string | null;
  diagnostic_score: number | null;
  diagnostic_total: number | null;
  starting_level: string | null;
  goal: string | null;
  daily_minutes: number;
  onboarding_completed: boolean;
  onboarding_answers: Record<string, unknown>;
  preferences: Record<string, unknown>;
};

export type AppUser = {
  id: string;
  email: string | null;
  name: string | null;
  isGuest: boolean;
  createdAt: string;
  profile: Profile;
};

type UserRow = {
  id: string;
  email: string | null;
  name: string | null;
  is_guest: boolean;
  created_at: string | Date;
  experience_level: string | null;
  diagnostic_score: number | null;
  diagnostic_total: number | null;
  starting_level: string | null;
  goal: string | null;
  daily_minutes: number;
  onboarding_completed: boolean;
  onboarding_answers: Record<string, unknown>;
  preferences: Record<string, unknown>;
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validatePassword(password: string): void {
  if (password.length < 8) throw new HttpError(400, "Use a password with at least 8 characters.", "weak_password");
  if (password.length > 200) throw new HttpError(400, "Password is too long.", "invalid_password");
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  try {
    const salt = Buffer.from(parts[1], "hex");
    const expected = Buffer.from(parts[2], "hex");
    const derived = await scrypt(password, salt, expected.length);
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function isSecureRequest(): Promise<boolean> {
  if (process.env.APP_URL?.startsWith("https://")) return true;
  const h = await headers();
  return h.get("x-forwarded-proto") === "https";
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await query(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
    [hashToken(token), userId, expiresAt],
  );
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await isSecureRequest(),
    path: "/",
    expires: expiresAt,
  });
}

export async function endCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  }
  cookieStore.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

function mapUser(row: UserRow): AppUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    isGuest: row.is_guest,
    createdAt: new Date(row.created_at).toISOString(),
    profile: {
      user_id: row.id,
      experience_level: row.experience_level,
      diagnostic_score: row.diagnostic_score,
      diagnostic_total: row.diagnostic_total,
      starting_level: row.starting_level,
      goal: row.goal,
      daily_minutes: row.daily_minutes,
      onboarding_completed: row.onboarding_completed,
      onboarding_answers: row.onboarding_answers ?? {},
      preferences: row.preferences ?? {},
    },
  };
}

export async function createUser(options: {
  email?: string | null;
  name?: string | null;
  passwordHash?: string | null;
  isGuest: boolean;
  experienceLevel?: string | null;
}): Promise<AppUser> {
  const email = options.email ? normalizeEmail(options.email) : null;
  return withTransaction(async (client) => {
    const inserted = await client.query<{ id: string; created_at: string }>(
      `INSERT INTO users (email, name, password_hash, is_guest)
       VALUES ($1, $2, $3, $4) RETURNING id, created_at`,
      [email, options.name?.trim() || null, options.passwordHash ?? null, options.isGuest],
    );
    const userId = inserted.rows[0].id;
    await client.query(
      `INSERT INTO profiles (user_id, experience_level) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING`,
      [userId, options.experienceLevel ?? null],
    );
    return {
      id: userId,
      email,
      name: options.name?.trim() || null,
      isGuest: options.isGuest,
      createdAt: new Date(inserted.rows[0].created_at).toISOString(),
      profile: {
        user_id: userId,
        experience_level: options.experienceLevel ?? null,
        diagnostic_score: null,
        diagnostic_total: null,
        starting_level: null,
        goal: null,
        daily_minutes: 35,
        onboarding_completed: false,
        onboarding_answers: {},
        preferences: {},
      },
    };
  });
}

export const getCurrentUser = cache(async (): Promise<AppUser | null> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const row = await one<UserRow>(
      `SELECT u.id, u.email, u.name, u.is_guest, u.created_at,
              p.experience_level, p.diagnostic_score, p.diagnostic_total, p.starting_level,
              p.goal, p.daily_minutes, p.onboarding_completed, p.onboarding_answers, p.preferences
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       JOIN profiles p ON p.user_id = u.id
       WHERE s.token_hash = $1 AND s.expires_at > now()`,
      [hashToken(token)],
    );
    return row ? mapUser(row) : null;
  } catch (error) {
    if (error instanceof Error && error.message.includes("DATABASE_URL")) return null;
    // During build/prerender or when the database is temporarily unavailable, treat as signed out.
    if (process.env.NEXT_PHASE === "phase-production-build") return null;
    console.error("[auth] session lookup failed:", error instanceof Error ? error.message : error);
    return null;
  }
});

export async function requireUser(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Start a session first.", "unauthenticated");
  return user;
}

/**
 * Merge a guest's learning history into an existing account. Runs inside the caller's transaction.
 * Lesson progress keeps the furthest stage; attempts and history simply move to the account.
 */
export async function mergeGuestIntoAccount(client: PoolClient, guestId: string, accountId: string): Promise<void> {
  if (guestId === accountId) return;

  await client.query(
    `INSERT INTO lesson_progress
       (user_id, lesson_id, status, current_stage, completed_stages, started_at, last_activity_at, completed_at, time_spent_seconds, test_out)
     SELECT $2, lesson_id, status, current_stage, completed_stages, started_at, last_activity_at, completed_at, time_spent_seconds, test_out
     FROM lesson_progress WHERE user_id = $1
     ON CONFLICT (user_id, lesson_id) DO UPDATE SET
       status = CASE WHEN lesson_progress.status = 'completed' OR EXCLUDED.status = 'completed' THEN 'completed' ELSE 'in_progress' END,
       current_stage = GREATEST(lesson_progress.current_stage, EXCLUDED.current_stage),
       completed_stages = ARRAY(SELECT DISTINCT unnest(lesson_progress.completed_stages || EXCLUDED.completed_stages) ORDER BY 1),
       time_spent_seconds = lesson_progress.time_spent_seconds + EXCLUDED.time_spent_seconds,
       test_out = lesson_progress.test_out OR EXCLUDED.test_out,
       started_at = LEAST(lesson_progress.started_at, EXCLUDED.started_at),
       completed_at = COALESCE(lesson_progress.completed_at, EXCLUDED.completed_at),
       last_activity_at = GREATEST(lesson_progress.last_activity_at, EXCLUDED.last_activity_at)`,
    [guestId, accountId],
  );
  await client.query("DELETE FROM lesson_progress WHERE user_id = $1", [guestId]);

  await client.query("UPDATE quiz_attempts SET user_id = $2 WHERE user_id = $1", [guestId, accountId]);
  await client.query("UPDATE review_history SET user_id = $2 WHERE user_id = $1", [guestId, accountId]);
  await client.query("UPDATE simulation_attempts SET user_id = $2 WHERE user_id = $1", [guestId, accountId]);
  await client.query("UPDATE interview_sessions SET user_id = $2 WHERE user_id = $1", [guestId, accountId]);
  await client.query("UPDATE interview_assessments SET user_id = $2 WHERE user_id = $1", [guestId, accountId]);
  await client.query("UPDATE ai_usage_events SET user_id = $2 WHERE user_id = $1", [guestId, accountId]);

  await client.query(
    `INSERT INTO concept_mastery
       (user_id, concept_id, state, strength, evidence_count, correct_count, application_correct, recall_successes, lapses, last_evidence_at, updated_at)
     SELECT $2, concept_id, state, strength, evidence_count, correct_count, application_correct, recall_successes, lapses, last_evidence_at, updated_at
     FROM concept_mastery WHERE user_id = $1
     ON CONFLICT (user_id, concept_id) DO UPDATE SET
       strength = LEAST(100, GREATEST(concept_mastery.strength, EXCLUDED.strength) + LEAST(concept_mastery.strength, EXCLUDED.strength) * 0.2),
       evidence_count = concept_mastery.evidence_count + EXCLUDED.evidence_count,
       correct_count = concept_mastery.correct_count + EXCLUDED.correct_count,
       application_correct = concept_mastery.application_correct + EXCLUDED.application_correct,
       recall_successes = concept_mastery.recall_successes + EXCLUDED.recall_successes,
       lapses = concept_mastery.lapses + EXCLUDED.lapses,
       last_evidence_at = GREATEST(concept_mastery.last_evidence_at, EXCLUDED.last_evidence_at),
       updated_at = now()`,
    [guestId, accountId],
  );
  await client.query("DELETE FROM concept_mastery WHERE user_id = $1", [guestId]);

  await client.query(
    `INSERT INTO review_schedule
       (user_id, concept_id, due_at, interval_days, ease, repetitions, lapses, last_grade, last_reviewed_at, review_count, updated_at)
     SELECT $2, concept_id, due_at, interval_days, ease, repetitions, lapses, last_grade, last_reviewed_at, review_count, updated_at
     FROM review_schedule WHERE user_id = $1
     ON CONFLICT (user_id, concept_id) DO UPDATE SET
       due_at = LEAST(review_schedule.due_at, EXCLUDED.due_at),
       interval_days = LEAST(review_schedule.interval_days, EXCLUDED.interval_days),
       repetitions = GREATEST(review_schedule.repetitions, EXCLUDED.repetitions),
       lapses = review_schedule.lapses + EXCLUDED.lapses,
       review_count = review_schedule.review_count + EXCLUDED.review_count,
       updated_at = now()`,
    [guestId, accountId],
  );
  await client.query("DELETE FROM review_schedule WHERE user_id = $1", [guestId]);

  const guestProfile = await client.query<{
    diagnostic_score: number | null;
    diagnostic_total: number | null;
    onboarding_completed: boolean;
    onboarding_answers: Record<string, unknown>;
  }>("SELECT diagnostic_score, diagnostic_total, onboarding_completed, onboarding_answers FROM profiles WHERE user_id = $1", [guestId]);
  const gp = guestProfile.rows[0];
  if (gp) {
    await client.query(
      `UPDATE profiles SET
         diagnostic_score = COALESCE(profiles.diagnostic_score, $2),
         diagnostic_total = COALESCE(profiles.diagnostic_total, $3),
         onboarding_completed = profiles.onboarding_completed OR $4,
         onboarding_answers = CASE WHEN profiles.onboarding_answers = '{}'::jsonb THEN $5 ELSE profiles.onboarding_answers END,
         updated_at = now()
       WHERE user_id = $1`,
      [accountId, gp.diagnostic_score, gp.diagnostic_total, gp.onboarding_completed, gp.onboarding_answers],
    );
  }
  await client.query("DELETE FROM users WHERE id = $1 AND is_guest = true", [guestId]);
}

export function publicUser(user: AppUser): { id: string; name: string | null; email: string | null; isGuest: boolean } {
  return { id: user.id, name: user.name, email: user.email, isGuest: user.isGuest };
}
