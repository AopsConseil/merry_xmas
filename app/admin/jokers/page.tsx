// app/admin/jokers/page.tsx

import Link from "next/link";
import { cookies } from "next/headers";
import Logo from "@/components/Common/Logo";
import { ADMIN_COOKIE, isSessionValid } from "./auth";
import { loginAction, logoutAction } from "./actions";

import { dailyAssignments, participants } from "@/lib/data";
import type { DailyAssignment, JokerType, Participant } from "@/lib/domain";
import { jokerStyles } from "@/lib/types";

const WEEK_JOKERS: JokerType[] = ["GENTILLESSE", "DEFI", "ELFE", "DJ"];

/**
 * Récupère le prénom depuis la liste des participants
 */
function getFirstName(id: string, list: Participant[]): string {
  return list.find((p) => p.id === id)?.firstName ?? id;
}

/**
 * Clé de semaine basée sur le lundi de la semaine.
 */
function getWeekKey(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const day = date.getDay(); // 0 = dim, 6 = sam

  const diffToMonday = (day + 6) % 7;
  const monday = new Date(date);
  monday.setDate(date.getDate() - diffToMonday);

  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, "0");
  const d = String(monday.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

type WeekGroup = {
  weekKey: string;
  assignments: DailyAssignment[];
};

function groupByWeek(assignments: DailyAssignment[]): WeekGroup[] {
  const map = new Map<string, DailyAssignment[]>();

  for (const a of assignments) {
    const weekKey = getWeekKey(a.date);
    const group = map.get(weekKey) ?? [];
    group.push(a);
    map.set(weekKey, group);
  }

  const result: WeekGroup[] = [];
  for (const [weekKey, group] of map.entries()) {
    group.sort((a, b) => a.date.localeCompare(b.date));
    result.push({ weekKey, assignments: group });
  }

  result.sort((a, b) => a.weekKey.localeCompare(b.weekKey));
  return result;
}

type JokerBuckets = Record<JokerType, DailyAssignment[]>;

function makeEmptyBuckets(): JokerBuckets {
  return {
    GENTILLESSE: [],
    RENNE: [],
    DEFI: [],
    ELFE: [],
    DJ: [],
  };
}

type PersonWeekStats = {
  asReceiver: JokerBuckets;
  asGiver: JokerBuckets;
};

export default async function JokersAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const jar = await cookies();
  if (!isSessionValid(jar.get(ADMIN_COOKIE)?.value)) {
    const { error } = await searchParams;
    return (
      <main className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 flex items-center justify-center px-4 py-10">
        <form
          action={loginAction}
          className="w-full max-w-sm space-y-4 rounded-3xl bg-slate-900/80 border border-slate-800/80 p-6 shadow-lg"
        >
          <h1 className="text-lg font-semibold">Accès admin • Jokers 🔒</h1>
          <input
            type="password"
            name="password"
            required
            autoFocus
            autoComplete="current-password"
            placeholder="Mot de passe"
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-amber-400"
          />
          {error && (
            <p className="text-sm text-rose-300">Mot de passe incorrect.</p>
          )}
          <button
            type="submit"
            className="w-full rounded-xl bg-amber-500 text-slate-950 font-medium py-2 text-sm hover:bg-amber-400 transition-colors"
          >
            Entrer
          </button>
        </form>
      </main>
    );
  }

  return <JokersAdminContent />;
}

