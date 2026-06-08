#!/usr/bin/env node
import { formatReport } from "./format.js";
import { buildMonitoringReport } from "./monitoring.js";
import { DEMO_NOW, seedRuns } from "./seed.js";

function readFlagValue(args: string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  if (index === -1) {
    return undefined;
  }

  return args[index + 1];
}

function printHelp(): void {
  console.log(`BentoLabs AI clean-room demo

Usage:
  npm run dev
  npm run dev -- --json
  npm run dev -- --run run-migration-bento
  npm run dev -- --now 2026-06-08T16:00:00.000Z

Options:
  --json       Print the monitoring report as JSON.
  --run <id>   Filter the report to one synthetic run.
  --now <iso>  Override the deterministic demo timestamp.
  --help       Show this help text.`);
}

const args = process.argv.slice(2);

if (args.includes("--help")) {
  printHelp();
  process.exit(0);
}

const now = readFlagValue(args, "--now") ?? DEMO_NOW;
const runId = readFlagValue(args, "--run");
const report = buildMonitoringReport(seedRuns, { now, runId });

if (args.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(formatReport(report));
}

if (!report.validation.valid) {
  process.exitCode = 1;
}
