// lib/giftGenerator.ts
import type { Participant, DailyAssignment } from "./domain";
import {
  assignJokersForAllWeeks,
  countMissingGentil,
} from "./jokerGenerator";

/**
 * Mélange un tableau (Fisher–Yates)
 */
function shuffleInPlace<T>(
  array: T[],
  random: () => number = Math.random
): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

/**
 * Dérangement : permutation sans point fixe
 * (personne ne se donne un chocolat à elle-même).
 */
function generateDerangement<T>(
  items: T[],
  random: () => number = Math.random
): T[] {
  const result = [...items];
  const n = result.length;

  if (n <= 1) return result;

  // Mélange d'abord
  shuffleInPlace(result, random);

  // Corrige les cas où result[i] === items[i] en swappant avec un voisin
  for (let i = 0; i < n; i++) {
    if (result[i] === items[i]) {
      const j = i === n - 1 ? i - 1 : i + 1;
      [result[i], result[j]] = [result[j], result[i]];
    }
  }

  return result;
}

/**
 * Essaie de générer un dérangement en évitant que
 * giverId -> receiverId soit identique au jour précédent.
 *
 * - On interdit: receiver == giver (dérangement)
 * - On interdit: receiver == previousDayMap[giver]
 */
function generateConstrainedDerangement(
  giverIds: string[],
  previousDayAssignments: DailyAssignment[] | null,
  random: () => number = Math.random,
  maxTries = 1000
): string[] {
  const n = giverIds.length;
  if (n <= 1) {
    // avec 1 seul participant, pas grand-chose à faire
    return [...giverIds];
  }

  // Map donneur -> receveur de la veille
  const prevMap = new Map<string, string>();
  if (previousDayAssignments) {
    for (const a of previousDayAssignments) {
      prevMap.set(a.giverId, a.receiverId);
    }
  }

  const baseReceivers = [...giverIds];

  // Pré-calcul des interdits par donneur
  const forbidden = new Map<string, Set<string>>();
  for (const giver of giverIds) {
    const set = new Set<string>();
    // ne pas se donner à soi-même
    set.add(giver);
    // ne pas refaire la même paire qu'hier si elle existe
    const prevReceiver = prevMap.get(giver);
    if (prevReceiver) {
      set.add(prevReceiver);
    }
    forbidden.set(giver, set);
  }

  for (let attempt = 0; attempt < maxTries; attempt++) {
    const receiverIds = [...baseReceivers];
    shuffleInPlace(receiverIds, random);

    let ok = true;
    for (let i = 0; i < n; i++) {
      const giver = giverIds[i];
      const receiver = receiverIds[i];
      const forb = forbidden.get(giver);
      if (forb && forb.has(receiver)) {
        ok = false;
        break;
      }
    }

    if (ok) {
      return receiverIds;
    }
  }

  // Si on n'y arrive pas (cas très rare / très petit n),
  // on retombe sur un dérangement simple (on accepte éventuellement
  // la même paire qu'à la veille).
  return generateDerangement(giverIds, random);
}

/**
 * Génère les assignations d'un jour donné (dateStr = "YYYY-MM-DD")
 * pour tous les participants :
 * - chacun est donneur exactement une fois
 * - chacun reçoit exactement une fois
 * - personne ne se donne à soi-même
 *
 * 👉 Version de base (sans contrainte sur la veille)
 */
export function generateDailyAssignments(
  dateStr: string,
  participants: Participant[],
  random: () => number = Math.random
): DailyAssignment[] {
  const giverIds = participants.map((p) => p.id);
  const receiverIds = generateDerangement(giverIds, random);

  return giverIds.map((giverId, index) => ({
    date: dateStr,
    giverId,
    receiverId: receiverIds[index],
    joker: undefined,
  }));
}

/**
 * Variante avec contrainte "pas la même paire que la veille".
 */
function generateDailyAssignmentsWithPreviousDay(
  dateStr: string,
  participants: Participant[],
  previousDayAssignments: DailyAssignment[] | null,
  random: () => number = Math.random
): DailyAssignment[] {
  const giverIds = participants.map((p) => p.id);
  const receiverIds = generateConstrainedDerangement(
    giverIds,
    previousDayAssignments,
    random
  );

  return giverIds.map((giverId, index) => ({
    date: dateStr,
    giverId,
    receiverId: receiverIds[index],
    joker: undefined,
  }));
}

/**
 * Dates du Joker Renne (Avent 2026) : vendredis (récupère les chocolats du
 * samedi) et lundis (récupère ceux du dimanche). Une seule personne par date,
 * et six personnes différentes.
 */
export const RENNE_DATES = [
  "2026-12-04",
  "2026-12-07",
  "2026-12-11",
  "2026-12-14",
  "2026-12-18",
  "2026-12-21",
];

