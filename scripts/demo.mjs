// Zero-account demo: runs all four SprintLens MCP tools against the mock
// tenant and prints exactly what an agent would receive. `npm run demo`
import { createMockClient } from '../src/mock-data.js';
import { createTools } from '../src/tools.js';

const tools = createTools(createMockClient());

const steps = [
  ['1) sprint-health — "How healthy is the SCRUM sprint?"', () => tools.sprintHealth({ projectKey: 'SCRUM' })],
  ['2) blocker-detection — "What is blocking us?"', () => tools.blockerDetection({ projectKey: 'SCRUM' })],
  ['3) standup-digest — "Give me today\'s standup digest"', () => tools.standupDigest({ projectKey: 'SCRUM', hours: 24 })],
  ['4) context-search — "What is our payment retry policy?"', () => tools.contextSearch({ query: 'payment retry' })],
];

for (const [title, run] of steps) {
  console.log(`\n===== ${title} =====\n`);
  console.log(await run());
}
console.log('\nDemo complete. On a real Atlassian site these same tools are served by the Forge rovo:mcp module.');
