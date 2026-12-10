// Forge entry points for the rovo:mcp actions declared in manifest.yml.
// Each handler receives the action payload and returns text for the agent.
import { createForgeClient } from './clients.js';
import { createTools } from './tools.js';

const tools = createTools(createForgeClient());

function guard(handler) {
  return async (payload) => {
    try {
      return await handler(payload ?? {});
    } catch (error) {
      return `SprintLens could not complete that request: ${error.message}`;
    }
  };
}

export const sprintHealth = guard(tools.sprintHealth);
export const blockerDetection = guard(tools.blockerDetection);
export const standupDigest = guard(tools.standupDigest);
export const contextSearch = guard(tools.contextSearch);
