// app/jour/[day]/page.tsx

import { getNow } from "@/lib/now";
import Link from "next/link";
import Logo from "@/components/Common/Logo";
import DayAssignments, { type DayRow } from "@/components/Day/DayAssignments";

import { participants, dailyAssignments } from "@/lib/data";
import type { JokerType, DailyAssignment } from "@/lib/domain";
import { buildDailyMessage } from "@/lib/messages";
import { jokerStyles } from "@/lib/types";

type JourPageParams = {
  day: string;
};

const jokerIcons: Record<JokerType, string> = {
  GENTILLESSE: "💌",
  RENNE: "🦌",
  DEFI: "🎲",
  ELFE: "🧝",
  DJ: "🎶",
};

function isWeekendDay(year: number, day: number): boolean {
  const d = new Date(year, 11, day).getDay();
  return d === 0 || d === 6;
}

/** Jour ouvré précédent / suivant (1–24), en sautant les week-ends. */
function neighbourDay(year: number, from: number, step: 1 | -1): number | null {
  let d = from + step;
  while (d >= 1 && d <= 24) {
    if (!isWeekendDay(year, d)) return d;
    d += step;
  }
  return null;
}

export default async function JourPage({
  params,
}: {
  params: Promise<JourPageParams>;
}) {
  const { day } = await params;
  const dayNumber = Number(day);

  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 24) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 px-4">
        <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-slate-700 p-6 text-center space-y-3">
          <p className="text-sm text-slate-300">
            Jour invalide. Le calendrier va de 1 à 24 🎄
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-amber-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-amber-400 transition-colors"
          >
            ← Retour au calendrier
          </Link>
        </div>
      </main>
    );
  }

  const now = getNow(); // simulation possible via SIMULATE_DATE (lib/now.ts)
  const year = now.getFullYear();
  const dateObj = new Date(year, 11, dayNumber); // 11 = décembre
  const dateKey = `${year}-12-${String(dayNumber).padStart(2, "0")}`;
  const isFuture = dateObj > now;
  const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

  const dateLabel = dateObj.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });

  // 🔹 On charge toutes les assignations depuis le stockage
  const assignmentsForDay: DailyAssignment[] = dailyAssignments.filter(
    (a) => a.date === dateKey
  );

  const nameOf = (id: string) =>
    participants.find((p) => p.id === id)?.firstName ?? id;
  const people = participants.map((p) => ({ id: p.id, name: p.firstName }));
  const rows: DayRow[] = assignmentsForDay.map((a) => {
    const joker = a.joker as JokerType | undefined;
    const info = joker ? jokerStyles[joker] : undefined;
    const msg = buildDailyMessage(a, participants);
    return {
      giverId: a.giverId,
      giverName: nameOf(a.giverId),
      receiverId: a.receiverId,
      receiverName: nameOf(a.receiverId),
      joker: joker ?? null,
      icon: joker ? jokerIcons[joker] : "🍫",
      label: info?.label ?? null,
      color: info?.color ?? null,
      title: msg?.title ?? "",
      subtitle: msg?.subtitle,
      details: msg?.details,
    };
  });

  const prevDay = neighbourDay(year, dayNumber, -1);
  const nextDay = neighbourDay(year, dayNumber, 1);

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 flex items-start md:items-center justify-center px-4 py-10">
      <div className="max-w-4xl w-full space-y-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-amber-300 transition-colors"
          >
            <span className="text-lg">←</span>
            Retour au calendrier
          </Link>

          <Logo width={70} height={55} />
        </div>

        <div className="rounded-3xl bg-slate-900/70 border border-slate-800/80 shadow-2xl p-6 sm:p-8 space-y-4">
          {/* Titre + date */}
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                Jour {dayNumber} • Décembre {year}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-amber-100">
                {dateLabel}
              </h1>
            </div>

            {isFuture && (
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300 border border-slate-600">
                🔒 Ce jour n&apos;est pas encore débloqué
              </span>
            )}
          </div>

          {/* Contenu principal selon le cas */}
          {isFuture ? (
            <p className="mt-4 text-sm text-slate-400">
              Reviens le jour J pour découvrir qui donne du chocolat à qui… et
              quels Jokers s&apos;activent 😈
            </p>
          ) : isWeekend ? (
            <div className="mt-4 rounded-2xl border border-amber-500/50 bg-amber-500/10 p-4 sm:p-5 text-sm">
              <p className="text-base font-semibold text-amber-100">
                Pas de chocolat à offrir ce week-end 🎄
              </p>
              <p className="mt-2 text-amber-50/90">
                Le calendrier reprend le prochain jour ouvré.
              </p>
            </div>
          ) : assignmentsForDay.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">
              Aucun échange de chocolat n&apos;est configuré pour ce jour.
            </p>
          ) : (
            <DayAssignments rows={rows} people={people} />
          )}
        </div>

        <nav
          aria-label="Navigation entre les jours"
          className="flex items-center justify-between text-sm"
        >
          {prevDay ? (
            <Link
              href={`/jour/${prevDay}`}
              className="text-slate-300 hover:text-amber-300 transition-colors"
            >
              ← Jour {prevDay}
            </Link>
          ) : (
            <span />
          )}
          {nextDay && (
            <Link
              href={`/jour/${nextDay}`}
              className="text-slate-300 hover:text-amber-300 transition-colors"
            >
              Jour {nextDay} →
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
