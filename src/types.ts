export type RunStatus = "running" | "completed" | "error" | "paused";

export type EventKind =
  | "checkpoint"
  | "decision"
  | "observation"
  | "tool_error"
  | "operator_note"
  | "learning_note";

export type Severity = "low" | "medium" | "high" | "critical";

export type HealthState = "healthy" | "watch" | "attention" | "critical";

export interface AgentEvent {
  id: string;
  runId: string;
  at: string;
  kind: EventKind;
  summary: string;
  progressDelta?: number;
  costUsd?: number;
  toolName?: string;
  recoverable?: boolean;
  tags?: string[];
}

export interface AgentRun {
  id: string;
  name: string;
  owner: string;
  objective: string;
  status: RunStatus;
  startedAt: string;
  lastCheckpointAt: string;
  expectedStepIntervalMinutes: number;
  budgetUsd: number;
  successCriteria: string[];
  events: AgentEvent[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface MonitoringIncident {
  id: string;
  runId: string;
  ruleId: string;
  severity: Severity;
  title: string;
  detail: string;
  evidence: string[];
  recommendation: string;
  detectedAt: string;
}

export interface RunHealthCard {
  runId: string;
  runName: string;
  owner: string;
  status: RunStatus;
  health: HealthState;
  riskScore: number;
  totalCostUsd: number;
  progress: number;
  incidents: MonitoringIncident[];
}

export interface PlaybookEntry {
  id: string;
  title: string;
  trigger: string;
  action: string;
  supportingRunIds: string[];
  confidence: number;
}

export interface MonitoringReportSummary {
  totalRuns: number;
  runningRuns: number;
  incidentCount: number;
  incidentsBySeverity: Record<Severity, number>;
  highestRiskRunId: string | null;
}

export interface MonitoringReport {
  generatedAt: string;
  summary: MonitoringReportSummary;
  validation: ValidationResult;
  runs: RunHealthCard[];
  playbook: PlaybookEntry[];
}

export interface ReportOptions {
  now?: string | Date;
  runId?: string;
}
