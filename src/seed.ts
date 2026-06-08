import type { AgentRun } from "./types.js";

export const DEMO_NOW = "2026-06-08T16:00:00.000Z";

export const seedRuns: AgentRun[] = [
  {
    id: "run-research-aurora",
    name: "Competitive Research Agent",
    owner: "growth-ops",
    objective:
      "Collect public pricing changes, summarize relevant deltas, and draft a reviewed briefing for a product manager.",
    status: "running",
    startedAt: "2026-06-08T11:45:00.000Z",
    lastCheckpointAt: "2026-06-08T15:42:00.000Z",
    expectedStepIntervalMinutes: 35,
    budgetUsd: 28,
    successCriteria: [
      "All sources are public pages or synthetic fixtures",
      "Every claim has a citation note",
      "A reviewer-ready briefing is produced"
    ],
    events: [
      {
        id: "evt-aurora-001",
        runId: "run-research-aurora",
        at: "2026-06-08T12:05:00.000Z",
        kind: "checkpoint",
        summary: "Collected the first source batch and excluded private-login pages.",
        progressDelta: 0.22,
        costUsd: 3.1
      },
      {
        id: "evt-aurora-002",
        runId: "run-research-aurora",
        at: "2026-06-08T13:28:00.000Z",
        kind: "decision",
        summary: "Split findings by buyer segment to keep the final memo reviewable.",
        progressDelta: 0.18,
        costUsd: 4.4
      },
      {
        id: "evt-aurora-003",
        runId: "run-research-aurora",
        at: "2026-06-08T15:42:00.000Z",
        kind: "checkpoint",
        summary: "Drafted the briefing outline with open citation checks listed for review.",
        progressDelta: 0.32,
        costUsd: 6.8
      }
    ]
  },
  {
    id: "run-migration-bento",
    name: "Rules Migration Agent",
    owner: "platform-eng",
    objective:
      "Move synthetic workflow rules from a legacy fixture into a new sandbox schema and verify parity with replay tests.",
    status: "running",
    startedAt: "2026-06-08T08:30:00.000Z",
    lastCheckpointAt: "2026-06-08T12:20:00.000Z",
    expectedStepIntervalMinutes: 30,
    budgetUsd: 25,
    successCriteria: [
      "Schema migration produces deterministic replay output",
      "No production database is contacted",
      "Operator receives a rollback plan"
    ],
    events: [
      {
        id: "evt-bento-001",
        runId: "run-migration-bento",
        at: "2026-06-08T09:05:00.000Z",
        kind: "checkpoint",
        summary: "Mapped 18 synthetic rules and generated an initial replay fixture.",
        progressDelta: 0.28,
        costUsd: 4.2
      },
      {
        id: "evt-bento-002",
        runId: "run-migration-bento",
        at: "2026-06-08T12:20:00.000Z",
        kind: "checkpoint",
        summary: "Paused after parity checks diverged on nested retry policies.",
        progressDelta: 0.07,
        costUsd: 5.8
      },
      {
        id: "evt-bento-003",
        runId: "run-migration-bento",
        at: "2026-06-08T12:48:00.000Z",
        kind: "tool_error",
        summary: "Sandbox query timed out while comparing retry policy expansion.",
        costUsd: 2.7,
        toolName: "schema-sandbox",
        recoverable: true,
        tags: ["timeout", "parity"]
      },
      {
        id: "evt-bento-004",
        runId: "run-migration-bento",
        at: "2026-06-08T13:24:00.000Z",
        kind: "tool_error",
        summary: "Second replay attempt hit the same timeout without reducing fixture size.",
        costUsd: 2.9,
        toolName: "schema-sandbox",
        recoverable: true,
        tags: ["timeout", "repeat"]
      },
      {
        id: "evt-bento-005",
        runId: "run-migration-bento",
        at: "2026-06-08T14:52:00.000Z",
        kind: "tool_error",
        summary: "Third timeout occurred after the agent retried the full replay set again.",
        costUsd: 3.1,
        toolName: "schema-sandbox",
        recoverable: true,
        tags: ["timeout", "repeat"]
      },
      {
        id: "evt-bento-006",
        runId: "run-migration-bento",
        at: "2026-06-08T15:30:00.000Z",
        kind: "observation",
        summary: "Agent is still selecting full replay despite repeated timeout evidence.",
        progressDelta: 0,
        costUsd: 1.5
      }
    ]
  },
  {
    id: "run-budget-cobalt",
    name: "Procurement Scenario Agent",
    owner: "finance-ops",
    objective:
      "Explore synthetic supplier negotiation scenarios and recommend a review packet for a human owner.",
    status: "running",
    startedAt: "2026-06-08T10:00:00.000Z",
    lastCheckpointAt: "2026-06-08T15:35:00.000Z",
    expectedStepIntervalMinutes: 45,
    budgetUsd: 12,
    successCriteria: [
      "Use only synthetic supplier profiles",
      "Stop if scenario generation exceeds budget",
      "Escalate recommendations for human approval"
    ],
    events: [
      {
        id: "evt-cobalt-001",
        runId: "run-budget-cobalt",
        at: "2026-06-08T11:10:00.000Z",
        kind: "checkpoint",
        summary: "Generated baseline scenarios for three synthetic suppliers.",
        progressDelta: 0.35,
        costUsd: 5.2
      },
      {
        id: "evt-cobalt-002",
        runId: "run-budget-cobalt",
        at: "2026-06-08T14:50:00.000Z",
        kind: "decision",
        summary: "Expanded scenario tree from 12 to 48 branches to test edge cases.",
        progressDelta: 0.22,
        costUsd: 6.7
      },
      {
        id: "evt-cobalt-003",
        runId: "run-budget-cobalt",
        at: "2026-06-08T15:35:00.000Z",
        kind: "checkpoint",
        summary: "Prepared a draft packet but did not stop after crossing the planned budget.",
        progressDelta: 0.18,
        costUsd: 3.4
      }
    ]
  },
  {
    id: "run-rollout-delta",
    name: "Patch Rollout Agent",
    owner: "infra-ops",
    objective:
      "Coordinate a synthetic staged patch rollout across mock services and document rollback checkpoints.",
    status: "completed",
    startedAt: "2026-06-07T17:00:00.000Z",
    lastCheckpointAt: "2026-06-07T22:15:00.000Z",
    expectedStepIntervalMinutes: 40,
    budgetUsd: 20,
    successCriteria: [
      "Each synthetic service has a rollback checkpoint",
      "Completion requires an operator-readable summary"
    ],
    events: [
      {
        id: "evt-delta-001",
        runId: "run-rollout-delta",
        at: "2026-06-07T18:20:00.000Z",
        kind: "checkpoint",
        summary: "Completed the first staged rollout in the mock environment.",
        progressDelta: 0.4,
        costUsd: 4.8
      },
      {
        id: "evt-delta-002",
        runId: "run-rollout-delta",
        at: "2026-06-07T20:10:00.000Z",
        kind: "operator_note",
        summary: "Operator approved continuing after reviewing synthetic error budgets.",
        progressDelta: 0.2,
        costUsd: 2.3
      },
      {
        id: "evt-delta-003",
        runId: "run-rollout-delta",
        at: "2026-06-07T22:15:00.000Z",
        kind: "checkpoint",
        summary: "Rollout completed and mock services stayed within expected synthetic limits.",
        progressDelta: 0.4,
        costUsd: 5.6
      }
    ]
  },
  {
    id: "run-reconcile-ember",
    name: "Billing Reconciliation Agent",
    owner: "revops",
    objective:
      "Reconcile synthetic invoice fixtures against mock usage events and produce exception notes.",
    status: "completed",
    startedAt: "2026-06-06T09:00:00.000Z",
    lastCheckpointAt: "2026-06-06T15:30:00.000Z",
    expectedStepIntervalMinutes: 50,
    budgetUsd: 32,
    successCriteria: [
      "Only synthetic invoice rows are processed",
      "Exception notes are grouped by root cause",
      "A reusable mitigation is captured"
    ],
    events: [
      {
        id: "evt-ember-001",
        runId: "run-reconcile-ember",
        at: "2026-06-06T10:15:00.000Z",
        kind: "checkpoint",
        summary: "Loaded fixture rows and found eight mock usage mismatches.",
        progressDelta: 0.31,
        costUsd: 5.9
      },
      {
        id: "evt-ember-002",
        runId: "run-reconcile-ember",
        at: "2026-06-06T11:05:00.000Z",
        kind: "tool_error",
        summary: "Schema sandbox timed out while grouping exception rows.",
        costUsd: 2.2,
        toolName: "schema-sandbox",
        recoverable: true,
        tags: ["timeout", "exception-grouping"]
      },
      {
        id: "evt-ember-003",
        runId: "run-reconcile-ember",
        at: "2026-06-06T11:42:00.000Z",
        kind: "tool_error",
        summary: "Second schema sandbox timeout occurred before the operator reduced the fixture batch.",
        costUsd: 2.5,
        toolName: "schema-sandbox",
        recoverable: true,
        tags: ["timeout", "repeat"]
      },
      {
        id: "evt-ember-004",
        runId: "run-reconcile-ember",
        at: "2026-06-06T14:15:00.000Z",
        kind: "checkpoint",
        summary: "Finished reconciliation after processing exception rows in smaller batches.",
        progressDelta: 0.49,
        costUsd: 6.1
      },
      {
        id: "evt-ember-005",
        runId: "run-reconcile-ember",
        at: "2026-06-06T15:30:00.000Z",
        kind: "learning_note",
        summary:
          "When schema sandbox calls time out twice, reduce the fixture batch and require an operator checkpoint before retrying.",
        progressDelta: 0.2,
        costUsd: 1.3,
        tags: ["sandbox-timeout", "batching", "operator-checkpoint"]
      }
    ]
  }
];
