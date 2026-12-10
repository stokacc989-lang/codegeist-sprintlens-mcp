// Tool implementations, decoupled from Forge so they can be unit-tested and
// reused by the local MCP demo server. A client must provide:
//   getActiveSprint(projectKey) -> { sprint, issues }
//   searchIssues(jql, fields)   -> issues[]
//   searchConfluence(cql)       -> pages[]
import { computeSprintHealth, formatSprintHealth } from './lib/health.js';
import { detectBlockers, formatBlockers } from './lib/blockers.js';
import { buildStandupDigest, formatStandupDigest } from './lib/digest.js';
import { formatContext, mergeContext } from './lib/context.js';

const PROJECT_KEY_PATTERN = /^[A-Z][A-Z0-9_]{1,9}$/i;

export function assertProjectKey(projectKey) {
  const key = String(projectKey ?? '').trim().toUpperCase();
  if (!PROJECT_KEY_PATTERN.test(key)) {
    throw new Error(`Invalid project key "${projectKey}". Expected a Jira project key like SCRUM.`);
  }
  return key;
}

export function createTools(client, { now = () => new Date() } = {}) {
  async function sprintHealth(payload = {}) {
    const projectKey = assertProjectKey(payload.projectKey);
    const { sprint, issues } = await client.getActiveSprint(projectKey);
    if (!sprint && issues.length === 0) {
      return `No active sprint found for project ${projectKey}. Start a sprint on a Scrum board, or check the project key.`;
    }
    const report = computeSprintHealth({ issues, sprint, now: now() });
    return formatSprintHealth(report, projectKey);
  }

  async function blockerDetection(payload = {}) {
    const projectKey = assertProjectKey(payload.projectKey);
    const { issues } = await client.getActiveSprint(projectKey);
    const report = detectBlockers({ issues, now: now() });
    return formatBlockers(report, projectKey);
  }

  async function standupDigest(payload = {}) {
    const projectKey = assertProjectKey(payload.projectKey);
    const hours = payload.hours === undefined ? 24 : Number(payload.hours);
    if (!Number.isFinite(hours) || hours <= 0) throw new Error('hours must be a positive number.');
    const { issues } = await client.getActiveSprint(projectKey);
    const digest = buildStandupDigest({ issues, hours, now: now() });
    return formatStandupDigest(digest, projectKey);
  }

  async function contextSearch(payload = {}) {
    const query = String(payload.query ?? '').trim();
    if (!query) throw new Error('query is required.');
    const spaceKey = payload.spaceKey ? String(payload.spaceKey).trim() : null;
    const [pages, issues] = await Promise.all([
      client.searchConfluence(query, spaceKey),
      client.searchIssuesText(query),
    ]);
    const results = mergeContext({ query, confluencePages: pages, jiraIssues: issues });
    return formatContext(results, query);
  }

  return { sprintHealth, blockerDetection, standupDigest, contextSearch };
}

export const TOOL_DEFINITIONS = [
  {
    name: 'sprint-health',
    title: 'Get sprint health',
    description: 'Computes active-sprint health for a Jira project: completion, story points, blockers, staleness, scope creep, and a 0-100 score with reasons. Read-only.',
    inputSchema: {
      type: 'object',
      properties: { projectKey: { type: 'string', description: 'Jira project key, e.g. SCRUM' } },
      required: ['projectKey'],
    },
  },
  {
    name: 'blocker-detection',
    title: 'Detect sprint blockers',
    description: 'Finds blocked, flagged, overdue, stale, and unassigned work in the active sprint, each with a concrete next action. Read-only.',
    inputSchema: {
      type: 'object',
      properties: { projectKey: { type: 'string', description: 'Jira project key, e.g. SCRUM' } },
      required: ['projectKey'],
    },
  },
  {
    name: 'standup-digest',
    title: 'Build standup digest',
    description: 'Builds a per-person standup digest (done / in progress / blocked) from issues updated in the last N hours. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        projectKey: { type: 'string', description: 'Jira project key, e.g. SCRUM' },
        hours: { type: 'number', description: 'Lookback window in hours (default 24)' },
      },
      required: ['projectKey'],
    },
  },
  {
    name: 'context-search',
    title: 'Search team context',
    description: 'Searches Confluence pages and Jira issues for a topic and returns linked specs, decisions, and work items together. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Topic to search for' },
        spaceKey: { type: 'string', description: 'Optional Confluence space key' },
      },
      required: ['query'],
    },
  },
];
