import { mergeApplicationConfig } from '@angular/core';
import { PrerenderFallback, RenderMode, provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { BUNDLED_LAB_MODULES } from './lab/lab-catalog';
import { MANDARIN_TEXT_SOURCES } from './languages/mandarin-texts';

export const serverConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(withRoutes([
      {
        path: 'experimentos/:moduleId/:lessonId',
        renderMode: RenderMode.Prerender,
        fallback: PrerenderFallback.Client,
        async getPrerenderParams() {
          return BUNDLED_LAB_MODULES.flatMap(module =>
            module.lessons.map(lesson => ({ moduleId: module.id, lessonId: lesson.id })),
          );
        },
      },
      { path: 'linguas/mandarim/tons', renderMode: RenderMode.Prerender },
      {
        path: 'linguas/mandarim/:textId',
        renderMode: RenderMode.Prerender,
        fallback: PrerenderFallback.None,
        async getPrerenderParams() {
          return MANDARIN_TEXT_SOURCES.map(text => ({ textId: text.id }));
        },
      },
      { path: '**', renderMode: RenderMode.Prerender },
    ])),
  ],
});
