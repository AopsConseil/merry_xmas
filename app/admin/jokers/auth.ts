// app/admin/jokers/auth.ts
import { createHash, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "admin_jokers_session";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/**
 * Mot de passe attendu : variable d'environnement ADMIN_JOKERS_PASSWORD
 * (jamais écrit dans le code ni commité). Sans variable, l'accès est refusé.
 */
function expectedPassword(): string | null {
  const pwd = process.env.ADMIN_JOKERS_PASSWORD;
  return pwd && pwd.length > 0 ? pwd : null;
}

export function isPasswordValid(candidate: string): boolean {
  const expected = expectedPassword();
  if (!expected) return false;
  return timingSafeEqual(sha256(candidate), sha256(expected));
}

/** Valeur du cookie de session : empreinte dérivée du mot de passe. */
export function sessionToken(): string | null {
  const expected = expectedPassword();
  if (!expected) return null;
  return sha256(`aops-admin-jokers:${expected}`).toString("hex");
}

export function isSessionValid(cookieValue: string | undefined): boolean {
  const token = sessionToken();
  if (!token || !cookieValue) return false;
  const a = Buffer.from(cookieValue);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
