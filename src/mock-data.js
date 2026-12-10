// Realistic sample tenant used by the local demo, the local MCP server, and
// the unit tests. Dates are generated relative to `now` so staleness and
// overdue signals behave the same whenever the demo runs.

function daysAgo(now, days) {
  return new Date(now.getTime() - days * 86_400_000).toISOString();
}

function issue(key, fields) {
  return { key, fields: { issuelinks: [], ...fields } };
}

export function buildMockTenant(now = new Date()) {
  const sprint = {
    id: 42,
    name: 'SCRUM Sprint 12',
    state: 'active',
    startDate: daysAgo(now, 6),
    endDate: daysAgo(now, -4),
  };

  const issues = [
    issue('SCRUM-101', {
      summary: 'Checkout payment retry with backoff',
      status: { name: 'Done', statusCategory: { key: 'done' } },
      assignee: { displayName: 'Ayu Lestari' },
      priority: { name: 'High' },
      storyPoints: 5,
      created: daysAgo(now, 9),
      updated: daysAgo(now, 0.2),
      resolutiondate: daysAgo(now, 0.2),
    }),
    issue('SCRUM-102', {
      summary: 'Fraud check webhook signature verification',
      status: { name: 'Done', statusCategory: { key: 'done' } },
      assignee: { displayName: 'Bima Pratama' },
      priority: { name: 'Highest' },
      storyPoints: 8,
      created: daysAgo(now, 9),
      updated: daysAgo(now, 0.9),
      resolutiondate: daysAgo(now, 0.9),
    }),
    issue('SCRUM-103', {
      summary: 'Refund flow for partial captures',
      status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
      assignee: { displayName: 'Ayu Lestari' },
      priority: { name: 'High' },
      storyPoints: 5,
      created: daysAgo(now, 9),
      updated: daysAgo(now, 0.1),
      duedate: daysAgo(now, -2).slice(0, 10),
    }),
    issue('SCRUM-104', {
      summary: 'Migrate order events to new schema',
      status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
      assignee: { displayName: 'Citra Dewi' },
      priority: { name: 'Medium' },
      storyPoints: 13,
      created: daysAgo(now, 9),
      updated: daysAgo(now, 4),
    }),
    issue('SCRUM-105', {
      summary: 'Payment retry policy documentation',
      status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
      assignee: null,
      priority: { name: 'Low' },
      storyPoints: 2,
      created: daysAgo(now, 3),
      updated: daysAgo(now, 2),
    }),
    issue('SCRUM-106', {
      summary: 'Load test checkout under flash-sale traffic',
      status: { name: 'To Do', statusCategory: { key: 'new' } },
      assignee: { displayName: 'Bima Pratama' },
      priority: { name: 'Highest' },
      storyPoints: 8,
      created: daysAgo(now, 9),
      updated: daysAgo(now, 5),
      issuelinks: [
        {
          type: { inward: 'is blocked by', outward: 'blocks' },
          inwardIssue: {
            key: 'SCRUM-104',
            fields: { status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } } },
          },
        },
      ],
    }),
    issue('SCRUM-107', {
      summary: 'Fix flaky payment integration tests',
      status: { name: 'In Review', statusCategory: { key: 'indeterminate' } },
      assignee: { displayName: 'Citra Dewi' },
      priority: { name: 'Medium' },
      storyPoints: 3,
      created: daysAgo(now, 2),
      updated: daysAgo(now, 0.5),
      customfield_10021: [{ value: 'Impediment' }],
      duedate: daysAgo(now, 1).slice(0, 10),
    }),
    issue('SCRUM-108', {
      summary: 'Add saved-card management screen',
      status: { name: 'To Do', statusCategory: { key: 'new' } },
      assignee: { displayName: 'Ayu Lestari' },
      priority: { name: 'Medium' },
      created: daysAgo(now, 9),
      updated: daysAgo(now, 6),
    }),
  ];

  const confluencePages = [
    {
      id: '1001',
      title: 'Payment retry policy',
      space: { key: 'ENG' },
      _links: { webui: '/spaces/ENG/pages/1001/Payment+retry+policy' },
      excerpt: 'Retry declined payments up to 3 times with exponential backoff. Never retry hard declines.',
      version: { when: daysAgo(now, 2) },
    },
    {
      id: '1002',
      title: 'ADR-014: Order event schema v2',
      space: { key: 'ENG' },
      _links: { webui: '/spaces/ENG/pages/1002/ADR-014' },
      excerpt: 'Decision: migrate order events to schema v2 before the flash-sale load test.',
      version: { when: daysAgo(now, 8) },
    },
    {
      id: '1003',
      title: 'Sprint 12 planning notes',
      space: { key: 'ENG' },
      _links: { webui: '/spaces/ENG/pages/1003/Sprint+12+planning' },
      excerpt: 'Sprint goal: ship payment retries and be load-test ready.',
      version: { when: daysAgo(now, 6) },
    },
  ];

  return { sprint, issues, confluencePages };
}

export function createMockClient(now = new Date()) {
  const tenant = buildMockTenant(now);
  return {
    async getActiveSprint(projectKey) {
      if (projectKey !== 'SCRUM') return { sprint: null, issues: [] };
      return { sprint: tenant.sprint, issues: tenant.issues };
    },
    async searchIssuesText(query) {
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      return tenant.issues.filter((item) =>
        terms.some((term) => item.fields.summary.toLowerCase().includes(term)),
      );
    },
    async searchConfluence(query, spaceKey) {
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      return tenant.confluencePages.filter((page) => {
        if (spaceKey && page.space.key !== spaceKey) return false;
        const text = `${page.title} ${page.excerpt}`.toLowerCase();
        return terms.some((term) => text.includes(term));
      });
    },
  };
}
