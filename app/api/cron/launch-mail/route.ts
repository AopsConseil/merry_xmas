// app/api/cron/launch-mail/route.ts
// Mail de lancement envoyé à toute l'équipe le 30 novembre.
import { NextResponse } from "next/server";
import sgMail from "@sendgrid/mail";
import { participants } from "@/lib/data";
import { buildLaunchEmail, launchEmailAttachments } from "@/lib/launchEmail";

export const runtime = "nodejs";

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const dryRun = url.searchParams.get("dryRun") === "1";
    const isProd = process.env.NODE_ENV === "production";

    const now = new Date();
    // En production : uniquement le 30 novembre
    if (isProd && !(now.getMonth() === 10 && now.getDate() === 30)) {
      return NextResponse.json(
        { status: "skipped", reason: "hors du 30 novembre" },
        { status: 200 }
      );
    }

    const siteUrl = process.env.NEXTAUTH_URL!;

    // En dev : uniquement Ivan
    const recipients = isProd
      ? participants
      : participants.filter((p) => p.email === "ivan.lilla@aops.fr");

    const messages = recipients
      .filter((p) => !!p.email)
      .map((p) => {
        const { subject, html, text } = buildLaunchEmail({
          firstName: p.firstName,
          siteUrl,
        });
        return {
          to: p.email!,
          from: process.env.SENDGRID_FROM_EMAIL!,
          subject,
          html,
          text,
          attachments: launchEmailAttachments,
        };
      });

    if (dryRun) {
      return NextResponse.json({
        status: "dry-run",
        count: messages.length,
        to: messages.map((m) => m.to),
      });
    }

    await sgMail.send(messages);
    return NextResponse.json({ status: "sent", count: messages.length });
  } catch (error) {
    console.error("Erreur envoi mail de lancement", error);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
