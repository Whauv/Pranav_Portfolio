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
  url: string;
  githubUrl: string;
  stars: number;
  topics: string[];
  createdAt: string;
  pushedAt: string | null;
}

const OWNER = "Whauv";

function stepFromProject(project: Project, repo?: GitHubRepo): TimelineStep {
  const githubUrl = repo?.html_url ?? `https://github.com/${OWNER}/${project.repo}`;
  const createdAt = repo?.created_at ?? new Date().toISOString();

  return {
    id: project.repo,
    year: new Date(createdAt).getFullYear().toString(),
    label: project.name,
    tag: project.type,
    description: project.copy,
    url: project.live ?? repo?.homepage ?? githubUrl,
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

  return PROJECTS.map((project) =>
    stepFromProject(project, byName.get(project.repo.toLowerCase())),
  ).sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

export const FALLBACK_TIMELINE_STEPS: TimelineStep[] = PROJECTS.map((project) =>
  stepFromProject(project),
);
