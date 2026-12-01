// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const DOC_FILE = /\.mdx?$/;

/**
 * @typedef {Object} Doc
 * @property {Record<string, any>} frontmatter
 * @property {string} content
 * @property {string[]} slug
 */

/**
 * @typedef {Object} DocSummary
 * @property {string[]} slug - a section home (`<folder>/index.mdx`) is listed at its folder's slug
 * @property {string} title
 * @property {number} order
 * @property {string} [description]
 */

/**
 * @typedef {Object} NavItem
 * @property {string} title
 * @property {string[]} [slug]
 * @property {NavItem[]} [children]
 */

/**
 * The docs engine over one folder of `.mdx` pages, such as an app's `content/docs`.
 * Server-only: it reads the file system.
 * @param {string} docs_path - absolute path to the docs folder
 */
export function createDocs(docs_path) {
  /**
   * One doc page by slug (`.mdx` or `.md`). `[]` is the docs home (`index.mdx`); a section home
   * (`api/index.mdx`) resolves at `['api']`, as getAllDocs lists it, and at `['api', 'index']`.
   * A slug that resolves outside the docs folder (`..`) finds nothing.
   * @param {string[]} [slug]
   * @returns {Doc | null}
   */
  function getDocBySlug(slug) {
    const slug_path = slug?.length ? slug.join('/') : 'index';
    const root = path.resolve(docs_path) + path.sep;
    const file_path = [`${slug_path}.mdx`, `${slug_path}.md`, `${slug_path}/index.mdx`, `${slug_path}/index.md`]
      .map((file) => path.resolve(docs_path, file))
      .find((candidate) => candidate.startsWith(root) && fs.existsSync(candidate));
    if (!file_path) return null;

    const { data, content } = matter(fs.readFileSync(file_path, 'utf8'));
    return { frontmatter: data, content, slug: slug || [] };
  }

  /**
   * Every doc page (`.mdx` or `.md`), sorted by frontmatter `order` (999 when missing). Files starting with `_` are skipped.
   * @returns {DocSummary[]}
   */
  function getAllDocs() {
    /** @type {DocSummary[]} */
    const docs = [];

    /** @param {string} dir @param {string[]} base_slug */
    const walk = (dir, base_slug) => {
      if (!fs.existsSync(dir)) return;
      for (const file of fs.readdirSync(dir)) {
        const file_path = path.join(dir, file);
        if (fs.statSync(file_path).isDirectory()) {
          walk(file_path, [...base_slug, file]);
        } else if (DOC_FILE.test(file) && !file.startsWith('_')) {
          const name = file.replace(DOC_FILE, '');
          const { data } = matter(fs.readFileSync(file_path, 'utf8'));
          docs.push({
            slug: name === 'index' ? base_slug : [...base_slug, name],
            title: data.title || name,
            order: data.order ?? 999,
            description: data.description,
          });
        }
      }
    };

    walk(docs_path, []);
    return docs.sort((a, b) => a.order - b.order);
  }

  /**
   * The sidebar: `_meta.json` when the folder has one, else every page in order.
   * @returns {NavItem[]}
   */
  function getNavigation() {
    const meta_path = path.join(docs_path, '_meta.json');
    if (fs.existsSync(meta_path)) return JSON.parse(fs.readFileSync(meta_path, 'utf8'));
    return getAllDocs().map((doc) => ({ slug: doc.slug, title: doc.title }));
  }

  /**
   * The doc pages in sidebar order, for previous/next links.
   * @returns {Array<{ slug: string[], title: string }>}
   */
  function getReadingOrder() {
    return readingOrder(getNavigation());
  }

  return { getDocBySlug, getAllDocs, getNavigation, getReadingOrder };
}

/**
 * Heading text → anchor id. Use the same function for the rendered headings'
 * ids, so table-of-contents links always resolve.
 * @param {string} text
 * @returns {string}
 */
export function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/**
 * The `##`–`####` headings of a markdown page, for a table of contents.
 * @param {string} content
 * @returns {Array<{ level: number, text: string, id: string }>}
 */
export function extractHeadings(content) {
  const headings = [];
  const regex = /^(#{2,4})\s+(.+)$/gm;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const text = match[2].trim();
    headings.push({ level: match[1].length, text, id: slugify(text.replace(/`/g, '')) });
  }
  return headings;
}

/**
 * Doc pages in sidebar order (depth first), for previous/next links.
 * @param {NavItem[]} navigation
 * @returns {Array<{ slug: string[], title: string }>}
 */
export function readingOrder(navigation) {
  /** @type {Array<{ slug: string[], title: string }>} */
  const out = [];
  /** @param {NavItem[]} items */
  const walk = (items) => {
    for (const item of items) {
      if (item.slug) out.push({ slug: item.slug, title: item.title });
      if (item.children) walk(item.children);
    }
  };
  walk(navigation);
  return out;
}

/**
 * A slug without a trailing `index`: a section home and its folder are one page.
 * @param {string[]} [slug]
 * @returns {string[]}
 */
function canonical(slug = []) {
  return slug[slug.length - 1] === 'index' ? slug.slice(0, -1) : slug;
}

/**
 * Public URL path of a doc page: `/docs` for the home, `/docs/api` for a section home.
 * @param {string[]} [slug]
 * @returns {string}
 */
export function docPath(slug) {
  const parts = canonical(slug);
  return parts.length ? `/docs/${parts.join('/')}` : '/docs';
}

/**
 * Raw-markdown URL path of a doc page (its mirror): `/docs/md/index` for the home.
 * @param {string[]} [slug]
 * @returns {string}
 */
export function docMarkdownPath(slug) {
  const parts = canonical(slug);
  return `/docs/md/${parts.length ? parts.join('/') : 'index'}`;
}

/**
 * A doc as standalone markdown for its mirror: the body, starting with `# <title>`, with each
 * `<Callout title="…">` turned into a blockquote led by its title, so agents get plain Markdown.
 * @param {Pick<Doc, 'frontmatter' | 'content'>} doc
 * @returns {string}
 */
export function docAsMarkdown(doc) {
  const body = doc.content.trimStart().replace(/<Callout([^>]*)>\s*([\s\S]*?)\s*<\/Callout>/g, (_, attrs, text) => {
    const title = attrs.match(/title="([^"]*)"/)?.[1];
    return `> ${title ? `**${title}:** ` : ''}${text.split('\n').join('\n> ')}`;
  });
  return body.startsWith('# ') ? body : `# ${doc.frontmatter.title}\n\n${body}`;
}

/**
 * Doc pages the navigation leaves out, as slugs like `api/tags/create`. An app's test
 * can require this to be empty, so a new page can't be missing from `_meta.json`.
 * @param {NavItem[]} navigation
 * @param {Array<Pick<DocSummary, 'slug'>>} docs
 * @returns {string[]}
 */
export function pagesMissingFromNavigation(navigation, docs) {
  const listed = new Set(readingOrder(navigation).map((item) => canonical(item.slug).join('/')));
  return docs.map((doc) => canonical(doc.slug).join('/')).filter((slug) => !listed.has(slug));
}
