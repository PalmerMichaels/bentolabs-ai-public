import type { AgentEvent, AgentRun, ValidationResult } from "./types.js";

function isValidDate(value: string): boolean {
  return Number.isFinite(Date.parse(value));
}

function hasLearningNote(events: AgentEvent[]): boolean {
  return events.some((event) => event.kind === "learning_note");
}

export function validateRuns(runs: AgentRun[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const runIds = new Set<string>();
  const eventIds = new Set<string>();

  for (const run of runs) {
    if (!run.id.trim()) {
      errors.push("Run id is required.");
    }

    if (runIds.has(run.id)) {
      errors.push(`Duplicate run id: ${run.id}`);
    }
    runIds.add(run.id);

    if (!run.name.trim()) {
      errors.push(`Run ${run.id} is missing a name.`);
    }

    if (!run.owner.trim()) {
      errors.push(`Run ${run.id} is missing an owner.`);
    }

    if (!isValidDate(run.startedAt)) {
      errors.push(`Run ${run.id} has an invalid startedAt value.`);
    }

    if (!isValidDate(run.lastCheckpointAt)) {
      errors.push(`Run ${run.id} has an invalid lastCheckpointAt value.`);
    }

    if (run.expectedStepIntervalMinutes <= 0) {
      errors.push(`Run ${run.id} expectedStepIntervalMinutes must be positive.`);
    }

    if (run.budgetUsd <= 0) {
      errors.push(`Run ${run.id} budgetUsd must be positive.`);
    }

    if (run.successCriteria.length === 0) {
      warnings.push(`Run ${run.id} has no success criteria.`);
    }

    if (run.events.length === 0) {
      warnings.push(`Run ${run.id} has no telemetry events.`);
    }

    if ((run.status === "completed" || run.status === "error") && !hasLearningNote(run.events)) {
      warnings.push(`Run ${run.id} finished without a learning note.`);
    }

    const startedAtMs = Date.parse(run.startedAt);
    let previousEventAtMs = Number.NEGATIVE_INFINITY;

    for (const event of run.events) {
      if (!event.id.trim()) {
        errors.push(`Run ${run.id} has an event without an id.`);
      }

      if (eventIds.has(event.id)) {
        errors.push(`Duplicate event id: ${event.id}`);
      }
      eventIds.add(event.id);

      if (event.runId !== run.id) {
        errors.push(`Event ${event.id} belongs to ${event.runId}, expected ${run.id}.`);
      }

      if (!event.summary.trim()) {
        errors.push(`Event ${event.id} has an empty summary.`);
      }

      if (!isValidDate(event.at)) {
        errors.push(`Event ${event.id} has an invalid timestamp.`);
        continue;
      }

      const eventAtMs = Date.parse(event.at);
      if (Number.isFinite(startedAtMs) && eventAtMs < startedAtMs) {
        errors.push(`Event ${event.id} occurs before run ${run.id} started.`);
      }

      if (eventAtMs < previousEventAtMs) {
        errors.push(`Run ${run.id} events are not in timestamp order near ${event.id}.`);
      }
      previousEventAtMs = eventAtMs;

      if (event.progressDelta !== undefined && (event.progressDelta < 0 || event.progressDelta > 1)) {
        errors.push(`Event ${event.id} progressDelta must be between 0 and 1.`);
      }

      if (event.costUsd !== undefined && event.costUsd < 0) {
        errors.push(`Event ${event.id} costUsd cannot be negative.`);
      }

      if (event.kind === "tool_error" && !event.toolName?.trim()) {
        warnings.push(`Tool error event ${event.id} does not name a tool.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}
