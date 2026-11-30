// lib/now.ts

/**
 * Date courante du site.
 * Hors production, SIMULATE_DATE=YYYY-MM-DD (ex. 2026-12-01) permet de simuler
 * un jour donné. Ignoré en production.
 */
export function getNow(): Date {
  const sim = process.env.SIMULATE_DATE;
  if (process.env.NODE_ENV !== "production" && sim && /^\d{4}-\d{2}-\d{2}$/.test(sim)) {
    return new Date(sim + "T12:00:00");
  }
  return new Date();
}
