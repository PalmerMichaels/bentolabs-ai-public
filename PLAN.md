# BentoLabs AI Clean-Room Implementation Plan

## Assigned Company

This repository path maps to BentoLabs AI: a monitoring and learning layer for long-running agents.

## Clean-Room Scope

- Build an original TypeScript demo that models long-running software agents with synthetic runs, events, observations, evaluations, and improvement recommendations.
- Use only the public high-level product description as inspiration: monitoring and learning for long-running agents.
- Avoid proprietary source, private data, logos, trademarks, marketing copy, visual design, or production integrations.
- Keep all data synthetic and all integrations mocked. The demo will not control real agents or connect to external systems.

## Product Workflow

1. Load synthetic long-running agent runs and telemetry events.
2. Evaluate each run for progress, stalled behavior, repeated tool failures, cost drift, and missing learning loops.
3. Generate monitoring incidents and operator recommendations.
4. Summarize cross-run learning signals into reusable playbook entries.
5. Expose the workflow through a runnable CLI with a human-readable report and JSON option.

## Milestones

1. Create project scaffolding with TypeScript, build, run, and test scripts.
2. Add synthetic seed data for representative agent runs and telemetry.
3. Implement validation and monitoring rules for long-running agent health.
4. Implement learning/playbook summarization from resolved incidents.
5. Add tests covering validation, incident generation, and learning summaries.
6. Document setup, commands, and clean-room limitations in `README.md`.
7. Run validation, commit on `main`, and push to `origin main`.
