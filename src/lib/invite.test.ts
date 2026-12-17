import { appInviteLink, invitePage, parseInvitePath } from './invite';

describe('parseInvitePath', () => {
  it('reads the race and the group invites', () => {
    expect(parseInvitePath('/race/ABCD2345')).toEqual({
      kind: 'race',
      code: 'ABCD2345',
    });
    expect(parseInvitePath('/group/GRUPQ789/')).toEqual({
      kind: 'group',
      code: 'GRUPQ789',
    });
  });

  it('accepts a code typed in lowercase', () => {
    expect(parseInvitePath('/Race/abcd2345')).toEqual({
      kind: 'race',
      code: 'ABCD2345',
    });
  });

  it('refuses what is not an invite code', () => {
    expect(parseInvitePath('/race')).toBeNull();
    expect(parseInvitePath('/race/ABC')).toBeNull();
    expect(parseInvitePath('/race/ABCD23450')).toBeNull();
    // 0, O, 1 e I não existem nos códigos.
    expect(parseInvitePath('/race/ABCD0123')).toBeNull();
    expect(parseInvitePath('/race/ABCD2345/more')).toBeNull();
    expect(parseInvitePath('/event/ABCD2345')).toBeNull();
  });
});

describe('invite links', () => {
  it('points to the static page and to the app', () => {
    expect(invitePage('group')).toBe('/invite/group');
    expect(appInviteLink({ kind: 'race', code: 'ABCD2345' })).toBe(
      'com.kartclub.app://race/ABCD2345',
    );
  });
});
