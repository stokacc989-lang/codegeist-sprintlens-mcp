// Standup digest: issues updated inside a lookback window, grouped by assignee.
import { blockedByKeys, isDone, isFlagged, isInProgress, parseDate, summariseIssue } from './issues.js';

export function buildStandupDigest({ issues = [], hours = 24, now = new Date() } = {}) {
  const windowHours = Math.min(24 * 14, Math.max(1, Number(hours) || 24));
  const since = new Date(now.getTime() - windowHours * 3_600_000);
  const recent = issues.filter((issue) => {
    const updated = parseDate(issue.fields?.updated);
    return updated && updated >= since;
  });

  const byPerson = new Map();
  const bucket = (name) => {
    if (!byPerson.has(name)) byPerson.set(name, { done: [], inProgress: [], blocked: [], other: [] });
    return byPerson.get(name);
  };

  for (const issue of recent) {
    const item = summariseIssue(issue);
    const person = bucket(item.assignee);
    if (isDone(issue.fields)) person.done.push(item);
    else if (blockedByKeys(issue).length || isFlagged(issue.fields)) person.blocked.push(item);
    else if (isInProgress(issue.fields)) person.inProgress.push(item);
    else person.other.push(item);
  }

  const people = [...byPerson.entries()]
    .map(([assignee, groups]) => ({ assignee, ...groups }))
    .sort((a, b) => a.assignee.localeCompare(b.assignee));

  return {
    windowHours,
    since: since.toISOString(),
    updatedIssues: recent.length,
    people,
  };
}

export function formatStandupDigest(digest, projectKey) {
  const lines = [`Standup digest for ${projectKey} (last ${digest.windowHours}h, ${digest.updatedIssues} updated issue(s)):`];
  if (!digest.people.length) {
    lines.push('No issue updates in this window. Either the team is heads-down elsewhere, or updates are not being recorded in Jira.');
    return lines.join('\n');
  }
  const render = (label, items) => (items.length ? `  ${label}: ${items.map((i) => `${i.key} ${i.summary}`).join('; ')}` : null);
  for (const person of digest.people) {
    lines.push(`\n${person.assignee}`);
    for (const line of [render('Done', person.done), render('In progress', person.inProgress), render('Blocked', person.blocked), render('Touched', person.other)]) {
      if (line) lines.push(line);
    }
  }
  return lines.join('\n');
}
