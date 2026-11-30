// lib/launchEmail.ts
// Mail de lancement du calendrier de l'Avent (30 novembre)
import { EMAIL_LOGO_BASE64, EMAIL_LOGO_CID } from "./emailLogo";

const NAVY = "#1e3a6e";
const ORANGE = "#e07030";
const CREAM = "#ffffff";

/** Pièce jointe "inline" du logo, à ajouter à l'envoi SendGrid. */
export const launchEmailAttachments = [
  {
    content: EMAIL_LOGO_BASE64,
    filename: "aops-conseil.png",
    type: "image/png",
    disposition: "inline" as const,
    content_id: EMAIL_LOGO_CID,
  },
];

export function buildLaunchEmail(params: {
  firstName?: string;
  siteUrl: string;
}) {
  const { firstName, siteUrl } = params;
  const greeting = firstName ? `Bonjour ${firstName},` : "Bonjour,";

  const subject = "🎄 Demain, le calendrier de l'Avent AOPS s'ouvre !";

  const jokers: [string, string, string, string][] = [
    ["💌", "Gentillesse", "#e8f7ee", "Tu donnes ton chocolat avec un petit mot gentil."],
    [
      "🦌",
      "Renne",
      "#fdeaea",
      "Tu récupères les chocolats du week-end (samedi le vendredi, dimanche le lundi) et, à 14 h, tu fais le tour des bureaux pour les proposer à chacun.",
    ],
    [
      "🎲",
      "Défi",
      "#fff3dc",
      "Tu proposes un jeu au destinataire (pierre-feuille-ciseaux, devinette, quiz…) avec le chocolat en jeu. Si tu gagnes, tu le gardes. Si tu perds, il est pour lui.",
    ],
    [
      "🧝",
      "Elfe",
      "#e6f3fb",
      "Tu offres 20 minutes d'échange à la personne à qui tu devais ton chocolat, sur un sujet de son choix. Le chocolat est donné quand même.",
    ],
    [
      "🎶",
      "DJ",
      "#ece9fb",
      "Tu choisis un titre de Noël à ajouter à la playlist du site, et tu donnes ton chocolat comme d'habitude.",
    ],
  ];

  const jokerCards = jokers
    .map(
      ([icon, name, bg, text]) => `
        <tr>
          <td style="padding:0 0 10px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${bg};border-radius:12px;">
              <tr>
                <td width="56" align="center" valign="middle" style="padding:12px 0 12px 12px;font-size:28px;line-height:1;">${icon}</td>
                <td valign="middle" style="padding:12px 16px 12px 8px;font-size:14px;line-height:1.5;color:#1f2937;text-align:left;">
                  <strong style="color:${NAVY};">Joker ${name}</strong><br />${text}
                </td>
              </tr>
            </table>
          </td>
        </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="fr">
<body style="margin:0;padding:0;background:${CREAM};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1f2937;">

          <!-- Bandeau -->
          <tr>
            <td align="center" style="background:${NAVY};padding:10px;color:#ffffff;font-size:13px;letter-spacing:3px;text-transform:uppercase;">
              ❄️ &nbsp;Calendrier de l'Avent 2026&nbsp; ❄️
            </td>
          </tr>

          <!-- Logo -->
          <tr>
            <td align="center" style="padding:28px 24px 8px 24px;">
              <img src="cid:${EMAIL_LOGO_CID}" alt="AOPS Conseil" width="200" style="display:block;margin:0 auto;width:200px;max-width:60%;height:auto;border:0;" />
            </td>
          </tr>

          <!-- Titre -->
          <tr>
            <td align="center" style="padding:16px 32px 0 32px;">
              <h1 style="margin:0;font-size:26px;line-height:1.25;color:${NAVY};">
                🎄 Demain, c'est parti&nbsp;!
              </h1>
              <p style="margin:10px 0 0 0;font-size:16px;color:#4b5563;">
                Le calendrier de l'Avent chocolaté d'AOPS s'ouvre le<br />
                <strong style="color:${ORANGE};">mardi 1<sup>er</sup> décembre</strong>
              </p>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td align="center" style="padding:24px 32px 0 32px;font-size:15px;line-height:1.6;">
              <p style="margin:0 0 12px 0;">${greeting}</p>
              <p style="margin:0;">
                Les fêtes approchent, et chez AOPS, elles ont un goût de chocolat 🍫<br />
                Un peu de gourmandise, de surprises et de bonne humeur à partager chaque jour.
              </p>
            </td>
          </tr>

          <!-- Principe -->
          <tr>
            <td style="padding:24px 32px 0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:12px;">
                <tr>
                  <td style="padding:16px 20px;font-size:14px;line-height:1.6;">
                    <p style="margin:0 0 8px 0;text-align:center;font-weight:700;color:${NAVY};font-size:16px;">Le principe</p>
                    <p style="margin:0 0 6px 0;">🍫 Chaque jour ouvré, du 1<sup>er</sup> au 24 décembre, tu offres un chocolat à la personne désignée par le site.</p>
                    <p style="margin:0 0 6px 0;">🔒 Les cases s'ouvrent jour par jour : les jours à venir restent verrouillés.</p>
                    <p style="margin:0 0 6px 0;">📬 Chaque matin, tu reçois un mail avec le lien de la page du jour.</p>
                    <p style="margin:0;">🤫 Chut&nbsp;: garde le secret, ne dévoile pas à qui tu donnes&nbsp;!</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Jokers -->
          <tr>
            <td align="center" style="padding:28px 32px 8px 32px;">
              <h2 style="margin:0;font-size:20px;color:${NAVY};">Et parfois… un Joker s'active 🃏</h2>
              <p style="margin:6px 0 0 0;font-size:14px;color:#6b7280;">Il change la règle du jour.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 32px 0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                ${jokerCards}
              </table>
            </td>
          </tr>

          <!-- Bouton -->
          <tr>
            <td align="center" style="padding:20px 32px 8px 32px;">
              <a href="${siteUrl}" style="display:inline-block;background:${ORANGE};color:#ffffff;font-weight:700;font-size:16px;text-decoration:none;padding:14px 30px;border-radius:999px;">
                Découvrir le calendrier 🎁
              </a>
            </td>
          </tr>

          <!-- Renne -->
          <tr>
            <td align="center" style="padding:16px 32px 0 32px;font-size:14px;line-height:1.6;color:#4b5563;">
              🦌 Rendez-vous les <strong>vendredis et lundis 4, 7, 11, 14, 18 et 21 décembre</strong> :<br />
              un Renne fera la tournée des bureaux à 14&nbsp;h.
            </td>
          </tr>

          <!-- Signature -->
          <tr>
            <td align="center" style="padding:24px 32px 28px 32px;font-size:15px;line-height:1.6;">
              Excellent mois de décembre à toutes et à tous,<br />
              <strong style="color:${NAVY};">Joyeux Avent&nbsp;! 🎅</strong>
            </td>
          </tr>

          <!-- Pied -->
          <tr>
            <td align="center" style="background:#f3f4f6;padding:14px;font-size:11px;color:#9ca3af;">
              Calendrier de l'Avent Chocolat – AOPS Conseil 🎄🍫<br />
              <a href="${siteUrl}" style="color:#9ca3af;">${siteUrl.replace(/^https?:\/\//, "")}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `${greeting}

Demain, mardi 1er décembre, le calendrier de l'Avent AOPS s'ouvre !

Chaque jour ouvré, du 1er au 24 décembre, tu offres un chocolat à la personne désignée par le site. Les cases s'ouvrent jour par jour. Chaque matin, tu reçois un mail avec le lien du jour. Garde le secret !

Les Jokers : Gentillesse, Renne, Défi, Elfe, DJ.
Les vendredis et lundis 4, 7, 11, 14, 18 et 21 décembre, un Renne fait la tournée des bureaux à 14 h.

Le calendrier : ${siteUrl}

Joyeux Avent !`;

  return { subject, html, text };
}
