import { mailto, storeLinks } from './site';

describe('storeLinks', () => {
  it('lists both stores, with null links while unpublished', () => {
    expect(storeLinks({ appStore: null, googlePlay: null })).toEqual([
      { store: 'appStore', label: 'App Store', href: null },
      { store: 'googlePlay', label: 'Google Play', href: null },
    ]);
  });

  it('keeps the published links', () => {
    const links = storeLinks({
      appStore: 'https://apps.apple.com/app/id1',
      googlePlay: null,
    });
    expect(links.map(link => link.href)).toEqual([
      'https://apps.apple.com/app/id1',
      null,
    ]);
  });
});

describe('mailto', () => {
  it('links the address', () => {
    expect(mailto('a@b.com')).toBe('mailto:a@b.com');
  });

  it('encodes the subject', () => {
    expect(mailto('a@b.com', 'Excluir conta')).toBe(
      'mailto:a@b.com?subject=Excluir%20conta',
    );
  });
});
