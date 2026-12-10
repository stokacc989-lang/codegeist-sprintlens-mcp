// Pure helpers for normalising Jira REST issue payloads.
// No Forge imports here: everything in src/lib is unit-testable with plain Node.

export const DONE_CATEGORIES = new Set(['done']);
export const IN_PROGRESS_CATEGORIES = new Set(['indeterminate']);

// Story points live in different custom fields per site; check the common ones.
const STORY_POINT_FIELDS = ['storyPoints', 'customfield_10016', 'customfield_10026', 'customfield_10004'];

export function storyPoints(fields = {}) {
  for (const key of STORY_POINT_FIELDS) {
    const value = fields[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return null;
}

export function statusCategory(fields = {}) {
  return fields.status?.statusCategory?.key ?? 'new';
}

export function isDone(fields = {}) {
  return DONE_CATEGORIES.has(statusCategory(fields)) || Boolean(fields.resolutiondate);
}

export function isInProgress(fields = {}) {
  return IN_PROGRESS_CATEGORIES.has(statusCategory(fields));
}

export function assigneeName(fields = {}) {
  return fields.assignee?.displayName ?? 'Unassigned';
}

export function parseDate(value) {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time);
}

export function ageDays(from, now) {
  if (!from) return null;
  return Math.floor((now.getTime() - from.getTime()) / 86_400_000);
}

// Issues blocked by other, still-unresolved issues via "is blocked by" links.
export function blockedByKeys(issue) {
  const links = issue?.fields?.issuelinks ?? [];
  const blockers = [];
  for (const link of links) {
    const inward = link.inwardIssue;
    if (!inward) continue;
    const isBlockLink = (link.type?.inward ?? '').toLowerCase().includes('blocked');
    if (!isBlockLink) continue;
    if (!isDone(inward.fields ?? {})) blockers.push(inward.key);
  }
  return blockers;
}

export function isFlagged(fields = {}) {
  // The "Flagged" custom field (Impediment) is customfield_10021 on most sites;
  // also honour a plain `flagged` boolean if a site exposes one.
  if (fields.flagged === true) return true;
  const impediment = fields.customfield_10021;
  return Array.isArray(impediment) && impediment.length > 0;
}

export function summariseIssue(issue) {
  const fields = issue?.fields ?? {};
  return {
    key: issue?.key ?? 'UNKNOWN',
    summary: fields.summary ?? '(no summary)',
    status: fields.status?.name ?? 'Unknown',
    assignee: assigneeName(fields),
    points: storyPoints(fields),
    priority: fields.priority?.name ?? null,
    updated: fields.updated ?? null,
    dueDate: fields.duedate ?? null,
  };
}
