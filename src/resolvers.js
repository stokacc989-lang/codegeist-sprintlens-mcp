// Resolver backing the Jira issue panel: returns the health summary for the
// project of the issue being viewed.
import Resolver from '@forge/resolver';
import { createForgeClient } from './clients.js';
import { createTools } from './tools.js';

const tools = createTools(createForgeClient());
const resolver = new Resolver();

resolver.define('getSprintHealth', async ({ context }) => {
  const issueKey = context?.extension?.issue?.key ?? '';
  const projectKey = issueKey.split('-')[0];
  if (!projectKey) return { text: 'Open this panel from a Jira issue to see its sprint health.' };
  try {
    const [health, blockers] = await Promise.all([
      tools.sprintHealth({ projectKey }),
      tools.blockerDetection({ projectKey }),
    ]);
    return { text: `${health}\n\n${blockers}` };
  } catch (error) {
    return { text: `SprintLens could not load sprint data: ${error.message}` };
  }
});

export const handler = resolver.getDefinitions();