/**
 * Pose le Joker Renne : un donneur distinct par date de RENNE_DATES.
 */
function assignRennes(
  assignments: DailyAssignment[],
  random: () => number,
  frozenDates?: ReadonlySet<string>
): DailyAssignment[] {
  const updated = assignments.map((a) => ({ ...a }));
  // Rennes déjà posés sur des jours figés : on ne les touche pas et on évite
  // de reprendre les mêmes personnes.
  const alreadyRenne = new Set(
    updated
      .filter((a) => a.joker === "RENNE" && frozenDates?.has(a.date))
      .map((a) => a.giverId)
  );
  const givers = Array.from(new Set(updated.map((a) => a.giverId))).filter(
    (g) => !alreadyRenne.has(g)
  );
  shuffleInPlace(givers, random);

  RENNE_DATES.filter((d) => !frozenDates?.has(d)).forEach((date, i) => {
    const giverId = givers[i % givers.length];
    const slot = updated.find((a) => a.date === date && a.giverId === giverId);
    if (slot) slot.joker = "RENNE";
  });

  return updated;
}

/**
 * Génère toutes les assignations pour un mois complet,
 * pour les jours de semaine uniquement (lun–ven) et du 1er au 24 inclus.
 *
 * Contraintes :
 * - chaque jour est un dérangement
 * - on évite qu'un même donneur ait le même receveur que la veille
 * - puis on applique assignJokersForAllWeeks pour les règles de Jokers
 *
 * `frozen` : assignations déjà distribuées (jours passés) à conserver telles
 * quelles. Elles comptent pour les contraintes (veille, quotas de Jokers,
 * couverture) mais ne sont jamais modifiées ; seuls les autres jours sont tirés.
 */
export function generateMonthAssignmentsWithJokers(
  participants: Participant[],
  year: number,
  month: number, // 1–12 (12 = décembre)
  random: () => number = Math.random,
  maxFullAttempts = 500,
  frozen: DailyAssignment[] = []
): DailyAssignment[] {
  // Certains tirages de base rendent la couverture GENTILLESSE impossible :
  // on régénère le calendrier complet jusqu'à obtenir un tirage parfait.
  let best: DailyAssignment[] = [];
  let bestMissing = Infinity;

  for (let attempt = 1; attempt <= maxFullAttempts; attempt++) {
    const candidate = generateOnce(
      participants,
      year,
      month,
      random,
      frozen
    );
    const missing = countMissingGentil(candidate);
    if (missing === 0) {
      console.log(`✅ Tirage parfait trouvé (tirage complet n°${attempt}).`);
      return candidate;
    }
    if (missing < bestMissing) {
      best = candidate;
      bestMissing = missing;
    }
  }

  console.warn(
    `⚠️ Aucun tirage parfait en ${maxFullAttempts} essais (manquants : ${bestMissing}).`
  );
  return best;
}

function generateOnce(
  participants: Participant[],
  year: number,
  month: number,
  random: () => number,
  frozen: DailyAssignment[] = []
): DailyAssignment[] {
  const result: DailyAssignment[] = [];
  const frozenByDate = new Map<string, DailyAssignment[]>();
  for (const a of frozen) {
    const list = frozenByDate.get(a.date) ?? [];
    list.push({ ...a });
    frozenByDate.set(a.date, list);
  }
  const frozenDates: ReadonlySet<string> = new Set(frozenByDate.keys());

  const jsMonth = month - 1; // JS: 0-11
  const date = new Date(year, jsMonth, 1);

  // On garde en mémoire les assignations du dernier jour ouvré
  let previousWorkingDayAssignments: DailyAssignment[] | null = null;

  while (date.getMonth() === jsMonth) {
    const dayOfMonth = date.getDate();

    // On s'arrête au 24 inclus
    if (dayOfMonth > 24) {
      break;
    }

    const dayOfWeek = date.getDay(); // 0 = dim, 6 = sam

    // On ne génère que pour les jours de semaine (lun–ven)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      // ⚠️ NE PAS utiliser toISOString → on formate à la main
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(dayOfMonth).padStart(2, "0");
      const dateStr = `${y}-${m}-${d}`; // ex: "2026-12-03"

      const daily: DailyAssignment[] =
        frozenByDate.get(dateStr) ??
        generateDailyAssignmentsWithPreviousDay(
          dateStr,
          participants,
          previousWorkingDayAssignments,
          random
        );

      result.push(...daily);

      // On mémorise pour le prochain jour ouvré
      previousWorkingDayAssignments = daily;
    }

    // On avance d'un jour
    date.setDate(dayOfMonth + 1);
  }

  // Ici on applique la logique des Jokers semaine par semaine + passes de couverture
  return assignJokersForAllWeeks(
    assignRennes(result, random, frozenDates),
    random,
    frozenDates
  );
}
