import { serveInvite } from './invitePage';

function setup(path: string, method = 'GET') {
  const assets = vi.fn(async (request: Request) => new Response(request.url));
  const request = new Request(`https://kartclub.app${path}`, { method });
  return { response: serveInvite(request, assets), assets };
}

describe('serveInvite', () => {
  it('serves the static page of the race invite', async () => {
    const { response } = setup('/race/ABCD2345?utm=whatsapp');

    expect(await (await response)!.text()).toBe(
      'https://kartclub.app/invite/race',
    );
  });

  it('serves the page of the group invite, also to HEAD', async () => {
    const { response } = setup('/group/GRUPQ789', 'HEAD');

    expect(response).not.toBeNull();
  });

  it('leaves what is not an invite to the site', () => {
    expect(setup('/race/nada').response).toBeNull();
    expect(setup('/support').response).toBeNull();
    expect(setup('/race/ABCD2345', 'POST').response).toBeNull();
  });
});
