import { NextResponse } from "next/server";

/**
 * Public LeetCode stats for the Lab card: problems solved, the current daily streak
 * (with the year's best as a fallback) and the latest accepted problem.
 * Read server-side from LeetCode's GraphQL API (the browser can't call it: CORS),
 * kept in memory for 10 minutes and cached at the edge so LeetCode is asked rarely.
 */
const USERNAME = "sandeshlawhale";
const TTL_MS = 10 * 60 * 1000;
const DAY = 86_400;

const QUERY = `query lab($u: String!) {
  matchedUser(username: $u) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
    userCalendar { streak submissionCalendar }
  }
  recentAcSubmissionList(username: $u, limit: 1) { title titleSlug timestamp }
}`;

export type LeetCodeStats = {
  solved: number;
  streak: number;
  bestStreak: number;
  latest: {
    title: string;
    slug: string;
    timestamp: number;
    /** The problem's number on LeetCode, e.g. "1" for Two Sum */
    id: string | null;
    difficulty: "Easy" | "Medium" | "Hard" | null;
    topics: string[];
  } | null;
  /** The last day with any submission (unix seconds), from the calendar */
  lastActive: number | null;
  profile: string;
};

type GqlResponse = {
  data?: {
    matchedUser: {
      submitStatsGlobal: { acSubmissionNum: { difficulty: string; count: number }[] };
      userCalendar: { streak: number; submissionCalendar: string };
    } | null;
    recentAcSubmissionList: { title: string; titleSlug: string; timestamp: string }[] | null;
  };
};

/** The calendar's active days (UTC midnights, in unix seconds). */
function activeDays(calendarJson: string): Set<number> {
  try {
    return new Set(Object.keys(JSON.parse(calendarJson) as Record<string, number>).map(Number));
  } catch {
    return new Set();
  }
}

/** Days in a row with a submission, ending today or yesterday (UTC, as LeetCode counts them). */
function currentStreak(days: Set<number>): number {
  let day = Math.floor(Date.now() / 1000 / DAY) * DAY;
  if (!days.has(day)) day -= DAY; // today isn't over yet: a streak that ran through yesterday still counts
  let streak = 0;
  while (days.has(day)) {
    streak++;
    day -= DAY;
  }
  return streak;
}

const PROBLEM = `query problem($slug: String!) {
  question(titleSlug: $slug) { questionFrontendId difficulty topicTags { name } }
}`;

type ProblemResponse = {
  data?: { question: { questionFrontendId: string; difficulty: string; topicTags: { name: string }[] } | null };
};

let cache: { at: number; stats: LeetCodeStats } | null = null;

async function gql<T>(query: string, variables: Record<string, string>): Promise<T> {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`LeetCode responded ${res.status}`);
  return (await res.json()) as T;
}

/** Number, difficulty and topics of a problem; missing details never sink the whole card. */
type ProblemDetails = Pick<NonNullable<LeetCodeStats["latest"]>, "id" | "difficulty" | "topics">;

async function problemDetails(slug: string): Promise<ProblemDetails> {
  try {
    const q = (await gql<ProblemResponse>(PROBLEM, { slug })).data?.question;
    const difficulty = q?.difficulty;
    return {
      id: q?.questionFrontendId ?? null,
      difficulty: difficulty === "Easy" || difficulty === "Medium" || difficulty === "Hard" ? difficulty : null,
      topics: q?.topicTags.slice(0, 2).map((t) => t.name) ?? [],
    };
  } catch {
    return { id: null, difficulty: null, topics: [] };
  }
}

async function load(): Promise<LeetCodeStats> {
  const { data } = await gql<GqlResponse>(QUERY, { u: USERNAME });
  const user = data?.matchedUser;
  if (!user) throw new Error("LeetCode user not found");

  const latest = data?.recentAcSubmissionList?.[0];
  const days = activeDays(user.userCalendar.submissionCalendar);
  return {
    solved: user.submitStatsGlobal.acSubmissionNum.find((s) => s.difficulty === "All")?.count ?? 0,
    streak: currentStreak(days),
    bestStreak: user.userCalendar.streak ?? 0,
    latest: latest
      ? {
          title: latest.title,
          slug: latest.titleSlug,
          timestamp: Number(latest.timestamp),
          ...(await problemDetails(latest.titleSlug)),
        }
      : null,
    lastActive: days.size ? Math.max(...days) : null,
    profile: `https://leetcode.com/u/${USERNAME}/`,
  };
}

export async function GET() {
  try {
    if (!cache || Date.now() - cache.at > TTL_MS) cache = { at: Date.now(), stats: await load() };
    return NextResponse.json(cache.stats, {
      headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" },
    });
  } catch (error) {
    console.error("LeetCode stats failed:", error);
    // Serve the last good numbers if LeetCode is down or rate limiting
    if (cache) return NextResponse.json(cache.stats, { headers: { "Cache-Control": "public, s-maxage=60" } });
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
