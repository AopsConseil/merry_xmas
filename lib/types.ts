import type { JokerType } from "./domain";

export const jokerStyles: Record<
  JokerType,
  { label: string; description: string; color: string }
> = {
  GENTILLESSE: {
    label: "JOKER GENTILLESSE",
    description: "Tu donnes ton chocolat avec un petit mot gentil 💌",
    color: "bg-emerald-900/60 text-emerald-100 border-emerald-500/60",
  },
  RENNE: {
    label: "JOKER RENNE",
    description:
      "Tu récupères tous les chocolats du week-end suivant et, à 14 h, tu fais le tour des bureaux pour les proposer à chacun 🦌",
    color: "bg-rose-900/60 text-rose-100 border-rose-500/60",
  },
  DEFI: {
    label: "JOKER DÉFI",
    description:
      "Tu proposes un jeu au destinataire, chocolat en jeu : si tu gagnes, tu le gardes ; si tu perds, il est pour lui 🎲",
    color: "bg-amber-900/60 text-amber-100 border-amber-500/60",
  },
  ELFE: {
    label: "JOKER ELFE",
    description:
      "Tu offres 20 minutes d’échange à la personne à qui tu devais ton chocolat, sur un sujet de son choix. Le chocolat est donné quand même 🧝",
    color: "bg-sky-900/60 text-sky-100 border-sky-500/60",
  },
  DJ: {
    label: "JOKER DJ",
    description:
      "Tu choisis un titre de Noël à ajouter à la playlist du site, et tu donnes ton chocolat comme d’habitude 🎶",
    color: "bg-indigo-900/60 text-indigo-100 border-indigo-500/60",
  },
};