function JokersAdminContent() {
  // 🔹 On lit directement la constante
  const weeks = groupByWeek(dailyAssignments);

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="max-w-5xl w-full space-y-8">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-amber-300 transition-colors"
          >
            <span className="text-lg">←</span>
            Retour au calendrier
          </Link>

          <div className="flex items-center gap-3">
            <Logo width={70} height={55} />
            <span className="text-sm text-slate-300">
              Vue admin • Répartition des Jokers
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-xs text-slate-400 hover:text-amber-300 underline"
              >
                Se déconnecter
              </button>
            </form>
          </div>
        </div>

        {weeks.map((week) => {
          const [year, month, day] = week.weekKey.split("-");
          const mondayDate = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
          );
          const weekLabel = mondayDate.toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
          });

          // Récap nb de jokers par type (tous rôles confondus)
          const summary: Record<string, number> = {};
          for (const a of week.assignments) {
            if (!a.joker) continue;
            summary[a.joker] = (summary[a.joker] ?? 0) + 1;
          }

          // Vue par personne (receveur + donneur)
          const perPerson: Record<string, PersonWeekStats> = {};

          for (const a of week.assignments) {
            if (!a.joker) continue;
            const joker = a.joker as JokerType;
            if (!WEEK_JOKERS.includes(joker)) continue;

            // Receveur
            if (!perPerson[a.receiverId]) {
              perPerson[a.receiverId] = {
                asReceiver: makeEmptyBuckets(),
                asGiver: makeEmptyBuckets(),
              };
            }
            perPerson[a.receiverId].asReceiver[joker].push(a);

            // Donneur
            if (!perPerson[a.giverId]) {
              perPerson[a.giverId] = {
                asReceiver: makeEmptyBuckets(),
                asGiver: makeEmptyBuckets(),
              };
            }
            perPerson[a.giverId].asGiver[joker].push(a);
          }

          const perPersonEntries = Object.entries(perPerson).sort(
            ([idA], [idB]) => {
              const nameA = getFirstName(idA, participants).toLowerCase();
              const nameB = getFirstName(idB, participants).toLowerCase();
              return nameA.localeCompare(nameB);
            }
          );

          return (
            <section
              key={week.weekKey}
              className="rounded-3xl bg-slate-900/70 border border-slate-800/80 shadow-xl p-5 sm:p-6 space-y-5"
            >
              {/* En-tête semaine + résumé jokers */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                    Semaine du
                  </p>
                  <h2 className="text-lg sm:text-xl font-semibold text-amber-100">
                    {weekLabel} (lundi) – clé {week.weekKey}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2 text-[0.7rem]">
                  {Object.entries(summary).map(([type, count]) => {
                    const info = jokerStyles[type as JokerType];
                    return (
                      <span
                        key={type}
                        className={[
                          "inline-flex items-center gap-1 rounded-full border px-3 py-1",
                          info?.color ?? "bg-slate-800 border-slate-600",
                        ].join(" ")}
                      >
                        <span className="font-semibold uppercase">
                          {info?.label ?? type}
                        </span>
                        <span className="text-slate-100/80">× {count}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Tableau détaillé jour par jour */}
              <div className="overflow-hidden rounded-2xl border border-slate-800/80">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-900/80 text-slate-300">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Date</th>
                      <th className="px-3 py-2 text-left font-medium">
                        Donneur
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Receveur
                      </th>
                      <th className="px-3 py-2 text-left font-medium">Joker</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
                    {week.assignments.map((a, idx) => {
                      const dateObj = new Date(a.date + "T00:00:00");
                      const dateLabel = dateObj.toLocaleDateString("fr-FR", {
                        weekday: "short",
                        day: "2-digit",
                        month: "short",
                      });

                      const giverName = getFirstName(a.giverId, participants);
                      const receiverName = getFirstName(
                        a.receiverId,
                        participants
                      );

                      const joker = a.joker as JokerType | undefined;
                      const info = joker ? jokerStyles[joker] : undefined;

                      return (
                        <tr
                          key={`${a.date}-${a.giverId}-${a.receiverId}-${idx}`}
                        >
                          <td className="px-3 py-2 align-top text-slate-200">
                            {dateLabel}
                          </td>
                          <td className="px-3 py-2 align-top">
                            <span className="font-medium text-slate-100">
                              {giverName}
                            </span>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <span className="font-medium text-slate-100">
                              {receiverName}
                            </span>
                          </td>
                          <td className="px-3 py-2 align-top">
                            {info ? (
                              <span
                                className={[
                                  "inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide",
                                  info.color,
                                ].join(" ")}
                              >
                                {info.label}
                              </span>
                            ) : a.joker ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-800 px-3 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide text-slate-100">
                                {a.joker}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-500">
                                Aucun joker
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Vue par personne (receveur & donneur) */}
              {perPersonEntries.length > 0 && (
                <div className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-3 sm:p-4 space-y-2">
                  <p className="text-xs text-slate-300 mb-1">
                    Vue par personne – rôle de receveur (R) et de donneur (D)
                    pour chaque type de Joker. Alerte si quelqu&apos;un reçoit
                    ou donne plus d&apos;une fois le même type sur la semaine.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-xs sm:text-[0.8rem]">
                      <thead className="bg-slate-900/80 text-slate-300">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium">
                            Participant
                          </th>
                          {WEEK_JOKERS.map((j) => {
                            const info = jokerStyles[j];
                            return (
                              <th
                                key={j}
                                className="px-3 py-2 text-left font-medium"
                              >
                                {info?.label ?? j}
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {perPersonEntries.map(([pid, stats]) => {
                          const name = getFirstName(pid, participants);

                          return (
                            <tr key={pid}>
                              <td className="px-3 py-2 text-slate-100">
                                {name}
                              </td>
                              {WEEK_JOKERS.map((j) => {
                                const recvList = stats.asReceiver[j];
                                const giveList = stats.asGiver[j];

                                if (
                                  (!recvList || recvList.length === 0) &&
                                  (!giveList || giveList.length === 0)
                                ) {
                                  return (
                                    <td
                                      key={j}
                                      className="px-3 py-2 text-slate-500"
                                    >
                                      —
                                    </td>
                                  );
                                }

                                const info = jokerStyles[j];

                                const recvProblem =
                                  recvList && recvList.length > 1;
                                const giveProblem =
                                  giveList && giveList.length > 1;

                                const recvDates =
                                  recvList && recvList.length > 0
                                    ? recvList
                                        .map((a) =>
                                          new Date(
                                            a.date + "T00:00:00"
                                          ).toLocaleDateString("fr-FR", {
                                            weekday: "short",
                                            day: "2-digit",
                                          })
                                        )
                                        .join(", ")
                                    : "";

                                const recvGivers =
                                  recvList && recvList.length > 0
                                    ? Array.from(
                                        new Set(
                                          recvList.map((a) =>
                                            getFirstName(
                                              a.giverId,
                                              participants
                                            )
                                          )
                                        )
                                      ).join(", ")
                                    : "";

                                const giveDates =
                                  giveList && giveList.length > 0
                                    ? giveList
                                        .map((a) =>
                                          new Date(
                                            a.date + "T00:00:00"
                                          ).toLocaleDateString("fr-FR", {
                                            weekday: "short",
                                            day: "2-digit",
                                          })
                                        )
                                        .join(", ")
                                    : "";

                                const giveReceivers =
                                  giveList && giveList.length > 0
                                    ? Array.from(
                                        new Set(
                                          giveList.map((a) =>
                                            getFirstName(
                                              a.receiverId,
                                              participants
                                            )
                                          )
                                        )
                                      ).join(", ")
                                    : "";

                                return (
                                  <td key={j} className="px-3 py-2">
                                    <div className="flex flex-col gap-1">
                                      {recvList && recvList.length > 0 && (
                                        <div
                                          className={[
                                            "inline-flex flex-col rounded-xl border px-2 py-1",
                                            info?.color ??
                                              "bg-slate-800/80 border-slate-600",
                                            recvProblem
                                              ? "border-rose-500/70 ring-1 ring-rose-500/60"
                                              : "",
                                          ].join(" ")}
                                        >
                                          <span className="font-semibold uppercase tracking-wide text-[0.65rem]">
                                            R × {recvList.length}
                                          </span>
                                          <span className="text-[0.65rem] text-slate-100/90">
                                            {recvDates}
                                          </span>
                                          <span className="text-[0.6rem] text-slate-100/80">
                                            par : {recvGivers}
                                          </span>
                                          {recvProblem && (
                                            <span className="mt-0.5 text-[0.6rem] text-rose-200">
                                              ⚠ Même joker reçu &gt; 1 fois
                                              cette semaine.
                                            </span>
                                          )}
                                        </div>
                                      )}

                                      {giveList && giveList.length > 0 && (
                                        <div
                                          className={[
                                            "inline-flex flex-col rounded-xl border px-2 py-1",
                                            info?.color ??
                                              "bg-slate-800/80 border-slate-600",
                                            giveProblem
                                              ? "border-rose-500/70 ring-1 ring-rose-500/60"
                                              : "",
                                          ].join(" ")}
                                        >
                                          <span className="font-semibold uppercase tracking-wide text-[0.65rem]">
                                            D × {giveList.length}
                                          </span>
                                          <span className="text-[0.65rem] text-slate-100/90">
                                            {giveDates}
                                          </span>
                                          <span className="text-[0.6rem] text-slate-100/80">
                                            à : {giveReceivers}
                                          </span>
                                          {giveProblem && (
                                            <span className="mt-0.5 text-[0.6rem] text-rose-200">
                                              ⚠ Même joker donné &gt; 1 fois
                                              cette semaine.
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          );
        })}

        {weeks.length === 0 && (
          <p className="text-sm text-slate-400">
            Aucun dailyAssignment n&apos;est défini pour l&apos;instant.
          </p>
        )}
      </div>
    </main>
  );
}
