// components/Common/ChristmasPlayer.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Track = {
  src: string;
  title: string;
  /** Prénom du participant qui a choisi ce titre via le Joker DJ (optionnel). */
  dj?: string;
};

// Titres déduits des noms de fichiers.
// Pour attribuer un titre à un Joker DJ : ajouter `dj: "Prénom"` à la piste.
const tracks: Track[] = [
  {
    src: "/grandma.mp3",
    title: "Grandma Got Run Over by a Reindeer",
    dj: "Vincent",
  },
  {
    src: "/snowman.mp3",
    title: "Snowman",
    dj: "Nathalie",
  },
  {
    src: "/last_christmas.mp3",
    title: "Last Christmas",
    dj: "Florence",
  },
  {
    src: "/la_fille_du_pere_noel.mp3",
    title: "La fille du père Noël",
    dj: "Florence",
  },
  {
    src: "/star_wars_samba.mp3",
    title: "Star Wars Samba",
    dj: "Vincent",
  },
  {
    src: "/blue_christmas.mp3",
    title: "Blue Christmas",
    dj: "Eliot",
  },
  {
    src: "/i_saw_mommy_kissing_santa_claus.aac",
    title: "I Saw Mommy Kissing Santa Claus",
    dj: "Nathalie",
  },
  {
    src: "/santa_claus_wants_some_lovin.mp3",
    title: "Santa Claus Wants Some Lovin'",
    dj: "Benjamin",
  },
  {
    src: "/inner_circle.aac",
    title: "Inner Circle",
    dj: "Maxime",
  },
  {
    src: "/oh_santa.mp3",
    title: "Oh Santa!",
    dj: "Nathalie",
  },
  {
    src: "/tu_scendi_dalle_stelle.mp3",
    title: "Tu Scendi Dalle Stelle",
    dj: "Ivan",
  },
  {
    src: "/merry_christmas_baby.mp3",
    title: "Merry Christmas Baby",
    dj: "Benjamin",
  },
  {
    src: "/tri_martolood.m4a",
    title: "Tri Martolood",
    dj: "Anna-Louisa",
  },
];

/** Mélange de Fisher-Yates : toutes les chansons passent avant de se répéter. */
function shuffled(exclude?: number): number[] {
  const order = tracks.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Évite de rejouer tout de suite le dernier morceau écouté
  if (exclude !== undefined && order[0] === exclude && order.length > 1) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

function formatTime(s: number): string {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

/* Icônes SVG inline (pas de dépendance, rendu net partout) */
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "currentColor",
  "aria-hidden": true,
} as const;

const PlayIcon = ({ className }: { className?: string }) => (
  <svg {...iconProps} className={className}>
    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z" />
  </svg>
);
const PauseIcon = ({ className }: { className?: string }) => (
  <svg {...iconProps} className={className}>
    <rect x="6" y="4.5" width="4.5" height="15" rx="1.2" />
    <rect x="13.5" y="4.5" width="4.5" height="15" rx="1.2" />
  </svg>
);
const NextIcon = ({ className }: { className?: string }) => (
  <svg {...iconProps} className={className}>
    <path d="M5 5.9v12.2a1 1 0 0 0 1.55.83l8.6-6.1a1 1 0 0 0 0-1.66l-8.6-6.1A1 1 0 0 0 5 5.9Z" />
    <rect x="17" y="5" width="2.6" height="14" rx="1.1" />
  </svg>
);
const PrevIcon = ({ className }: { className?: string }) => (
  <svg {...iconProps} className={className}>
    <path d="M19 5.9v12.2a1 1 0 0 1-1.55.83l-8.6-6.1a1 1 0 0 1 0-1.66l8.6-6.1A1 1 0 0 1 19 5.9Z" />
    <rect x="4.4" y="5" width="2.6" height="14" rx="1.1" />
  </svg>
);
const VolumeIcon = ({
  className,
  muted,
}: {
  className?: string;
  muted: boolean;
}) => (
  <svg {...iconProps} className={className}>
    <path d="M4 9.5v5a1 1 0 0 0 1 1h2.6l3.9 3.3a.8.8 0 0 0 1.3-.6V5.8a.8.8 0 0 0-1.3-.6L7.6 8.5H5a1 1 0 0 0-1 1Z" />
    {muted ? (
      <path
        d="m16.5 9.5 5 5m0-5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    ) : (
      <path
        d="M16.2 9a4 4 0 0 1 0 6m2.3-8.3a7.4 7.4 0 0 1 0 10.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    )}
  </svg>
);

/** Petit égaliseur animé, figé en pause. */
function Equalizer({ active }: { active: boolean }) {
  return (
    <span className="flex h-4 items-end gap-0.5" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="h-full w-0.75 origin-bottom rounded-full bg-amber-400"
          style={{
            transform: active ? undefined : "scaleY(0.25)",
            animation: active
              ? `eq-bounce ${0.7 + i * 0.13}s ease-in-out ${i * 0.1}s infinite alternate`
              : undefined,
          }}
        />
      ))}
    </span>
  );
}

