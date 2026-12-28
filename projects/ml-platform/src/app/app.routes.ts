import { Type } from '@angular/core';
import { Routes } from '@angular/router';
import { ModuleKind } from '@shared/learning';
import { StudiesComponent } from './studies/studies.component';
import { STUDY_SUBJECTS } from './studies/study-catalog';
import { sectionForSubject } from './site-navigation';

/**
 * Which component renders which module.
 *
 * A module's existence, title and status are **data** (`STUDY_SUBJECTS`). The
 * component that teaches it is **code**, so the binding lives here. A module
 * whose `subject:kind` has no binding simply has no route, which is why the
 * catalogue can list `coming-soon` courses without any routing work.
 */
const MODULE_COMPONENTS: Record<string, () => Promise<Type<unknown>>> = {
  'calculo:teoria': () =>
    import('./calculus/calculus.component').then((m) => m.CalculusComponent),
  'calculo:aplicada': () =>
    import('./calculus-practice/calculus-practice.component').then(
      (m) => m.CalculusPracticeComponent,
    ),
  'calculo:processo': () =>
    import('./calculus-process-lab/calculus-process-lab.component').then(
      (m) => m.CalculusProcessLabComponent,
    ),
  // Curso 1's theory module. The route exists only for the lesson that has content: the
  // other six theory lessons are manifests without a derivative, and the module page says
  // so rather than pretending the module is finished.
  'fundamentos:teoria': () =>
    import('./lessons/fundamentos-teoria/fundamentos-teoria.component').then(
      (m) => m.FundamentosTeoriaComponent,
    ),
};

function moduleKey(subjectId: string, kind: ModuleKind): string {
  return `${subjectId}:${kind}`;
}

/**
 * One route per available module, generated from the catalogue. Every module
 * answers on two paths:
 *
 *  - its own `route` (`/calculo/teoria`) — canonical, memorable, and what the
 *    portfolio's Phase 4 redirect stubs will target;
 *  - the generalised form (`/curso/:subjectId/:moduleKind/:moduleId`), so a
 *    course is addressable by its position in the catalogue rather than by a
 *    hand-written path.
 *
 * Both entries share one lazily-loaded component, so the two forms cannot drift
 * apart. Note that the generalised path is generated *per available module*
 * rather than as a single parameterised route: choosing a component from route
 * parameters is a code decision (see `MODULE_COMPONENTS`), so a module with no
 * component correctly has no generalised route either.
 */
const moduleRoutes: Routes = STUDY_SUBJECTS.flatMap((subject) =>
  subject.modules.flatMap((module) => {
    const loadComponent = MODULE_COMPONENTS[moduleKey(subject.id, module.kind)];
    if (module.status !== 'available' || !loadComponent || !module.route) {
      return [];
    }

    return [
      {
        path: module.route.replace(/^\//, ''),
        loadComponent,
        data: { section: sectionForSubject(subject.id), canonicalPath: module.route },
      },
      {
        path: `curso/${subject.id}/${module.kind}/${module.id}`,
        loadComponent,
        data: { section: sectionForSubject(subject.id), canonicalPath: module.route },
      },
    ];
  }),
);

/**
 * The languages section's routes, kept out of the catalogue-driven generator
 * above on purpose: language tracks are not `StudySubject`s (see
 * `languages/README.md`), so their addresses are written here, once each, and
 * the reader resolves its `:textId` from the content collection at load.
 */
const languageRoutes: Routes = [
  {
    path: 'linguas',
    loadComponent: () =>
      import('./languages/language-hub.component').then(
        (m) => m.LanguageHubComponent,
      ),
    data: { section: 'linguas', canonicalPath: '/linguas' },
  },
  {
    path: 'linguas/mandarim/tons',
    loadComponent: () => import('./languages/tones/tone-lab.component').then(m => m.ToneLabComponent),
    data: { section: 'linguas' },
  },
  {
    path: 'linguas/mandarim/:textId',
    loadComponent: () =>
      import('./languages/mandarin-reader.component').then(
        (m) => m.MandarinReaderComponent,
      ),
    data: { section: 'linguas' },
  },
];

/**
 * The Experimentos section's routes, written by hand for the same reason as the
 * languages ones: a module is a JSON file, not a `StudySubject`, so it has no
 * catalogue entry to generate an address from (see `lab/README.md`). The lesson
 * route resolves its `:moduleId` / `:lessonId` from the store at load.
 */
const labRoutes: Routes = [
  {
    path: 'experimentos',
    loadComponent: () => import('./lab/lab-hub.component').then((m) => m.LabHubComponent),
    data: { section: 'experimentos', canonicalPath: '/experimentos' },
  },
  {
    path: 'experimentos/:moduleId/:lessonId',
    loadComponent: () =>
      import('./lab/lab-lesson.component').then((m) => m.LabLessonComponent),
    data: { section: 'experimentos' },
  },
];

export const routes: Routes = [
  // The hub is eager on purpose: it is the landing surface, and lazy-loading it
  // would only add a round trip before first paint. It pulls in no course
  // widget — the same constraint every module route below obeys.
  {
    path: '',
    component: StudiesComponent,
    data: { canonicalPath: '/' },
  },
  ...moduleRoutes,
  ...languageRoutes,
  ...labRoutes,
  {
    path: '**',
    loadComponent: () => import('./not-found.component').then((m) => m.NotFoundComponent),
  },
];
