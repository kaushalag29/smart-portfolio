import { NextResponse } from 'next/server';

// LeetCode stats from LeetCode's public GraphQL endpoint, fetched on the server
// (the browser can't call it directly) and cached at Vercel's edge for an hour.
// Returns the same shape the old leetcode-stats-api.herokuapp.com service did.
const USERNAME = process.env.LEETCODE_USERNAME || 'kaushalag29';

const QUERY = `
  query userStats($username: String!) {
    allQuestionsCount { difficulty count }
    matchedUser(username: $username) {
      contributions { points }
      profile { ranking reputation }
      submitStats {
        acSubmissionNum { difficulty count submissions }
        totalSubmissionNum { difficulty count submissions }
      }
    }
  }
`;

type Count = { difficulty: string; count: number; submissions?: number };

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: `https://leetcode.com/${USERNAME}/`,
        'User-Agent': 'Mozilla/5.0 (portfolio stats)',
      },
      body: JSON.stringify({ query: QUERY, variables: { username: USERNAME } }),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`LeetCode responded ${res.status}`);

    const { data, errors } = await res.json();
    const user = data?.matchedUser;
    if (errors?.length || !user) throw new Error(errors?.[0]?.message || 'User not found');

    const by = (list: Count[], d: string) => list.find((x) => x.difficulty === d);
    const totals: Count[] = data.allQuestionsCount;
    const solved: Count[] = user.submitStats.acSubmissionNum;
    const attempts: Count[] = user.submitStats.totalSubmissionNum;

    const acSubs = by(solved, 'All')?.submissions ?? 0;
    const allSubs = by(attempts, 'All')?.submissions ?? 0;

    return NextResponse.json(
      {
        status: 'success',
        totalSolved: by(solved, 'All')?.count ?? 0,
        totalQuestions: by(totals, 'All')?.count ?? 0,
        easySolved: by(solved, 'Easy')?.count ?? 0,
        totalEasy: by(totals, 'Easy')?.count ?? 0,
        mediumSolved: by(solved, 'Medium')?.count ?? 0,
        totalMedium: by(totals, 'Medium')?.count ?? 0,
        hardSolved: by(solved, 'Hard')?.count ?? 0,
        totalHard: by(totals, 'Hard')?.count ?? 0,
        acceptanceRate: allSubs ? Math.round((acSubs / allSubs) * 10000) / 100 : 0,
        ranking: user.profile?.ranking ?? 0,
        reputation: user.profile?.reputation ?? 0,
        contributionPoints: user.contributions?.points ?? 0,
      },
      { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
    );
  } catch (error) {
    console.error('Error in /api/leetcode:', error);
    return NextResponse.json(
      { status: 'error', error: 'Failed to fetch LeetCode stats' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
