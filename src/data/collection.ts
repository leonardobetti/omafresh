import rawCollection from './collection.json';

export interface Work {
  id: string;
  name: string;
  source: string;
  focus: number;
  alt: string;
  hasIntro: boolean;
}

export interface Scheme {
  id: string;
  name: string;
  repo: string;
  installCmd: string;
  light: boolean;
  background: string;
  colors: string[];
  works: Work[];
}

export const collection: Scheme[] = rawCollection;

export function getScheme(schemeId?: string): Scheme {
  return collection.find((s) => s.id === schemeId) ?? collection[0];
}

export function getWork(scheme: Scheme, workId?: string): Work {
  return scheme.works.find((w) => w.id === workId) ?? scheme.works[0];
}

export function findWorkLocation(workId: string): { scheme: Scheme; work: Work } | undefined {
  for (const scheme of collection) {
    const work = scheme.works.find((w) => w.id === workId);
    if (work) return { scheme, work };
  }
  return undefined;
}

export function assetPath(relativePath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanRel = relativePath.replace(/^\.?\//, '');
  return `${normalizedBase}${cleanRel}`;
}

export const totalWorkCount = collection.reduce((sum, s) => sum + s.works.length, 0);
