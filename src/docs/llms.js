// @ts-check

/**
 * @typedef {Object} LlmsLink
 * @property {string} title
 * @property {string} url
 * @property {string} [description]
 */

/**
 * @typedef {Object} LlmsSection
 * @property {string} title
 * @property {LlmsLink[]} links
 * @property {LlmsSection[]} [sections] - nested groups, rendered one heading level deeper
 */

/**
 * @typedef {Object} LlmsSite
 * @property {string} name
 * @property {string} url
 * @property {string} description - one line: what it is and for whom
 * @property {string} [details] - optional paragraph after the description (status, where to start)
 */

/** @typedef {import('./docs.js').NavItem} NavItem */
/** @typedef {import('./docs.js').DocSummary} DocSummary */

/**
 * The /llms.txt index (llmstxt.org format): what the product is, every doc
 * page as a raw-markdown link grouped by section, then related resources.
 * @param {LlmsSite} site
 * @param {LlmsSection[]} sections
 * @param {LlmsLink[]} [related]
 * @returns {string}
 */
export function buildLlmsTxt(site, sections, related = []) {
  /** @param {LlmsLink} link */
  const line = (link) => `- [${link.title}](${link.url})${link.description ? `: ${link.description}` : ''}`;

  const lines = [`# ${site.name}`, '', `> ${site.description}`, ''];
  if (site.details) lines.push(site.details, '');
  lines.push('Every link under the docs sections is raw Markdown, suitable for LLMs and AI agents.');

  /** @param {LlmsSection} section @param {number} level */
  const render = (section, level) => {
    lines.push('', `${'#'.repeat(level)} ${section.title}`);
    if (section.links.length) lines.push('', ...section.links.map(line));
    for (const sub of section.sections ?? []) render(sub, Math.min(level + 1, 4));
  };
  for (const section of sections) render(section, 2);

  if (related.length) {
    lines.push('', '## Related', '', ...related.map(line));
  }

  return lines.join('\n') + '\n';
}

/**
 * Docs navigation as llms.txt sections: top-level pages under "Overview",
 * each group as a section and its nested groups as sub-sections, then any doc
 * page the navigation leaves out under "Other pages", so every page is listed.
 * Every link is the page's absolute raw-markdown URL.
 * @param {string} site_url - e.g. https://ledger.finopsbricks.com
 * @param {NavItem[]} navigation - from getNavigation()
 * @param {Array<Pick<DocSummary, 'slug' | 'title' | 'description'>>} docs - from getAllDocs()
 * @returns {LlmsSection[]}
 */
export function docsSections(site_url, navigation, docs) {
  // A section home is `<folder>/index.mdx`: docs list it as `<folder>`, the navigation may say `<folder>/index`.
  /** @param {string[]} slug */
  const key = (slug) => (slug[slug.length - 1] === 'index' ? slug.slice(0, -1) : slug).join('/');
  const descriptions = new Map(docs.map((doc) => [key(doc.slug), doc.description]));
  const listed = new Set();

  /** @param {{ title: string, slug?: string[] }} item @returns {LlmsLink} */
  const link = (item) => {
    const slug = item.slug ?? [];
    listed.add(key(slug));
    const path = slug.length ? slug.join('/') : 'index';
    return { title: item.title, url: `${site_url}/docs/md/${path}`, description: descriptions.get(key(slug)) };
  };

  /** @param {NavItem} group @returns {LlmsSection} */
  const section = (group) => {
    const children = group.children ?? [];
    const sub = children.filter((child) => child.children).map(section);
    return {
      title: group.title,
      links: children.filter((child) => !child.children && child.slug).map(link),
      ...(sub.length ? { sections: sub } : {}),
    };
  };

  const overview = navigation.filter((item) => !item.children && item.slug).map(link);
  const groups = navigation.filter((item) => item.children).map(section);
  const other = docs.filter((doc) => !listed.has(key(doc.slug))).map(link);

  return [
    ...(overview.length ? [{ title: 'Overview', links: overview }] : []),
    ...groups,
    ...(other.length ? [{ title: 'Other pages', links: other }] : []),
  ];
}
