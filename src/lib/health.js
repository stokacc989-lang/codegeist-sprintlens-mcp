// Sprint health: deterministic scoring over active-sprint issues.
// Score starts at 100 and loses points for concrete, explainable problems.
import { ageDays, blockedByKeys, isDone, isFlagged, isInProgress, parseDate, storyPoints, summariseIssue } from './issues.js';

export function computeSprintHealth({ issues = [], sprint = null, now = new Date() } = {}) {
  const total = issues.length;
  const done = issues.filter((issue) => isDone(issue.fields));
  const inProgress = issues.filter((issue) => isInProgress(issue.fields));
  const todo = issues.filter((issue) => !isDone(issue.fields) && !isInProgress(issue.fields));

  const pointsTotal = issues.reduce((sum, issue) => sum + (storyPoints(issue.fields) ?? 0), 0);
  const pointsDone = done.reduce((sum, issue) => sum + (storyPoints(issue.fields) ?? 0), 0);
  const estimated = issues.filter((issue) => storyPoints(issue.fields) !== null).length;

  const sprintStart = parseDate(sprint?.startDate);
  const sprintEnd = parseDate(sprint?.endDate);
  const scopeAdded = sprintStart
    ? issues.filter((issue) => {
        const created = parseDate(issue.fields?.created);
        return created && created > sprintStart;
      })
    : [];

  const overdue = issues.filter((issue) => {
    const due = parseDate(issue.fields?.duedate);
    return due && due < now && !isDone(issue.fields);
  });
  const unassignedActive = inProgress.filter((issue) => !issue.fields?.assignee);
  const blocked = issues.filter((issue) => blockedByKeys(issue).length > 0 && !isDone(issue.fields));
  const flagged = issues.filter((issue) => isFlagged(issue.fields) && !isDone(issue.fields));
  const stale = inProgress.filter((issue) => {
    const days = ageDays(parseDate(issue.fields?.updated), now);
    return days !== null && days >= 3;
  });

  const elapsedRatio = sprintStart && sprintEnd && sprintEnd > sprintStart
    ? Math.min(1, Math.max(0, (now - sprintStart) / (sprintEnd - sprintStart)))
    : null;
  const completionRatio = total === 0 ? 0 : done.length / total;
  const behindPace = elapsedRatio !== null && completionRatio + 0.15 < elapsedRatio;

  let score = 100;
  const reasons = [];
  const penalise = (points, reason) => {
    score -= points;
    reasons.push(`-${points}: ${reason}`);
  };
  if (blocked.length) penalise(Math.min(30, blocked.length * 10), `${blocked.length} issue(s) blocked by unresolved work`);
  if (flagged.length) penalise(Math.min(20, flagged.length * 8), `${flagged.length} flagged issue(s)`);
  if (overdue.length) penalise(Math.min(20, overdue.length * 7), `${overdue.length} overdue issue(s)`);
  if (stale.length) penalise(Math.min(15, stale.length * 5), `${stale.length} in-progress issue(s) untouched for 3+ days`);
  if (unassignedActive.length) penalise(Math.min(10, unassignedActive.length * 5), `${unassignedActive.length} in-progress issue(s) with no assignee`);
  if (scopeAdded.length) penalise(Math.min(10, scopeAdded.length * 3), `${scopeAdded.length} issue(s) added after sprint start (scope creep)`);
  if (behindPace) penalise(15, `completion ${(completionRatio * 100).toFixed(0)}% trails sprint time elapsed ${(elapsedRatio * 100).toFixed(0)}%`);
  if (total > 0 && estimated / total < 0.5) penalise(5, 'over half the sprint has no story-point estimate');
  score = Math.max(0, Math.min(100, score));

  const grade = score >= 85 ? 'healthy' : score >= 65 ? 'watch' : score >= 40 ? 'at risk' : 'critical';

  return {
    sprint: sprint ? { id: sprint.id, name: sprint.name, state: sprint.state, startDate: sprint.startDate, endDate: sprint.endDate } : null,
    totals: {
      issues: total,
      done: done.length,
      inProgress: inProgress.length,
      todo: todo.length,
      completionPct: total === 0 ? 0 : Math.round(completionRatio * 100),
      storyPointsTotal: pointsTotal,
      storyPointsDone: pointsDone,
      storyPointsPct: pointsTotal === 0 ? 0 : Math.round((pointsDone / pointsTotal) * 100),
      estimatedIssues: estimated,
    },
    signals: {
      blocked: blocked.map(summariseIssue),
      flagged: flagged.map(summariseIssue),
      overdue: overdue.map(summariseIssue),
      stale: stale.map(summariseIssue),
      unassignedInProgress: unassignedActive.map(summariseIssue),
      scopeAddedAfterStart: scopeAdded.map(summariseIssue),
      behindPace,
      timeElapsedPct: elapsedRatio === null ? null : Math.round(elapsedRatio * 100),
    },
    health: { score, grade, reasons },
  };
}

export function formatSprintHealth(report, projectKey) {
  const { totals, signals, health, sprint } = report;
  const lines = [
    `Sprint health for ${projectKey}${sprint ? ` — ${sprint.name}` : ''}: ${health.score}/100 (${health.grade})`,
    `Progress: ${totals.done}/${totals.issues} issues done (${totals.completionPct}%), ${totals.storyPointsDone}/${totals.storyPointsTotal} story points (${totals.storyPointsPct}%). In progress: ${totals.inProgress}, to do: ${totals.todo}.`,
  ];
  if (signals.timeElapsedPct !== null) lines.push(`Sprint time elapsed: ${signals.timeElapsedPct}%.`);
  if (health.reasons.length) lines.push(`Score deductions:\n${health.reasons.map((r) => `  ${r}`).join('\n')}`);
  else lines.push('No deductions: nothing blocked, flagged, overdue, stale, or unassigned.');
  const list = (label, items) => {
    if (items.length) lines.push(`${label}: ${items.map((i) => `${i.key} (${i.assignee})`).join(', ')}`);
  };
  list('Blocked', signals.blocked);
  list('Flagged', signals.flagged);
  list('Overdue', signals.overdue);
  list('Stale (3+ days, in progress)', signals.stale);
  list('Added after sprint start', signals.scopeAddedAfterStart);
  return lines.join('\n');
}
