import test from "node:test";
import assert from "node:assert/strict";
import { DEMO_NOW, seedRuns } from "../src/seed.js";
import { buildMonitoringReport } from "../src/monitoring.js";
import { validateRuns } from "../src/validation.js";
import type { AgentRun } from "../src/types.js";

function cloneRuns(): AgentRun[] {
  return JSON.parse(JSON.stringify(seedRuns)) as AgentRun[];
}

test("seed data validates without blocking errors", () => {
  const result = validateRuns(seedRuns);
  assert.equal(result.valid, true);
  assert.equal(result.errors.length, 0);
});

test("monitoring report detects stalled retry loops", () => {
  const report = buildMonitoringReport(seedRuns, { now: DEMO_NOW });
  const migrationRun = report.runs.find((run) => run.runId === "run-migration-bento");

  assert.ok(migrationRun, "expected migration run in report");
  assert.equal(migrationRun.health, "critical");
  assert.ok(migrationRun.incidents.some((incident) => incident.ruleId === "stale-checkpoint"));
  assert.ok(migrationRun.incidents.some((incident) => incident.ruleId === "tool-error-loop"));
});

test("monitoring report detects budget drift", () => {
  const report = buildMonitoringReport(seedRuns, { now: DEMO_NOW });
  const budgetRun = report.runs.find((run) => run.runId === "run-budget-cobalt");

  assert.ok(budgetRun, "expected budget run in report");
  assert.ok(budgetRun.incidents.some((incident) => incident.ruleId === "cost-drift"));
  assert.equal(report.summary.highestRiskRunId, "run-migration-bento");
});

test("validation rejects telemetry assigned to the wrong run", () => {
  const runs = cloneRuns();
  const firstRun = runs[0];
  assert.ok(firstRun);
  const firstEvent = firstRun.events[0];
  assert.ok(firstEvent);
  firstEvent.runId = "different-run";

  const result = validateRuns(runs);
  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /belongs to different-run/);
});

test("learning playbook combines notes and repeated tool patterns", () => {
  const report = buildMonitoringReport(seedRuns, { now: DEMO_NOW });

  assert.ok(report.playbook.some((entry) => entry.id.startsWith("lesson:")));
  assert.ok(report.playbook.some((entry) => entry.id === "pattern:tool-timeout:schema-sandbox"));
});
