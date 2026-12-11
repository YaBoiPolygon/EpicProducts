export type ProjectCategory = 'ALL' | 'AI & VISION' | 'SOFTWARE' | 'EDUCATION' | 'CREATIVE';

export type ChapterId = 'home' | 'slope' | 'dash' | 'workshop' | 'lodge' | 'summit';

export interface ChapterSpec {
  id: ChapterId;
  code: string;
  title: string;
  shortNav: string;
  scrollT: number;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  tagline: string;
  category: Exclude<ProjectCategory, 'ALL'>;
  status: 'LIVE' | 'FLAGSHIP';
  liveUrl?: string;
  repoUrl: string;
  stack: string[];
  description: string;
  highlights: string[];
}

export interface VentureMission {
  id: string;
  code: string;
  title: string;
  status: 'ACTIVE' | 'ACTIVE-ISH' | 'BUILDING' | 'CONCEPT';
  summary: string;
  kpi: string;
  href?: string;
  hrefLabel?: string;
}

export interface TrailMilestone {
  id: string;
  label: string;
  title: string;
  summary: string;
}

export interface SocialNode {
  id: string;
  label: string;
  handle: string;
  channel: string;
  url: string;
}
