import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildLlmsTxt, docsSections } from '../../src/docs/index.js';

const SITE = { name: 'Acme', url: 'https://acme.example.com', description: 'Ledgers for developers.' };

describe('buildLlmsTxt', () => {
  it('starts with the product name and what it is', () => {
    // Act
    const text = buildLlmsTxt(SITE, []);

    // Assert
    assert.deepEqual(text.split('\n').slice(0, 3), ['# Acme', '', '> Ledgers for developers.']);
  });

  it('lists each section as a heading with its links and descriptions', () => {
    // Arrange
    const sections = [{ title: 'API', links: [
      { title: 'Auth', url: 'https://acme.example.com/docs/md/api/auth', description: 'API keys' },
      { title: 'Errors', url: 'https://acme.example.com/docs/md/api/errors' },
    ] }];

    // Act
    const text = buildLlmsTxt(SITE, sections);

    // Assert
    assert.ok(text.includes('## API\n\n- [Auth](https://acme.example.com/docs/md/api/auth): API keys\n- [Errors](https://acme.example.com/docs/md/api/errors)\n'));
  });

  it('adds the optional details paragraph after the description', () => {
    // Act
    const text = buildLlmsTxt({ ...SITE, details: 'Early release: start with the Quick Start.' }, []);

    // Assert
    assert.ok(text.includes('> Ledgers for developers.\n\nEarly release: start with the Quick Start.\n'));
  });

  it('renders nested sections one heading level deeper', () => {
    // Arrange
    const sections = [{ title: 'API', links: [], sections: [
      { title: 'Accounts', links: [{ title: 'List', url: 'https://acme.example.com/docs/md/api/accounts/list' }] },
    ] }];

    // Act
    const text = buildLlmsTxt(SITE, sections);

    // Assert
    assert.ok(text.includes('## API\n\n### Accounts\n\n- [List](https://acme.example.com/docs/md/api/accounts/list)\n'));
  });

  it('adds a Related section only when related links are given', () => {
    // Arrange
    const related = [{ title: 'Other', url: 'https://other.example.com/llms.txt' }];

    // Act / Assert
    assert.ok(buildLlmsTxt(SITE, [], related).includes('## Related\n\n- [Other](https://other.example.com/llms.txt)'));
    assert.ok(!buildLlmsTxt(SITE, []).includes('## Related'));
  });
});

describe('docsSections', () => {
  it('puts top-level pages under Overview and nested groups in sub-sections', () => {
    // Arrange
    const navigation = [
      { slug: [], title: 'Overview' },
      { title: 'API', children: [
        { slug: ['api', 'auth'], title: 'Auth' },
        { title: 'Endpoints', children: [{ slug: ['api', 'endpoints', 'accounts'], title: 'Accounts' }] },
      ] },
    ];
    const docs = [
      { slug: [], title: 'Overview', description: 'Start here' },
      { slug: ['api', 'auth'], title: 'Auth', description: 'API keys' },
      { slug: ['api', 'endpoints', 'accounts'], title: 'Accounts' },
    ];

    // Act
    const sections = docsSections(SITE.url, navigation, docs);

    // Assert
    assert.deepEqual(sections, [
      { title: 'Overview', links: [{ title: 'Overview', url: 'https://acme.example.com/docs/md/index', description: 'Start here' }] },
      { title: 'API',
        links: [{ title: 'Auth', url: 'https://acme.example.com/docs/md/api/auth', description: 'API keys' }],
        sections: [{ title: 'Endpoints', links: [
          { title: 'Accounts', url: 'https://acme.example.com/docs/md/api/endpoints/accounts', description: undefined },
        ] }] },
    ]);
  });

  it('matches a navigation slug ending in index to its section home page', () => {
    // Arrange
    const navigation = [{ title: 'API', children: [{ slug: ['api', 'accounts', 'index'], title: 'Accounts' }] }];
    const docs = [{ slug: ['api', 'accounts'], title: 'Accounts', description: 'Account endpoints' }];

    // Act
    const [api] = docsSections(SITE.url, navigation, docs);

    // Assert
    assert.deepEqual(api.links, [{ title: 'Accounts', url: 'https://acme.example.com/docs/md/api/accounts/index', description: 'Account endpoints' }]);
  });

  it('lists doc pages missing from the navigation under Other pages', () => {
    // Arrange
    const navigation = [{ slug: [], title: 'Overview' }];
    const docs = [{ slug: [], title: 'Overview' }, { slug: ['api', 'tags', 'create'], title: 'Create a Tag', description: 'POST /tags' }];

    // Act
    const sections = docsSections(SITE.url, navigation, docs);

    // Assert
    assert.deepEqual(sections[sections.length - 1], { title: 'Other pages', links: [
      { title: 'Create a Tag', url: 'https://acme.example.com/docs/md/api/tags/create', description: 'POST /tags' },
    ] });
  });
});
