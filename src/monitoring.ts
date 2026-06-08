import type {
  AgentEvent,
  AgentRun,
  HealthState,
  MonitoringIncident,
  MonitoringReport,
  PlaybookEntry,
  ReportOptions,
  RunHealthCard,
  Severity
} from "./types.js";
import { validateRuns } from "./validation.js";

const severityWeights: Record<Severity, number> = {
  low: 10,
  medium: 25,
  high: 50,
  critical: 75
};

function toDate(value: string | Date | undefined): Date {
  if (value instanceof Date) {
    return value;
  }

  return value ? new Date(value) : new Date();
}

function minutesBetween(earlier: string, later: Date): number {
  return Math.max(0, (later.getTime() - Date.parse(earlier)) / 60000);
}

function totalRunCost(run: AgentRun): number {
  return Number(run.events.reduce((total, event) => total + (event.costUsd ?? 0), 0).toFixed(2));
}

function totalProgress(run: AgentRun): number {
  const progress = run.events.reduce((total, event) => total + (event.progressDelta ?? 0), 0);
  return Number(Math.min(1, progress).toFixed(2));
}

function eventsWithin(run: AgentRun, now: Date, minutes: number): AgentEvent[] {
  return run.events.filter((event) => {
    const eventAtMs = Date.parse(event.at);
    return eventAtMs <= now.getTime() && now.getTime() - eventAtMs <= minutes * 60000;
  });
}

function createIncident(input: Omit<MonitoringIncident, "id" | "detectedAt"> & { detectedAt: Date }): MonitoringIncident {
  return {
    ...input,
    id: `${input.runId}:${input.ruleId}`,
    detectedAt: input.detectedAt.toISOString()
  };
}

function healthFromRisk(riskScore: number): HealthState {
  if (riskScore >= 80) {
    return "critical";
  }

  if (riskScore >= 50) {
    return "attention";
  }

  if (riskScore >= 25) {
    return "watch";
  }

  return "healthy";
}

function riskFromIncidents(incidents: MonitoringIncident[]): number {
  const rawScore = incidents.reduce((total, incident) => total + severityWeights[incident.severity], 0);
  return Math.min(100, rawScore);
}

export function evaluateRun(run: AgentRun, now: string | Date = new Date()): RunHealthCard {
  const detectedAt = toDate(now);
  const incidents: MonitoringIncident[] = [];
  const totalCostUsd = totalRunCost(run);
  const progress = totalProgress(run);

  if (run.status === "running") {
    const minutesSinceCheckpoint = minutesBetween(run.lastCheckpointAt, detectedAt);
    const staleThreshold = run.expectedStepIntervalMinutes * 2;

    if (minutesSinceCheckpoint > staleThreshold) {
      const severity: Severity = minutesSinceCheckpoint > staleThreshold * 2 ? "critical" : "high";
      incidents.push(
        createIncident({
          runId: run.id,
          ruleId: "stale-checkpoint",
          severity,
          title: "Run has missed expected checkpoints",
          detail: `${run.name} has gone ${Math.round(minutesSinceCheckpoint)} minutes without a checkpoint; expected cadence is ${run.expectedStepIntervalMinutes} minutes.`,
          evidence: [`Last checkpoint: ${run.lastCheckpointAt}`, `Status: ${run.status}`],
          recommendation:
            "Ask the agent for a compact state summary, require a new checkpoint, and pause autonomous retries if it cannot explain current progress.",
          detectedAt
        })
      );
    }

    const recentWindowMinutes = Math.max(120, run.expectedStepIntervalMinutes * 4);
    const recentEvents = eventsWithin(run, detectedAt, recentWindowMinutes);
    const recentProgress = recentEvents.reduce((total, event) => total + (event.progressDelta ?? 0), 0);

    if (recentEvents.length > 0 && recentProgress < 0.05) {
      incidents.push(
        createIncident({
          runId: run.id,
          ruleId: "flat-progress",
          severity: "medium",
          title: "Recent activity is not producing progress",
          detail: `${run.name} emitted ${recentEvents.length} recent event(s) but only ${recentProgress.toFixed(2)} progress delta.`,
          evidence: recentEvents.slice(-3).map((event) => `${event.at}: ${event.summary}`),
          recommendation:
            "Switch from autonomous execution to a bounded recovery step with a smaller task batch and an explicit success criterion.",
          detectedAt
        })
      );
    }
  }

  const toolErrorWindow = run.status === "running" ? eventsWithin(run, detectedAt, 240) : run.events;
  const repeatedToolErrors = toolErrorWindow.filter((event) => event.kind === "tool_error");
  if (repeatedToolErrors.length >= 2) {
    const uniqueTools = [...new Set(repeatedToolErrors.map((event) => event.toolName ?? "unnamed-tool"))];
    const severity: Severity = repeatedToolErrors.length >= 3 && run.status === "running" ? "critical" : "high";

    incidents.push(
      createIncident({
        runId: run.id,
        ruleId: "tool-error-loop",
        severity,
        title: "Repeated tool failures detected",
        detail: `${run.name} saw ${repeatedToolErrors.length} tool errors involving ${uniqueTools.join(", ")}.`,
        evidence: repeatedToolErrors.slice(-3).map((event) => `${event.at}: ${event.toolName ?? "unnamed tool"} - ${event.summary}`),
        recommendation:
          "Stop unbounded retries, reduce the input batch, and require an operator checkpoint before the next tool call.",
        detectedAt
      })
    );
  }

  if (run.status === "running" && totalCostUsd >= run.budgetUsd * 0.85) {
    const overBudget = totalCostUsd > run.budgetUsd;
    incidents.push(
      createIncident({
        runId: run.id,
        ruleId: "cost-drift",
        severity: overBudget ? "high" : "medium",
        title: overBudget ? "Run has exceeded its planned budget" : "Run is nearing its planned budget",
        detail: `${run.name} has spent $${totalCostUsd.toFixed(2)} against a $${run.budgetUsd.toFixed(2)} budget.`,
        evidence: [`Total synthetic cost: $${totalCostUsd.toFixed(2)}`, `Budget: $${run.budgetUsd.toFixed(2)}`],
        recommendation:
          "Require a budget-aware continuation decision and ask the agent to prune low-value branches before more execution.",
        detectedAt
      })
    );
  }

  if ((run.status === "completed" || run.status === "error") && !run.events.some((event) => event.kind === "learning_note")) {
    incidents.push(
      createIncident({
        runId: run.id,
        ruleId: "missing-learning-loop",
        severity: "medium",
        title: "Finished run lacks a learning note",
        detail: `${run.name} finished without recording reusable lessons for future runs.`,
        evidence: [`Status: ${run.status}`, `Last checkpoint: ${run.lastCheckpointAt}`],
        recommendation:
          "Capture what changed, what failed, and what the next similar agent should do differently before archiving the run.",
        detectedAt
      })
    );
  }

  const riskScore = riskFromIncidents(incidents);
  return {
    runId: run.id,
    runName: run.name,
    owner: run.owner,
    status: run.status,
    health: healthFromRisk(riskScore),
    riskScore,
    totalCostUsd,
    progress,
    incidents
  };
}

