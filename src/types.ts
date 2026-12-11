export type ProjectCategory = 'ALL' | 'AI & VISION' | 'SOFTWARE' | 'EDUCATION' | 'CREATIVE';

export type ExpeditionChapterId = 'drop' | 'slope' | 'roof' | 'lodge' | 'summit';

export interface ChapterMark {
  id: ExpeditionChapterId;
  code: string;
  label: string;
  scrollT: number;
  altitude: string;
  tone: 'day' | 'lodge' | 'sunset';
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

export interface SocialNode {
  id: string;
  label: string;
  handle: string;
  channel: string;
  url: string;
}

export interface CubeFaceSpec {
  id: 'front' | 'right' | 'back' | 'left' | 'top' | 'bottom';
  tag: string;
  title: string;
  subtitle: string;
  bullets: string[];
  accentBg: string;
  accentBorder: string;
  rotX: number;
  rotY: number;
}

/**
 * Future upgrade hook: when Pol supplies stacked 2D photo cutouts of himself
 * (e.g. background coat layer, core torso layer, board grab layer, goggles glint),
 * drop PNG URLs into PhotoStackConfig to swap out the procedural stickman seamlessly.
 */
export interface PhotoStackLayer {
  src: string;
  zOffsetPx: number;
  parallaxScale: number;
}
