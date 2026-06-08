# BentoLabs AI Clean-Room Demo

This repository contains an original TypeScript demo inspired only by the public high-level description of BentoLabs AI: a monitoring and learning layer for long-running agents.

The app loads synthetic long-running agent telemetry, validates the data, detects operational risks, and turns repeated patterns into reusable playbook suggestions.

## What It Demonstrates

- Synthetic agent run ingestion with checkpoints, decisions, tool errors, operator notes, and learning notes.
- Validation for malformed run and event data.
- Monitoring rules for stale checkpoints, flat progress, repeated tool failures, cost drift, and missing learning loops.
- A learning layer that extracts playbook entries from resolved notes and recurring tool-error patterns.
- A CLI report in either human-readable text or JSON.

## Clean-Room Disclaimer

This is not the real BentoLabs AI product and does not use proprietary source, private data, trademarks, logos, branding, visual design, marketing copy, or production integrations.

All agent runs, costs, events, owners, tools, and recommendations are synthetic. The demo does not control real agents, monitor production infrastructure, bypass access controls, provide legal or financial guarantees, or integrate with external services.

## Setup

```bash
npm install
```

## Run

```bash
npm run dev
```

Print JSON:

```bash
npm run dev -- --json
```

Filter to one synthetic run:

```bash
npm run dev -- --run run-migration-bento
```

Use a custom evaluation timestamp:

```bash
npm run dev -- --now 2026-06-08T16:00:00.000Z
```

## Validate

```bash
npm run check
npm test
```

`npm run check` performs strict TypeScript validation. `npm test` builds the project and runs Node's built-in test runner against the compiled test files.

## Project Structure

- `PLAN.md` documents the clean-room scope and implementation milestones.
- `src/seed.ts` contains deterministic synthetic sample data.
- `src/validation.ts` validates run and event data.
- `src/monitoring.ts` evaluates health, incidents, risk scores, and playbook entries.
- `src/format.ts` formats the CLI report.
- `tests/monitoring.test.ts` covers validation, incident generation, budget drift, and learning summaries.
