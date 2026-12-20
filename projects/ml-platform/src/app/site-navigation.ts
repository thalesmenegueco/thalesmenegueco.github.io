/** The four public learning areas, in the same order as the home catalogue. */
export type SectionId = 'calculo' | 'experimentos' | 'linguas' | 'outros-cursos';

export interface SiteNavigationItem {
  id: SectionId;
  label: string;
  route: string;
  fragment?: SectionId;
}

/**
 * Courses have their catalogue on the home; experiments and languages have
 * their own hubs. The destinations do not depend on the current route.
 */
export const SITE_NAVIGATION: readonly SiteNavigationItem[] = [
  { id: 'calculo', label: 'Cálculo', route: '/', fragment: 'calculo' },
  { id: 'experimentos', label: 'Experimentos', route: '/experimentos' },
  { id: 'linguas', label: 'Línguas', route: '/linguas' },
  { id: 'outros-cursos', label: 'Outros Cursos', route: '/', fragment: 'outros-cursos' },
];

export function sectionForSubject(subjectId: string): SectionId {
  return subjectId === 'calculo' ? 'calculo' : 'outros-cursos';
}

/** Route metadata wins; only the home supplies a section fragment as fallback. */
export function activeSection(routeSection: unknown, homeFragment: string | null): SectionId | null {
  return SITE_NAVIGATION.find(item => item.id === routeSection)?.id ??
    SITE_NAVIGATION.find(item => item.id === homeFragment)?.id ??
    null;
}
