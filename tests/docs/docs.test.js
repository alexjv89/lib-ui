import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDocs, extractHeadings } from '../../src/docs/index.js';

const SITE_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures/docs-site');
const { getDocBySlug, getAllDocs, getNavigation } = createDocs(SITE_PATH);

describe('getDocBySlug', () => {
  it('serves the docs home for an empty slug', () => {
    assert.equal(getDocBySlug([])?.frontmatter.title, 'Home');
  });

  it('serves a page by its file name, with frontmatter and content', () => {
    const doc = getDocBySlug(['guide']);
    assert.equal(doc?.frontmatter.title, 'Guide');
    assert.match(doc?.content ?? '', /A page/);
    assert.deepEqual(doc?.slug, ['guide']);
  });

  it('serves a section home at its folder slug, as getAllDocs lists it', () => {
    const section = getAllDocs().find((doc) => doc.title === 'API Overview');
    assert.deepEqual(section?.slug, ['api']);
    assert.equal(getDocBySlug(section?.slug)?.frontmatter.title, 'API Overview');
  });

  it('still serves a section home at <folder>/index', () => {
    assert.equal(getDocBySlug(['api', 'index'])?.frontmatter.title, 'API Overview');
  });

  it('returns null for a page that does not exist', () => {
    assert.equal(getDocBySlug(['missing']), null);
  });
});

describe('getAllDocs', () => {
  it('lists every page in frontmatter order and skips files starting with _', () => {
    const docs = getAllDocs().filter((doc) => doc.slug[0] !== 'no-meta');
    assert.deepEqual(docs.map((doc) => doc.title), ['Home', 'Guide', 'API Overview']);
    assert.equal(docs[1].description, 'How to start');
  });

  it('returns no docs for a folder that does not exist', () => {
    assert.deepEqual(createDocs(path.join(SITE_PATH, 'missing')).getAllDocs(), []);
  });
});

describe('getNavigation', () => {
  it('reads _meta.json when the folder has one', () => {
    assert.equal(getNavigation()[1].title, 'API');
  });

  it('lists every page in order when there is no _meta.json', () => {
    const { getNavigation: navigation } = createDocs(path.join(SITE_PATH, 'no-meta'));
    assert.deepEqual(navigation(), [{ slug: [], title: 'Only Page' }]);
  });
});

describe('extractHeadings', () => {
  it('returns ## to #### headings with anchor ids', () => {
    const headings = extractHeadings('# Title\n## First steps\n### Set up: keys\n##### Too deep\n');
    assert.deepEqual(headings, [
      { level: 2, text: 'First steps', id: 'first-steps' },
      { level: 3, text: 'Set up: keys', id: 'set-up-keys' },
    ]);
  });
});
