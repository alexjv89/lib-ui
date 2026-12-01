import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createDocs, extractHeadings, slugify, readingOrder, docPath, docMarkdownPath, docAsMarkdown, pagesMissingFromNavigation,
} from '../../src/docs/index.js';

const SITE_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures/docs-site');
const { getDocBySlug, getAllDocs, getNavigation, getReadingOrder } = createDocs(SITE_PATH);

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

  it('serves a .md page', () => {
    assert.equal(getDocBySlug(['api', 'plain'])?.frontmatter.title, 'Plain Markdown');
  });

  it('finds nothing outside the docs folder', () => {
    // fixtures/outside.mdx exists, one folder above the docs folder
    assert.equal(getDocBySlug(['..', 'outside']), null);
    assert.equal(getDocBySlug(['api', '..', '..', 'outside']), null);
  });
});

describe('getAllDocs', () => {
  it('lists every page in frontmatter order and skips files starting with _', () => {
    const docs = getAllDocs().filter((doc) => doc.slug[0] !== 'no-meta');
    assert.deepEqual(docs.map((doc) => doc.title), ['Home', 'Guide', 'API Overview', 'Plain Markdown']);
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

describe('getReadingOrder', () => {
  it('lists the sidebar pages depth first', () => {
    assert.deepEqual(getReadingOrder(), [
      { slug: [], title: 'Home' },
      { slug: ['api', 'index'], title: 'API Overview' },
    ]);
  });
});

describe('readingOrder', () => {
  it('walks nested groups depth first and skips group headings', () => {
    const navigation = [
      { slug: [], title: 'Home' },
      { title: 'API', children: [{ slug: ['api', 'auth'], title: 'Auth' }, { title: 'Endpoints', children: [{ slug: ['api', 'e', 'list'], title: 'List' }] }] },
      { slug: ['faq'], title: 'FAQ' },
    ];
    assert.deepEqual(readingOrder(navigation).map((item) => item.title), ['Home', 'Auth', 'List', 'FAQ']);
  });
});

describe('docPath and docMarkdownPath', () => {
  it('give the docs home its own URL', () => {
    assert.equal(docPath([]), '/docs');
    assert.equal(docMarkdownPath([]), '/docs/md/index');
  });

  it('give a page its slug URL', () => {
    assert.equal(docPath(['api', 'auth']), '/docs/api/auth');
    assert.equal(docMarkdownPath(['api', 'auth']), '/docs/md/api/auth');
  });

  it('drop a trailing index, so a section home has one URL', () => {
    assert.equal(docPath(['api', 'index']), '/docs/api');
    assert.equal(docMarkdownPath(['api', 'index']), '/docs/md/api');
    assert.equal(docPath(['index']), '/docs');
  });
});

describe('docAsMarkdown', () => {
  it('adds the title as a heading when the body has none', () => {
    assert.equal(docAsMarkdown({ frontmatter: { title: 'Guide' }, content: '\nA page\n' }), '# Guide\n\nA page\n');
  });

  it('turns a Callout into a blockquote led by its title', () => {
    const content = 'Intro\n\n<Callout type="warning" title="Beta">\n  Line one\nLine two\n</Callout>\n\n<Callout>No title</Callout>\n';
    assert.equal(
      docAsMarkdown({ frontmatter: { title: 'Guide' }, content }),
      '# Guide\n\nIntro\n\n> **Beta:** Line one\n> Line two\n\n> No title\n',
    );
  });

  it('keeps a body that already starts with a heading', () => {
    assert.equal(docAsMarkdown({ frontmatter: { title: 'Guide' }, content: '\n# Getting Started\n\nA page\n' }), '# Getting Started\n\nA page\n');
  });
});

describe('pagesMissingFromNavigation', () => {
  it('lists doc pages the navigation leaves out', () => {
    assert.deepEqual(pagesMissingFromNavigation(getNavigation(), getAllDocs()).filter((slug) => !slug.startsWith('no-meta')), ['guide', 'api/plain']);
  });

  it('is empty when every page is listed', () => {
    const navigation = [{ slug: [], title: 'Home' }, { title: 'API', children: [{ slug: ['api', 'index'], title: 'API' }] }];
    assert.deepEqual(pagesMissingFromNavigation(navigation, [{ slug: [] }, { slug: ['api'] }]), []);
  });
});

describe('slugify', () => {
  it('makes a lowercase, dash-separated anchor id', () => {
    assert.equal(slugify('Set up: API keys!'), 'set-up-api-keys');
  });
});

describe('extractHeadings', () => {
  it('returns ## to #### headings with anchor ids', () => {
    const headings = extractHeadings('# Title\n## First steps\n### Set up: keys\n#### The `run` command\n##### Too deep\n');
    assert.deepEqual(headings, [
      { level: 2, text: 'First steps', id: 'first-steps' },
      { level: 3, text: 'Set up: keys', id: 'set-up-keys' },
      { level: 4, text: 'The `run` command', id: 'the-run-command' },
    ]);
  });
});
