// scripts/generateAdvent.ts
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import type { DailyAssignment } from "../lib/domain";
import { participants } from "../lib/data"; // 👈 on importe SEULEMENT les participants
import { generateMonthAssignmentsWithJokers } from "../lib/giftGenerator";

const YEAR = 2026;
const MONTH = 12; // décembre

// Usage :
//   pnpm generate:advent                       → régénère tout le mois
//   pnpm generate:advent --from=2026-12-02     → conserve les jours avant le 2
//                                                 décembre, régénère à partir de cette date
function main() {
  const outputPath = resolve(process.cwd(), "advent.json");

  const fromArg = process.argv
    .find((a) => a.startsWith("--from="))
    ?.slice("--from=".length);
  if (fromArg && !/^\d{4}-\d{2}-\d{2}$/.test(fromArg)) {
    throw new Error(`--from invalide (attendu AAAA-MM-JJ) : ${fromArg}`);
  }

  const frozen: DailyAssignment[] = fromArg
    ? (JSON.parse(readFileSync(outputPath, "utf-8")) as DailyAssignment[]).filter(
        (a) => a.date < fromArg
      )
    : [];
  if (fromArg) {
    console.log(`🔒 ${frozen.length} lignes conservées avant le ${fromArg}`);
  }

  const assignments: DailyAssignment[] = generateMonthAssignmentsWithJokers(
    participants,
    YEAR,
    MONTH,
    Math.random,
    500,
    frozen
  );

  // ⚠️ C'EST ICI qu'on écrit le JSON complet
  writeFileSync(outputPath, JSON.stringify(assignments, null, 2), "utf-8");

  // Ce log va UNIQUEMENT dans la console, PAS dans le fichier
  console.log(
    `✅ Advent généré : ${assignments.length} lignes écrites dans ${outputPath}`
  );
}

main();
