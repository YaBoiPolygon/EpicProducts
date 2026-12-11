export type ProjectCategory = 'ALL' | 'SOFTWARE' | 'AI & VISION' | 'EDUCATION' | 'CREATIVE';

export type ProjectAccent = 'cyan' | 'violet' | 'lime' | 'amber' | 'rose';

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  tagline: string;
  category: Exclude<ProjectCategory, 'ALL'>;
  accent: ProjectAccent;
  year: string;
  status: 'LIVE' | 'ACTIVE DEV' | 'FLAGSHIP';
  liveUrl?: string;
  repoUrl: string;
  stack: string[];
  description: string;
  highlights: string[];
  visualMotif:
    | 'windmill'
    | 'music'
    | 'shortcut'
    | 'lv'
    | 'docs'
    | 'biology'
    | 'llop'
    | 'portal'
    | 'album'
    | 'bigthree'
    | 'unfiltered';
}

export interface CapabilityPillar {
  id: string;
  domain: 'ENGINEERING' | 'ACADEMICS' | 'ATHLETICS' | 'CREATIVE';
  code: string;
  title: string;
  metric: string;
  summary: string;
  tags: string[];
  accent: ProjectAccent;
}

export interface VentureMission {
  id: string;
  code: string;
  title: string;
  status: 'ACTIVE' | 'ACTIVE-ISH' | 'BUILDING' | 'CONCEPT';
  horizon: string;
  summary: string;
  pipelineSteps: string[];
  kpis: { label: string; value: string }[];
  href?: string;
  hrefLabel?: string;
  accent: ProjectAccent;
}

export interface SocialNode {
  id: string;
  label: string;
  handle: string;
  channel: string;
  url: string;
  accent: ProjectAccent;
}
