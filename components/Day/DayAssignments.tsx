"use client";

import { useState, useSyncExternalStore } from "react";
import { Avatar } from "./Avatar";

export type DayRow = {
  giverId: string;
  giverName: string;
  receiverId: string;
  receiverName: string;
  joker: string | null;
  icon: string;
  label: string | null;
  color: string | null;
  title: string;
  subtitle?: string;
  details?: string;
};

const STORAGE_KEY = "advent-me";
const listeners = new Set<() => void>();

function readMe(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeMe(id: string | null) {
  try {
    if (id) window.localStorage.setItem(STORAGE_KEY, id);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* stockage indisponible : on ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function JokerBlock({ row }: { row: DayRow }) {
  return (
    <div
      className={[
        "rounded-2xl border p-4 sm:p-5 space-y-2",
        row.color ?? "bg-slate-900/70 text-slate-100 border-slate-700",
      ].join(" ")}
    >
      <div className="flex items-center gap-3">
        <span className="text-4xl leading-none" aria-hidden>
          {row.icon}
        </span>
        <div>
          {row.label && (
            <p className="text-xs font-semibold uppercase tracking-widest opacity-90">
              {row.label}
            </p>
          )}
          <p className="text-base sm:text-lg font-semibold">{row.title}</p>
        </div>
      </div>
      {row.details && <p className="text-sm opacity-90">{row.details}</p>}
    </div>
  );
}

export default function DayAssignments({
  rows,
  people,
}: {
  rows: DayRow[];
  people: { id: string; name: string }[];
}) {
  const me = useSyncExternalStore(subscribe, readMe, () => null);
  const [showAll, setShowAll] = useState(false);

  const myRow = me ? rows.find((r) => r.giverId === me) : undefined;
  const myName = people.find((p) => p.id === me)?.name;

  return (
    <div className="space-y-6">
      {/* Ma carte */}
      {myRow && myName ? (
        <section aria-labelledby="mine" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="mine" className="text-sm text-slate-300">
              Bonjour {myName} 👋
            </h2>
            <button
              type="button"
              onClick={() => writeMe(null)}
              className="text-xs text-slate-400 hover:text-amber-300 underline"
            >
              Ce n&apos;est pas moi
            </button>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-amber-400/60 bg-amber-500/10 p-4 sm:p-5">
            <Avatar id={myRow.giverId} name={myRow.giverName} size={56} />
            <span className="text-2xl" aria-hidden>
              🍫 →
            </span>
            <Avatar id={myRow.receiverId} name={myRow.receiverName} size={56} />
            <p className="text-lg sm:text-xl font-bold text-amber-100">
              Tu donnes à {myRow.receiverName}
            </p>
          </div>

          <JokerBlock row={myRow} />
        </section>
      ) : (
        <section aria-labelledby="who" className="space-y-3">
          <h2 id="who" className="text-base font-semibold text-amber-100">
            Qui es-tu ? 🎅
          </h2>
          <p className="text-sm text-slate-400">
            Choisis ton prénom : on s&apos;en souvient sur cet appareil pour
            t&apos;afficher directement ton chocolat du jour.
          </p>
          <div className="flex flex-wrap gap-2">
            {people.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => writeMe(p.id)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 py-1 pl-1 pr-3 text-sm text-slate-100 hover:border-amber-400/70 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-400 transition-colors"
              >
                <Avatar id={p.id} name={p.name} size={24} />
                {p.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Tout le monde (replié) */}
      <section>
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          aria-expanded={showAll}
          className="text-sm text-slate-300 hover:text-amber-300 underline underline-offset-4"
        >
          {showAll ? "Masquer" : "Voir"} tout le monde ({rows.length})
        </button>

        {showAll && (
          <ul className="mt-3 divide-y divide-slate-800/80 rounded-2xl border border-slate-800/80 bg-slate-950/40">
            {rows.map((r) => (
              <li
                key={r.giverId}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm"
              >
                <Avatar id={r.giverId} name={r.giverName} size={24} />
                <span className="font-medium text-slate-100">
                  {r.giverName}
                </span>
                <span className="text-slate-500" aria-label="donne à">
                  →
                </span>
                <Avatar id={r.receiverId} name={r.receiverName} size={24} />
                <span className="font-medium text-slate-100">
                  {r.receiverName}
                </span>
                {r.joker && r.label && (
                  <span
                    className={[
                      "ml-auto rounded-full border px-2 py-0.5 text-[0.7rem]",
                      r.color,
                    ].join(" ")}
                  >
                    {r.icon} {r.label.replace("JOKER ", "")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
