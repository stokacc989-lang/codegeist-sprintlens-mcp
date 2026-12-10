// Diagnostics webtrigger: GET returns the tool catalogue and app status as
// JSON, so judges can verify the deployed app without a Rovo Studio session.
// It exposes no tenant data.
import { TOOL_DEFINITIONS } from './tools.js';

export async function handler(request) {
  const body = {
    app: 'SprintLens MCP',
    status: 'ok',
    mcp: 'Tools are exposed to Rovo Studio and third-party MCP clients via the rovo:mcp module (https://mcp.atlassian.com/forge/<appId> after admin enablement).',
    tools: TOOL_DEFINITIONS.map(({ name, title, description }) => ({ name, title, description })),
    method: request?.method ?? 'GET',
  };
  return {
    statusCode: 200,
    headers: { 'Content-Type': ['application/json'] },
    body: JSON.stringify(body, null, 2),
  };
}
