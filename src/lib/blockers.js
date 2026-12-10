// Blocker detection over active-sprint issues. Each finding names the cause
// and the concrete next action, so an agent can relay it without inventing advice.
import { ageDays, blockedByKeys, isDone, isFlagged, isInProgress, parseDate, summariseIssue } from './issues.js';

export function detectBlockers({ issues = [], now = new Date(), staleDays = 3 } = {}) {
  const findings = [];
  const open = issues.filter((issue) => !isDone(issue.fields));

  for (const issue of open) {
    const base = summariseIssue(issue);
    const blockers = blockedByKeys(issue);
    if (blockers.length) {
      findings.push({
        ...base,
        type: 'blocked-by',
        severity: 'high',
        detail: `Blocked by unresolved ${blockers.join(', ')}`,
        action: `Unblock or re-sequence ${blockers.join(', ')}, or split ${base.key} so part of it can proceed.`,
      });
    }
    if (isFlagged(issue.fields)) {
      findings.push({
        ...base,
        type: 'flagged',
        severity: 'high',
        detail: 'Flagged as impeded in Jira',
        action: `Ask ${base.assignee} what the impediment is and record it on ${base.key}.`,
      });
    }
    const due = parseDate(issue.fields?.duedate);
    if (due && due < now) {
      findings.push({
        ...base,
        type: 'overdue',
        severity: 'medium',
        detail: `Due date ${issue.fields.duedate} has passed`,
        action: `Re-plan ${base.key}: finish it, descope it, or move the due date with the team's agreement.`,
      });
    }
    if (isInProgress(issue.fields)) {
      const idle = ageDays(parseDate(issue.fields?.updated), now);
      if (idle !== null && idle >= staleDays) {
        findings.push({
          ...base,
          type: 'stale',
          severity: 'medium',
          detail: `In progress but untouched for ${idle} days`,
          action: `Check in with ${base.assignee} on ${base.key}; it may be silently blocked or abandoned.`,
        });
      }
      if (!issue.fields?.assignee) {
        findings.push({
          ...base,
          type: 'unassigned',
          severity: 'medium',
          detail: 'In progress with no assignee',
          action: `Assign an owner to ${base.key} or move it back to To Do.`,
        });
      }
    }
    const priority = (issue.fields?.priority?.name ?? '').toLowerCase();
    if ((priority === 'highest' || priority === 'high') && !isInProgress(issue.fields)) {
      findings.push({
        ...base,
        type: 'not-started-high-priority',
        severity: 'low',
        detail: `${issue.fields.priority.name} priority but not started`,
        action: `Confirm ${base.key} still belongs in this sprint; if yes, start it before lower-priority work.`,
      });
    }
  }

  const severityRank = { high: 0, medium: 1, low: 2 };
  findings.sort((a, b) => severityRank[a.severity] - severityRank[b.severity] || a.key.localeCompare(b.key));
  return {
    scanned: issues.length,
    openIssues: open.length,
    blockerCount: findings.length,
    findings,
  };
}

export function formatBlockers(report, projectKey) {
  if (!report.findings.length) {
    return `No blockers found in ${projectKey}'s active sprint (${report.openIssues} open issues scanned). Nothing is blocked, flagged, overdue, stale, or unassigned.`;
  }
  const lines = [`${report.blockerCount} blocker(s) in ${projectKey}'s active sprint (${report.openIssues} open issues scanned):`];
  for (const finding of report.findings) {
    lines.push(`- [${finding.severity}] ${finding.key} "${finding.summary}" (${finding.assignee}) — ${finding.detail}. Next: ${finding.action}`);
  }
  return lines.join('\n');
}
