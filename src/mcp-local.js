// Local MCP server (stdio, JSON-RPC 2.0) serving the exact same tools as the
// Forge rovo:mcp module, backed by the mock tenant. Lets any MCP client
// (Claude Desktop, Cursor, VS Code) or judge run SprintLens with zero
// Atlassian account. On a real site, Atlassian hosts this layer for the
// Forge app at https://mcp.atlassian.com/forge/<appId>.
//
// Usage: node src/mcp-local.js   (then send newline-delimited JSON-RPC)
import { createInterface } from 'node:readline';
import { createMockClient } from './mock-data.js';
import { TOOL_DEFINITIONS, createTools } from './tools.js';

const tools = createTools(createMockClient());
const handlers = {
  'sprint-health': tools.sprintHealth,
  'blocker-detection': tools.blockerDetection,
  'standup-digest': tools.standupDigest,
  'context-search': tools.contextSearch,
};

process.stdout.on('error', (error) => {
  if (error.code === 'EPIPE') process.exit(0); // client closed the pipe
  throw error;
});

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

async function handle(request) {
  const { id, method, params } = request;
  if (method === 'initialize') {
    return {
      id,
      result: {
        protocolVersion: params?.protocolVersion ?? '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'sprintlens-mcp-local', version: '1.0.0' },
      },
    };
  }
  if (method === 'notifications/initialized') return null;
  if (method === 'tools/list') {
    return {
      id,
      result: {
        tools: TOOL_DEFINITIONS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
      },
    };
  }
  if (method === 'tools/call') {
    const handler = handlers[params?.name];
    if (!handler) return { id, error: { code: -32602, message: `Unknown tool: ${params?.name}` } };
    try {
      const text = await handler(params.arguments ?? {});
      return { id, result: { content: [{ type: 'text', text }] } };
    } catch (error) {
      return { id, result: { content: [{ type: 'text', text: `Error: ${error.message}` }], isError: true } };
    }
  }
  if (method === 'ping') return { id, result: {} };
  return { id, error: { code: -32601, message: `Method not found: ${method}` } };
}

const rl = createInterface({ input: process.stdin });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let request;
  try {
    request = JSON.parse(line);
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    return;
  }
  const response = await handle(request);
  if (response) send({ jsonrpc: '2.0', ...response });
});
