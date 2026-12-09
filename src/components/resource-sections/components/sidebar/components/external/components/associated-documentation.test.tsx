import { isBitbucketRepo, isGithubRepo } from './associated-documentation';

describe('repository host matching', () => {
  it.each([
    'https://github.com/org/repo',
    'http://www.github.com/org/repo',
    'github.com/org/repo',
    'git@github.com:org/repo.git',
    'https://github.example.org/org/repo',
  ])('treats %s as GitHub', repo => {
    expect(isGithubRepo(repo)).toBe(true);
    expect(isBitbucketRepo(repo)).toBe(false);
  });

  it.each([
    'https://gitlab.com/org/repo',
    'https://example.org/github/repo',
    'https://git.example.org/org/repo',
    'not a url',
    '',
  ])('does not treat %s as GitHub', repo => {
    expect(isGithubRepo(repo)).toBe(false);
  });

  it('treats bitbucket.org as Bitbucket', () => {
    expect(isBitbucketRepo('https://bitbucket.org/org/repo')).toBe(true);
    expect(isBitbucketRepo('https://example.org/bitbucket')).toBe(false);
  });
});
