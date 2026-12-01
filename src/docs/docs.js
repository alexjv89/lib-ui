// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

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
   * One doc page by slug. `[]` is the docs home (`index.mdx`); a section home
   * (`api/index.mdx`) resolves at `['api']`, as getAllDocs lists it, and at `['api', 'index']`.
   * @param {string[]} [slug]
   * @returns {Doc | null}
   */
  function getDocBySlug(slug) {
    const slug_path = slug?.length ? slug.join('/') : 'index';
    const file_path = [
      path.join(docs_path, `${slug_path}.mdx`),
      path.join(docs_path, slug_path, 'index.mdx'),
    ].find((candidate) => fs.existsSync(candidate));
    if (!file_path) return null;

    const { data, content } = matter(fs.readFileSync(file_path, 'utf8'));
    return { frontmatter: data, content, slug: slug || [] };
  }

  /**
   * Every doc page, sorted by frontmatter `order` (999 when missing). Files starting with `_` are skipped.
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
        } else if (file.endsWith('.mdx') && !file.startsWith('_')) {
          const name = file.replace('.mdx', '');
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

  return { getDocBySlug, getAllDocs, getNavigation };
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
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    headings.push({ level: match[1].length, text, id });
  }
  return headings;
}
