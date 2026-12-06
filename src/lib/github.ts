import { PROJECTS, type Project } from "../content/profile";

export interface GitHubRepo {
  id: number;
  name: string;
  html_url: string;
  homepage: string | null;
  created_at: string;
  pushed_at: string;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
}

export interface TimelineStep {
  id: string;
  year: string;
  label: string;
  tag: string;
  description: string;
  /** One verifiable outcome, shown above the copy. */
  result: string;
  flagship: boolean;
  url: string;
  /** Null when the repo is not public. */
  githubUrl: string | null;
  stars: number;
  topics: string[];
  createdAt: string;
  pushedAt: string | null;
}

const OWNER = "Whauv";

function stepFromProject(project: Project, repo?: GitHubRepo): TimelineStep {
  // Savant has no public repo, so there is nothing to link to.
  const githubUrl = project.repo
    ? repo?.html_url ?? `https://github.com/${OWNER}/${project.repo}`
    : null;
  const createdAt = repo?.created_at ?? new Date().toISOString();

  return {
    id: project.repo || project.name.toLowerCase(),
    year: new Date(createdAt).getFullYear().toString(),
    label: project.name,
    tag: project.type,
    description: project.copy,
    result: project.result,
    flagship: Boolean(project.flagship),
    url: project.live ?? repo?.homepage ?? githubUrl ?? "",
    githubUrl,
    stars: repo?.stargazers_count ?? 0,
    topics: project.stack,
    createdAt,
    pushedAt: repo?.pushed_at ?? null,
  };
}

// The curated list is the source of truth for what shows and what it says.
// GitHub only supplies live metadata: stars, dates, real URLs.
export async function fetchGitHubTimelineSteps(): Promise<TimelineStep[]> {
  let byName = new Map<string, GitHubRepo>();

  try {
    const res = await fetch(
      `https://api.github.com/users/${OWNER}/repos?per_page=100`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (res.ok) {
      const repos: GitHubRepo[] = await res.json();
      byName = new Map(repos.map((repo) => [repo.name.toLowerCase(), repo]));
    }
  } catch {
    // Offline or rate-limited: the curated copy still stands on its own.
  }

  // Flagships lead; the rest fall back to chronological order.
  return PROJECTS.map((project) =>
    stepFromProject(project, byName.get(project.repo.toLowerCase())),
  ).sort((a, b) => {
    if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

export const FALLBACK_TIMELINE_STEPS: TimelineStep[] = PROJECTS.map((project) =>
  stepFromProject(project),
);