export function ChristmasPlayer() {
  // État initial déterministe (hydratation) : l'ordre aléatoire est créé côté client
  const [queue, setQueue] = useState<number[]>([0]);
  const [position, setPosition] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = tracks[queue[position] ?? 0];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- aléatoire uniquement côté client (hydratation)
    setQueue(shuffled());
  }, []);

  // Lecture / pause (réagit aussi au changement de piste)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch(() => {
        // Lecture bloquée par le navigateur : l'utilisateur devra cliquer sur Play
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, position, queue]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  const next = useCallback(() => {
    if (position + 1 < queue.length) {
      setPosition(position + 1);
    } else {
      setQueue(shuffled(queue[queue.length - 1]));
      setPosition(0);
    }
  }, [position, queue]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    // Comme les lecteurs classiques : >3 s → on recommence le morceau
    if ((audio && audio.currentTime > 3) || position === 0) {
      if (audio) audio.currentTime = 0;
      return;
    }
    setPosition(position - 1);
  }, [position]);

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);

  // Touches multimédia du système / écran verrouillé
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.title,
      artist: currentTrack.dj
        ? `Joker DJ : ${currentTrack.dj}`
        : "Ambiance Noël",
      album: "AOPS Merry Christmas",
    });
    navigator.mediaSession.setActionHandler("play", () => setIsPlaying(true));
    navigator.mediaSession.setActionHandler("pause", () => setIsPlaying(false));
    navigator.mediaSession.setActionHandler("nexttrack", next);
    navigator.mediaSession.setActionHandler("previoustrack", prev);
  }, [currentTrack, next, prev]);

  const seek = (value: number) => {
    if (audioRef.current) audioRef.current.currentTime = value;
    setCurrentTime(value);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const volumePct = (muted ? 0 : volume) * 100;

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-slate-900/90 via-slate-900/80 to-slate-950/90 p-4 text-left shadow-2xl shadow-amber-500/10 backdrop-blur-xl">
      {/* Halo décoratif */}
      <div
        aria-hidden
        className={`pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-amber-500/20 blur-3xl transition-opacity duration-700 ${
          isPlaying ? "opacity-100" : "opacity-40"
        }`}
      />

      <div className="relative flex items-center gap-4">
        {/* Pochette */}
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-red-600 to-amber-500 text-2xl shadow-lg shadow-red-900/40 ${
            isPlaying ? "animate-pulse" : ""
          }`}
          aria-hidden
        >
          🎄
        </div>

        {/* Infos piste */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-amber-300/90">
            <Equalizer active={isPlaying} />
            Ambiance Noël
          </div>
          <p
            className="mt-0.5 truncate text-sm font-semibold text-slate-50"
            title={currentTrack.title}
          >
            {currentTrack.title}
          </p>
          {currentTrack.dj && (
            <p className="mt-1 inline-flex max-w-full items-center gap-1 rounded-full border border-indigo-400/40 bg-indigo-500/15 px-2 py-0.5 text-[0.65rem] font-medium text-indigo-200">
              <span aria-hidden>🎶</span>
              <span className="truncate">Joker DJ · {currentTrack.dj}</span>
            </p>
          )}
        </div>

        {/* Contrôles */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prev}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
            aria-label="Morceau précédent"
          >
            <PrevIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/30 transition hover:scale-105 hover:bg-amber-300 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            aria-label={isPlaying ? "Mettre en pause" : "Lire la musique"}
          >
            {isPlaying ? (
              <PauseIcon className="h-5 w-5" />
            ) : (
              <PlayIcon className="h-5 w-5 translate-x-px" />
            )}
          </button>
          <button
            type="button"
            onClick={next}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
            aria-label="Morceau suivant"
          >
            <NextIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progression */}
      <div className="relative mt-4 flex items-center gap-3 text-[0.65rem] tabular-nums text-slate-400">
        <span className="w-8 text-right">{formatTime(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          onChange={(e) => seek(Number(e.target.value))}
          disabled={!duration}
          aria-label="Position dans le morceau"
          className="player-range flex-1"
          style={{ ["--fill" as string]: `${progress}%` }}
        />
        <span className="w-8">{formatTime(duration)}</span>
      </div>

      {/* Volume */}
      <div className="relative mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:text-amber-300"
          aria-label={
            muted || volume === 0 ? "Réactiver le son" : "Couper le son"
          }
        >
          <VolumeIcon className="h-4 w-4" muted={muted || volume === 0} />
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          onChange={(e) => {
            setVolume(Number(e.target.value));
            setMuted(false);
          }}
          aria-label="Volume"
          className="player-range w-24"
          style={{ ["--fill" as string]: `${volumePct}%` }}
        />
      </div>

      <audio
        ref={audioRef}
        src={currentTrack.src}
        preload="metadata"
        onEnded={next}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          setCurrentTime(0);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={(e) => {
          // L'élément se met aussi en pause en fin de piste : on ignore ce cas
          if (!e.currentTarget.ended) setIsPlaying(false);
        }}
      />
    </div>
  );
}
