// Team-context search: merge Confluence page hits and Jira issue hits into one
// ranked, de-duplicated list an agent can cite.
import { summariseIssue } from './issues.js';

function scoreText(text, terms) {
  const haystack = (text ?? '').toLowerCase();
  return terms.reduce((score, term) => score + (haystack.includes(term) ? 1 : 0), 0);
}

export function mergeContext({ query, confluencePages = [], jiraIssues = [], limit = 10 }) {
  const phrase = (query ?? '').toLowerCase().trim();
  const terms = phrase.split(/\s+/).filter(Boolean);
  const phraseBonus = (title) => (phrase && (title ?? '').toLowerCase().includes(phrase) ? 3 : 0);
  const results = [];

  for (const page of confluencePages) {
    const title = page.title ?? '(untitled page)';
    const excerpt = page.excerpt ?? page.body?.excerpt ?? '';
    results.push({
      source: 'confluence',
      id: String(page.id ?? ''),
      title,
      space: page.space?.key ?? page.spaceKey ?? null,
      url: page._links?.webui ?? page.url ?? null,
      excerpt: excerpt.replace(/<[^>]+>/g, '').slice(0, 240),
      updated: page.version?.when ?? page.updated ?? null,
      score: scoreText(`${title} ${excerpt}`, terms) + (scoreText(title, terms) > 0 ? 2 : 0) + phraseBonus(title),
    });
  }

  for (const issue of jiraIssues) {
    const item = summariseIssue(issue);
    results.push({
      source: 'jira',
      id: item.key,
      title: `${item.key}: ${item.summary}`,
      space: null,
      url: null,
      excerpt: `Status: ${item.status}; assignee: ${item.assignee}${item.priority ? `; priority: ${item.priority}` : ''}`,
      updated: item.updated,
      score: scoreText(item.summary, terms) + (scoreText(item.summary, terms) > 0 ? 2 : 0) + phraseBonus(item.summary),
    });
  }

  const seen = new Set();
  return results
    .filter((result) => {
      const key = `${result.source}:${result.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.score - a.score || String(b.updated ?? '').localeCompare(String(a.updated ?? '')))
    .slice(0, Math.max(1, limit));
}

export function formatContext(results, query) {
  if (!results.length) {
    return `No Confluence pages or Jira issues matched "${query}". Try fewer or different keywords, or check the space key.`;
  }
  const lines = [`Team context for "${query}" (${results.length} result(s)):`];
  for (const result of results) {
    const where = result.source === 'confluence' ? `Confluence${result.space ? `/${result.space}` : ''}` : 'Jira';
    lines.push(`- [${where}] ${result.title}${result.url ? ` — ${result.url}` : ''}`);
    if (result.excerpt) lines.push(`  ${result.excerpt}`);
  }
  return lines.join('\n');
}
