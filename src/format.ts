import type { MonitoringReport, PlaybookEntry, RunHealthCard } from "./types.js";

function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

function formatRun(card: RunHealthCard): string[] {
  const lines = [
    `${card.health.toUpperCase()} ${card.runName} (${card.runId})`,
    `  Owner: ${card.owner}`,
    `  Status: ${card.status}`,
    `  Risk score: ${card.riskScore}`,
    `  Progress: ${Math.round(card.progress * 100)}%`,
    `  Synthetic cost: ${formatMoney(card.totalCostUsd)}`
  ];

  if (card.incidents.length === 0) {
    lines.push("  Incidents: none");
    return lines;
  }

  lines.push(`  Incidents: ${card.incidents.length}`);
  for (const incident of card.incidents) {
    lines.push(`  - [${incident.severity}] ${incident.title}`);
    lines.push(`    ${incident.detail}`);
    lines.push(`    Next: ${incident.recommendation}`);
  }

  return lines;
}

function formatPlaybook(entry: PlaybookEntry): string[] {
  return [
    `${entry.title}`,
    `  Trigger: ${entry.trigger}`,
    `  Action: ${entry.action}`,
    `  Supporting runs: ${entry.supportingRunIds.join(", ")}`,
    `  Confidence: ${Math.round(entry.confidence * 100)}%`
  ];
}

export function formatReport(report: MonitoringReport): string {
  const lines = [
    "BentoLabs AI Clean-Room Agent Monitor",
    `Generated: ${report.generatedAt}`,
    "",
    "Summary",
    `  Runs: ${report.summary.totalRuns}`,
    `  Running: ${report.summary.runningRuns}`,
    `  Incidents: ${report.summary.incidentCount}`,
    `  Critical: ${report.summary.incidentsBySeverity.critical}`,
    `  High: ${report.summary.incidentsBySeverity.high}`,
    `  Medium: ${report.summary.incidentsBySeverity.medium}`,
    `  Highest risk run: ${report.summary.highestRiskRunId ?? "none"}`,
    "",
    "Run Health"
  ];

  for (const card of report.runs) {
    lines.push(...formatRun(card), "");
  }

  lines.push("Learning Playbook");
  if (report.playbook.length === 0) {
    lines.push("  No reusable lessons detected yet.");
  } else {
    for (const entry of report.playbook) {
      lines.push(...formatPlaybook(entry), "");
    }
  }

  if (!report.validation.valid || report.validation.warnings.length > 0) {
    lines.push("Validation");
    for (const error of report.validation.errors) {
      lines.push(`  Error: ${error}`);
    }
    for (const warning of report.validation.warnings) {
      lines.push(`  Warning: ${warning}`);
    }
  }

  return lines.join("\n").trimEnd();
}
