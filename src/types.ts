export type ProjectCategory = 'ALL' | 'AI & VISION' | 'SOFTWARE' | 'EDUCATION' | 'CREATIVE';

export type ChapterId = 'home' | 'playground' | 'approach' | 'workshop' | 'lodge' | 'contact';

export interface ChapterSpec {
  id: ChapterId;
  code: string;
  label: string;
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
  pinX: string;
  pinY: string;
  href?: string;
  hrefLabel?: string;
}

export interface TrailMilestone {
  id: string;
  label: string;
  title: string;
  summary: string;
  pinX: string;
  pinY: string;
}

export interface SocialNode {
  id: string;
  label: string;
  handle: string;
  channel: string;
  url: string;
}

export interface ScenePlateSpec {
  id: string;
  src: string;
  alt: string;
  tStart: number;
  tPeakStart: number;
  tPeakEnd: number;
  tEnd: number;
  scaleFrom: number;
  scaleTo: number;
  origin: string;
  panXFrom: number;
  panXTo: number;
  panYFrom: number;
  panYTo: number;
}
