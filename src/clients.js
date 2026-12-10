// Forge-backed Jira/Confluence client. Only imported inside the Forge runtime
// (src/index.js, src/resolvers.js); unit tests use test/mock-client.js instead.
// Every call runs as the invoking user (asUser), so tools can never read data
// the user themselves cannot see. Paths are written as inline route literals
// so `forge lint` can verify the declared scopes.
import api, { route } from '@forge/api';

const ISSUE_FIELDS = 'summary,status,assignee,priority,created,updated,duedate,resolutiondate,issuelinks,storyPoints,customfield_10016,customfield_10021';

async function jsonOrThrow(response, label) {
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`${label} failed with HTTP ${response.status}${body ? `: ${body.slice(0, 200)}` : ''}`);
  }
  return response.json();
}

export function createForgeClient() {
  async function searchJql(jql, maxResults = 100) {
    const response = await api.asUser().requestJira(
      route`/rest/api/3/search/jql?jql=${jql}&maxResults=${String(maxResults)}&fields=${ISSUE_FIELDS}`,
      { headers: { Accept: 'application/json' } },
    );
    const data = await jsonOrThrow(response, 'Jira JQL search');
    return data.issues ?? [];
  }

  async function getActiveSprint(projectKey) {
    // Sprint metadata (dates) comes from the Agile API; the issue set comes
    // from JQL so team-managed ("simple") boards without classic boards work too.
    let sprint = null;
    const boardsResponse = await api.asUser().requestJira(
      route`/rest/agile/1.0/board?projectKeyOrId=${projectKey}&maxResults=50`,
      { headers: { Accept: 'application/json' } },
    );
    if (boardsResponse.ok) {
      const boards = (await boardsResponse.json()).values ?? [];
      for (const board of boards) {
        const sprintsResponse = await api.asUser().requestJira(
          route`/rest/agile/1.0/board/${String(board.id)}/sprint?state=active`,
          { headers: { Accept: 'application/json' } },
        );
        if (!sprintsResponse.ok) continue;
        const active = (await sprintsResponse.json()).values ?? [];
        if (active.length) {
          sprint = active[0];
          break;
        }
      }
    }
    const issues = await searchJql(`project = "${projectKey}" AND sprint in openSprints() ORDER BY rank ASC`);
    return { sprint, issues };
  }

  async function searchIssuesText(query) {
    const escaped = query.replace(/"/g, '\\"');
    return searchJql(`text ~ "${escaped}" ORDER BY updated DESC`, 10);
  }

  async function searchConfluence(query, spaceKey) {
    const escaped = query.replace(/"/g, '\\"');
    const cql = spaceKey
      ? `type = page AND space = "${spaceKey.replace(/"/g, '\\"')}" AND text ~ "${escaped}"`
      : `type = page AND text ~ "${escaped}"`;
    const response = await api.asUser().requestConfluence(
      route`/wiki/rest/api/content/search?cql=${cql}&limit=10&expand=space,version`,
      { headers: { Accept: 'application/json' } },
    );
    if (!response.ok) return []; // Confluence is optional: degrade to Jira-only results.
    const data = await response.json();
    return data.results ?? [];
  }

  return { getActiveSprint, searchIssuesText, searchConfluence };
}
