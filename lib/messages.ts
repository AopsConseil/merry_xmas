// lib/messages.ts
import type { DailyAssignment, Participant, JokerType } from "./domain";

function findParticipant(
  participants: Participant[],
  id: string
): Participant | undefined {
  return participants.find((p) => p.id === id);
}

export type DailyMessage = {
  title: string;
  subtitle?: string;
  details?: string;
};

// Vendredi : le Renne récupère les chocolats du samedi ; lundi : ceux du dimanche
function rennePickupDay(dateStr: string): string {
  const day = new Date(dateStr + "T00:00:00").getDay();
  if (day === 5) return "du samedi";
  if (day === 1) return "du dimanche";
  return "du week-end suivant";
}

function buildMessageForJoker(
  joker: JokerType,
  giverName: string,
  receiverName: string,
  date: string
): DailyMessage {
  switch (joker) {
    case "GENTILLESSE":
      return {
        title: `Aujourd’hui, tu donnes ton chocolat à ${receiverName} comme prévu 🍫`,
        subtitle: `💌 JOKER GENTILLESSE`,
        details: `👉 Accompagne-le d’un petit mot gentil.`,
      };
    case "RENNE":
      return {
        title: `Aujourd’hui, tu donnes ton chocolat à ${receiverName}, et tu deviens le Renne 🦌`,
        subtitle: `🦌 JOKER RENNE`,
        details: `👉 Tu récupères tous les chocolats ${rennePickupDay(date)} et, à 14 h, tu fais le tour de tous les bureaux pour les proposer à chacun.`,
      };
    case "DEFI":
      return {
        title: `Aujourd’hui, tu défies ${receiverName} avec ton chocolat en jeu 🎲`,
        subtitle: `🎲 JOKER DÉFI`,
        details: `👉 Propose un jeu (pierre-feuille-ciseaux, devinette, quiz…). Si tu gagnes, tu gardes le chocolat ; si tu perds, il est pour ${receiverName}.`,
      };
    case "ELFE":
      return {
        title: `Aujourd’hui, tu offres 20 minutes d’échange à ${receiverName} 🧝`,
        subtitle: `🧝 JOKER ELFE`,
        details: `👉 Sur un sujet de son choix (un dossier, une question métier, un conseil, une mini-formation). Le chocolat est donné quand même.`,
      };
    case "DJ":
      return {
        title: `Aujourd’hui, tu donnes ton chocolat à ${receiverName} comme d’habitude 🍫`,
        subtitle: `🎶 JOKER DJ`,
        details: `👉 Choisis un titre de Noël à ajouter à la playlist du site.`,
      };
    default:
      // Cas de secours : joker inconnu / non géré
      return {
        title: "Joker inconnu",
        details: "Aucun message n’est défini pour ce type de Joker.",
      };
  }
}

export function buildDailyMessage(
  assignment: DailyAssignment,
  participants: Participant[]
): DailyMessage | null {
  const giver = findParticipant(participants, assignment.giverId);
  const receiver = findParticipant(participants, assignment.receiverId);

  if (!giver || !receiver) return null;

  // Pas de joker → message standard
  if (!assignment.joker) {
    return {
      title: `Aujourd’hui, tu donnes ton chocolat à ${receiver.firstName} 🍫`,
      details: `Pas de joker pour toi aujourd’hui… mais le sourire de ${receiver.firstName}, c’est déjà un cadeau 😇`,
    };
  }

  return buildMessageForJoker(
    assignment.joker,
    giver.firstName,
    receiver.firstName,
    assignment.date
  );
}