function buildPlaybookEntries(runs: AgentRun[], incidents: MonitoringIncident[]): PlaybookEntry[] {
  const entries: PlaybookEntry[] = [];

  for (const run of runs) {
    for (const event of run.events.filter((item) => item.kind === "learning_note")) {
      entries.push({
        id: `lesson:${event.id}`,
        title: `Captured lesson from ${run.name}`,
        trigger: event.tags?.join(", ") || "operator learning note",
        action: event.summary,
        supportingRunIds: [run.id],
        confidence: 0.82
      });
    }
  }

  const toolErrorPatterns = new Map<string, { count: number; runIds: Set<string> }>();
  for (const run of runs) {
    for (const event of run.events) {
      if (event.kind !== "tool_error" || !event.toolName) {
        continue;
      }

      const pattern = toolErrorPatterns.get(event.toolName) ?? { count: 0, runIds: new Set<string>() };
      pattern.count += 1;
      pattern.runIds.add(run.id);
      toolErrorPatterns.set(event.toolName, pattern);
    }
  }

  for (const [toolName, pattern] of toolErrorPatterns) {
    if (pattern.count < 3 && pattern.runIds.size < 2) {
      continue;
    }

    entries.push({
      id: `pattern:tool-timeout:${toolName}`,
      title: `Retry circuit breaker for ${toolName}`,
      trigger: `${pattern.count} synthetic tool errors across ${pattern.runIds.size} run(s)`,
      action:
        "After two similar tool failures, shrink the input batch and ask for an operator checkpoint instead of retrying the same request.",
      supportingRunIds: [...pattern.runIds].sort(),
      confidence: Math.min(0.94, 0.62 + pattern.count * 0.06)
    });
  }

  const incidentsByRule = new Map<string, MonitoringIncident[]>();
  for (const incident of incidents) {
    const matches = incidentsByRule.get(incident.ruleId) ?? [];
    matches.push(incident);
    incidentsByRule.set(incident.ruleId, matches);
  }

  for (const [ruleId, matches] of incidentsByRule) {
    if (matches.length < 2) {
      continue;
    }

    entries.push({
      id: `pattern:incident:${ruleId}`,
      title: `Reusable response for ${ruleId}`,
      trigger: `${matches.length} active incidents share the ${ruleId} rule`,
      action: matches[0]?.recommendation ?? "Review the repeated incident pattern before letting similar agents continue.",
      supportingRunIds: [...new Set(matches.map((incident) => incident.runId))].sort(),
      confidence: Math.min(0.9, 0.55 + matches.length * 0.1)
    });
  }

  return entries.sort((left, right) => right.confidence - left.confidence || left.title.localeCompare(right.title));
}

export function buildMonitoringReport(runs: AgentRun[], options: ReportOptions = {}): MonitoringReport {
  const now = toDate(options.now);
  const selectedRuns = options.runId ? runs.filter((run) => run.id === options.runId) : runs;
  const validation = validateRuns(selectedRuns);
  const runCards = selectedRuns.map((run) => evaluateRun(run, now));
  const allIncidents = runCards.flatMap((run) => run.incidents);
  const incidentsBySeverity: Record<Severity, number> = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0
  };

  for (const incident of allIncidents) {
    incidentsBySeverity[incident.severity] += 1;
  }

  const highestRiskRun = runCards.reduce<RunHealthCard | null>((highest, run) => {
    if (!highest || run.riskScore > highest.riskScore) {
      return run;
    }

    return highest;
  }, null);

  return {
    generatedAt: now.toISOString(),
    summary: {
      totalRuns: runCards.length,
      runningRuns: runCards.filter((run) => run.status === "running").length,
      incidentCount: allIncidents.length,
      incidentsBySeverity,
      highestRiskRunId: highestRiskRun?.runId ?? null
    },
    validation,
    runs: runCards,
    playbook: buildPlaybookEntries(selectedRuns, allIncidents)
  };
}
