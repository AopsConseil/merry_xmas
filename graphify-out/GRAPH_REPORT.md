# Graph Report - merry-christmas.aops.fr  (2026-11-26)

## Corpus Check
- 59 files · ~474,496 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .ico 1, .css 1)

## Summary
- 197 nodes · 290 edges · 29 communities (12 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Daily Assignment UI
- Project Configuration
- Advent Home Experience
- Joker Assignment Engine
- TypeScript Compiler Setup
- Scheduled Reminder Route
- Gift Assignment Logic
- Development Dependencies
- Runtime Dependencies
- AOPS Brand Assets
- Package Workspace Rules
- Project Documentation
- PostCSS Styling Setup
- Deployment Schedule
- Anna Portrait Asset
- Charlotte Portrait Asset
- Eliot Portrait Asset
- Florence Portrait Asset
- FX Portrait Asset
- Ivan Joker Illustration
- JC Portrait Asset
- Josephine Portrait Asset
- JP Portrait Asset
- Maxime Portrait Asset
- Nathalie Portrait Asset
- Sebastien Portrait Asset
- Sylvain Portrait Asset
- Vincent Portrait Asset

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `DailyAssignment` - 8 edges
3. `next` - 8 edges
4. `Logo()` - 7 edges
5. `JokerType` - 7 edges
6. `tryGiveGentilToReceiver()` - 7 edges
7. `assignJokersForAllWeeks()` - 7 edges
8. `Participant` - 6 edges
9. `generateMonthAssignmentsWithJokers()` - 6 edges
10. `getWeekKey()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `AOPS Conseil app icon (192 × 192)` --conceptually_related_to--> `AOPS Conseil logo`  [INFERRED]
  app/android-chrome-192x192.png → images/logos/aops_conseil.png
- `AOPS Conseil app icon (512 × 512)` --conceptually_related_to--> `AOPS Conseil logo`  [INFERRED]
  app/android-chrome-512x512.png → images/logos/aops_conseil.png
- `AOPS Conseil Apple touch icon` --conceptually_related_to--> `AOPS Conseil logo`  [INFERRED]
  app/apple-touch-icon.png → images/logos/aops_conseil.png
- `AOPS Conseil favicon (16 × 16)` --conceptually_related_to--> `AOPS Conseil logo`  [INFERRED]
  app/favicon-16x16.png → images/logos/aops_conseil.png
- `AOPS Conseil favicon (32 × 32)` --conceptually_related_to--> `AOPS Conseil logo`  [INFERRED]
  app/favicon-32x32.png → images/logos/aops_conseil.png

## Import Cycles
- None detected.

## Communities (29 total, 17 thin omitted)

### Community 0 - "Daily Assignment UI"
Cohesion: 0.12
Nodes (26): getFirstName(), getWeekKey(), groupByWeek(), JokerBuckets, JokersAdminPage(), makeEmptyBuckets(), PersonWeekStats, WEEK_JOKERS (+18 more)

### Community 1 - "Project Configuration"
Cohesion: 0.09
Nodes (21): eslintConfig, name, private, scripts, build, dev, generate:advent, lint (+13 more)

### Community 2 - "Advent Home Experience"
Cohesion: 0.13
Nodes (17): adventDays, dynamic, getWeekdayForDecemberDay(), HomePage(), weekdayLabels, ChristmasPlayer(), getRandomIndex(), Track (+9 more)

### Community 3 - "Joker Assignment Engine"
Cohesion: 0.29
Nodes (18): assignJokersForAllWeeks(), assignWeeklyJokers(), baseAssignJokersForAllWeeks(), buildWeekStates(), getOrCreateWeekState(), checkGentilCoverage(), computeGentilMissing(), ensureEveryoneGetsGentil() (+10 more)

### Community 4 - "TypeScript Compiler Setup"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "Scheduled Reminder Route"
Cohesion: 0.15
Nodes (11): buildDateKey(), buildEmailContent(), GET(), getDateFromRequest(), runtime, geistMono, geistSans, metadata (+3 more)

### Community 6 - "Gift Assignment Logic"
Cohesion: 0.25
Nodes (10): participants, assignRennes(), generateConstrainedDerangement(), generateDailyAssignments(), generateDailyAssignmentsWithPreviousDay(), generateDerangement(), generateMonthAssignmentsWithJokers(), RENNE_DATES (+2 more)

### Community 7 - "Development Dependencies"
Cohesion: 0.20
Nodes (10): devDependencies, baseline-browser-mapping, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/react (+2 more)

### Community 8 - "Runtime Dependencies"
Cohesion: 0.29
Nodes (7): dependencies, clsx, next, react, react-dom, @sendgrid/mail, tsx

### Community 9 - "AOPS Brand Assets"
Cohesion: 0.33
Nodes (6): AOPS Conseil app icon (192 × 192), AOPS Conseil app icon (512 × 512), AOPS Conseil Apple touch icon, AOPS Conseil favicon (16 × 16), AOPS Conseil favicon (32 × 32), AOPS Conseil logo

### Community 10 - "Package Workspace Rules"
Cohesion: 0.50
Nodes (4): pnpm Workspace Configuration, Allowed Build Dependencies, Dependency Version Overrides, Minimum Release Age Exclusions

### Community 11 - "Project Documentation"
Cohesion: 0.50
Nodes (4): Project README, create-next-app, Next.js Project, Vercel Deployment

## Knowledge Gaps
- **102 isolated node(s):** `WEEK_JOKERS`, `WeekGroup`, `JokerBuckets`, `PersonWeekStats`, `runtime` (+97 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 112 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Scheduled Reminder Route` to `Daily Assignment UI`, `Project Configuration`, `Advent Home Experience`?**
  _High betweenness centrality (0.245) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Development Dependencies` to `Project Configuration`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `DailyAssignment` connect `Daily Assignment UI` to `Joker Assignment Engine`, `Gift Assignment Logic`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **What connects `WEEK_JOKERS`, `WeekGroup`, `JokerBuckets` to the rest of the system?**
  _102 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Daily Assignment UI` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Should `Project Configuration` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `Advent Home Experience` be split into smaller, more focused modules?**
  _Cohesion score 0.1341991341991342 - nodes in this community are weakly interconnected._