// Local manifest sanity checks (no YAML dependency): the rovo:mcp tools must
// match the action keys, every action must point at a declared function, and
// app.rovo metadata must respect Atlassian's length limits.
import { readFileSync } from 'node:fs';

const manifest = readFileSync(new URL('../manifest.yml', import.meta.url), 'utf8');
const fail = (message) => {
  console.error(`MANIFEST CHECK FAILED: ${message}`);
  process.exit(1);
};

const toolsBlock = manifest.match(/tools:\n((?:\s+- .+\n)+)/);
if (!toolsBlock) fail('rovo:mcp tools list not found');
const tools = [...toolsBlock[1].matchAll(/- ([a-z0-9-]+)/g)].map((m) => m[1]);
const actions = [...manifest.matchAll(/- key: ([a-z0-9-]+)\n\s+name: .+\n\s+function: (\w+)/g)];
const actionKeys = actions.map((m) => m[1]);
const functions = [...manifest.matchAll(/- key: (\w+)\n\s+handler: ([\w.]+)/g)].map((m) => m[1]);

for (const tool of tools) if (!actionKeys.includes(tool)) fail(`tool "${tool}" has no matching action`);
for (const [, key, fn] of actions) if (!functions.includes(fn)) fail(`action "${key}" points at undeclared function "${fn}"`);
if (!/rovo:mcp:/.test(manifest)) fail('rovo:mcp module missing');
if (!/actionVerb: GET/.test(manifest)) fail('actions must be read-only (actionVerb: GET)');
if (/write:|manage:|delete:/.test(manifest)) fail('write scopes found — SprintLens is read-only by design');

const tag = manifest.match(/tag: (\S+)/)?.[1] ?? '';
if (tag.length > 8) fail(`app.rovo.tag "${tag}" exceeds 8 characters`);
const description = manifest.match(/description: (.+)\n\s+keywords:/)?.[1] ?? '';
if (description.length > 100) fail('app.rovo.description exceeds 100 characters');
const keywords = [...manifest.matchAll(/keywords:\n((?:\s+- .+\n)+)/g)][0]?.[1] ?? '';
const keywordChars = [...keywords.matchAll(/- (.+)/g)].reduce((sum, m) => sum + m[1].trim().length, 0);
if (keywordChars > 50) fail(`app.rovo.keywords total ${keywordChars} chars exceeds 50`);

console.log(`Manifest OK: ${tools.length} MCP tools (${tools.join(', ')}), ${functions.length} functions, read-only scopes, app.rovo metadata within limits.`);
