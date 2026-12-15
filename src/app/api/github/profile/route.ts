import { NextResponse } from 'next/server';
import { githubService } from '@/lib/github';

// GitHub data for the portfolio, fetched on the server so the token never
// reaches the browser. Responses are cached at Vercel's edge for an hour.
const USERNAME = process.env.GITHUB_USERNAME || 'kaushalag29';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [{ data: user }, { data: repos }] = await Promise.all([
      githubService.getUserData(USERNAME),
      githubService.getRepositories(USERNAME, { per_page: 100, type: 'owner' }),
    ]);

    return NextResponse.json(
      {
        user: {
          login: user.login,
          name: user.name,
          avatar_url: user.avatar_url,
          public_repos: user.public_repos,
          followers: user.followers,
          following: user.following,
          public_gists: user.public_gists,
          created_at: user.created_at,
          bio: user.bio,
        },
        repos: repos.map((repo) => ({
          id: repo.id,
          name: repo.name,
          description: repo.description,
          html_url: repo.html_url,
          homepage: repo.homepage,
          language: repo.language,
          topics: repo.topics ?? [],
          stargazers_count: repo.stargazers_count ?? 0,
          forks_count: repo.forks_count ?? 0,
          updated_at: repo.updated_at,
          fork: repo.fork,
        })),
      },
      { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
    );
  } catch (error) {
    console.error('Error in /api/github/profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch GitHub data' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
