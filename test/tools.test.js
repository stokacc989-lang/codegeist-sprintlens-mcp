import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createMockClient } from '../src/mock-data.js';
import { assertProjectKey, createTools } from '../src/tools.js';
import { computeSprintHealth } from '../src/lib/health.js';
import { detectBlockers } from '../src/lib/blockers.js';
import { buildStandupDigest } from '../src/lib/digest.js';
import { mergeContext } from '../src/lib/context.js';

const NOW = new Date('2026-12-10T12:00:00Z');
const tools = createTools(createMockClient(NOW), { now: () => NOW });

describe('sprint-health', () => {
  test('reports completion, points and a scored grade with reasons', async () => {
    const text = await tools.sprintHealth({ projectKey: 'SCRUM' });
    assert.match(text, /Sprint health for SCRUM — SCRUM Sprint 12: \d+\/100/);
    assert.match(text, /2\/8 issues done \(25%\)/);
    assert.match(text, /13\/44 story points \(30%\)/);
    assert.match(text, /Score deductions:/);
    assert.match(text, /Blocked: SCRUM-106/);
  });

  test('pure scorer penalises every signal in the mock sprint', async () => {
    const { sprint, issues } = await createMockClient(NOW).getActiveSprint('SCRUM');
    const report = computeSprintHealth({ issues, sprint, now: NOW });
    assert.equal(report.totals.issues, 8);
    assert.equal(report.signals.blocked.length, 1);
    assert.equal(report.signals.flagged.length, 1);
    assert.equal(report.signals.overdue.length, 1);
    assert.equal(report.signals.stale.length, 1);
    assert.equal(report.signals.unassignedInProgress.length, 1);
    assert.equal(report.signals.scopeAddedAfterStart.length, 2);
    assert.equal(report.signals.behindPace, true);
    assert.ok(report.health.score < 65, `expected at-risk score, got ${report.health.score}`);
    assert.ok(report.health.reasons.length >= 6);
  });

  test('unknown project explains itself instead of erroring', async () => {
    const text = await tools.sprintHealth({ projectKey: 'NOPE' });
    assert.match(text, /No active sprint found for project NOPE/);
  });

  test('invalid project keys are rejected (JQL injection guard)', async () => {
    await assert.rejects(() => tools.sprintHealth({ projectKey: 'SCRUM" OR 1=1' }), /Invalid project key/);
    assert.equal(assertProjectKey('scrum'), 'SCRUM');
  });
});

describe('blocker-detection', () => {
  test('finds blocked-by, flagged, stale, unassigned, overdue and not-started findings', async () => {
    const text = await tools.blockerDetection({ projectKey: 'SCRUM' });
    assert.match(text, /Blocked by unresolved SCRUM-104/);
    assert.match(text, /SCRUM-107.*Flagged as impeded/);
    assert.match(text, /SCRUM-104.*untouched for 4 days/);
    assert.match(text, /SCRUM-105.*no assignee/);
    assert.match(text, /SCRUM-107.*Due date .* has passed/);
    assert.match(text, /SCRUM-106.*Highest priority but not started/);
  });

  test('findings are severity-sorted with next actions', async () => {
    const { issues } = await createMockClient(NOW).getActiveSprint('SCRUM');
    const report = detectBlockers({ issues, now: NOW });
    assert.equal(report.findings[0].severity, 'high');
    for (const finding of report.findings) assert.ok(finding.action.length > 10);
    const types = new Set(report.findings.map((f) => f.type));
    assert.deepEqual([...types].sort(), ['blocked-by', 'flagged', 'not-started-high-priority', 'overdue', 'stale', 'unassigned']);
  });

  test('a clean sprint reports no blockers', () => {
    const report = detectBlockers({
      issues: [{
        key: 'SCRUM-1',
        fields: {
          summary: 'All good',
          status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
          assignee: { displayName: 'Ayu Lestari' },
          updated: NOW.toISOString(),
          issuelinks: [],
        },
      }],
      now: NOW,
    });
    assert.equal(report.blockerCount, 0);
  });
});

describe('standup-digest', () => {
  test('groups the last 24h by assignee into done / in progress / blocked', async () => {
    const text = await tools.standupDigest({ projectKey: 'SCRUM', hours: 24 });
    assert.match(text, /Standup digest for SCRUM \(last 24h, 4 updated issue\(s\)\)/);
    assert.match(text, /Ayu Lestari\n {2}Done: SCRUM-101/);
    assert.match(text, /In progress: SCRUM-103/);
    assert.match(text, /Citra Dewi\n {2}Blocked: SCRUM-107/);
  });

  test('window is honoured and clamped', async () => {
    const { issues } = await createMockClient(NOW).getActiveSprint('SCRUM');
    const week = buildStandupDigest({ issues, hours: 24 * 30, now: NOW });
    assert.equal(week.windowHours, 24 * 14);
    assert.equal(week.updatedIssues, 8);
    await assert.rejects(() => tools.standupDigest({ projectKey: 'SCRUM', hours: -1 }), /positive number/);
  });
});

describe('context-search', () => {
  test('merges Confluence and Jira hits, title matches first', async () => {
    const text = await tools.contextSearch({ query: 'payment retry' });
    assert.match(text, /Team context for "payment retry"/);
    assert.match(text, /\[Confluence\/ENG\] Payment retry policy/);
    assert.match(text, /\[Jira\] SCRUM-101: Checkout payment retry with backoff/);
    assert.ok(text.indexOf('Payment retry policy') < text.indexOf('SCRUM-108') || !text.includes('SCRUM-108'));
  });

  test('space filter and empty results behave', async () => {
    const text = await tools.contextSearch({ query: 'payment retry', spaceKey: 'OPS' });
    assert.match(text, /\[Jira\]/);
    assert.doesNotMatch(text, /\[Confluence/);
    const empty = await tools.contextSearch({ query: 'quantum entanglement' });
    assert.match(empty, /No Confluence pages or Jira issues matched/);
    await assert.rejects(() => tools.contextSearch({ query: '  ' }), /query is required/);
  });

  test('mergeContext de-duplicates and limits', () => {
    const page = { id: '1', title: 'Payment retry policy', space: { key: 'ENG' }, excerpt: 'retry', version: { when: '2026-12-09' } };
    const results = mergeContext({ query: 'payment', confluencePages: [page, page], jiraIssues: [], limit: 5 });
    assert.equal(results.length, 1);
  });
});
