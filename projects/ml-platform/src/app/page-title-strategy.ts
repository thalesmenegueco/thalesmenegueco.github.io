import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, DefaultTitleStrategy, RouterStateSnapshot } from '@angular/router';
import { LAB_INDEX, MANDARIN_INDEX } from './progress/learning-index';

const SITE_URL = 'https://www.visualab.dev';

function canonicalPath(route: ActivatedRouteSnapshot | null): string | undefined {
  const path = route?.data['canonicalPath'];
  if (typeof path === 'string') return path;

  if (route?.routeConfig?.path === 'experimentos/:moduleId/:lessonId') {
    const moduleId = route.paramMap.get('moduleId');
    const lessonId = route.paramMap.get('lessonId');
    const module = LAB_INDEX.find(entry => entry.id === moduleId);
    if (module?.lessons.some(lesson => lesson.id === lessonId)) {
      return `/experimentos/${moduleId}/${lessonId}`;
    }
  }

  if (route?.routeConfig?.path === 'linguas/mandarim/:textId') {
    const textId = route.paramMap.get('textId');
    if (MANDARIN_INDEX.some(text => text.id === textId)) return `/linguas/mandarim/${textId}`;
  }

  return undefined;
}

@Injectable()
export class PageTitleStrategy extends DefaultTitleStrategy {
  private readonly document = inject(DOCUMENT);

  constructor() {
    super(inject(Title));
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    super.updateTitle(snapshot);

    const path = canonicalPath(snapshot.root.firstChild);
    const existing = this.document.head.querySelector('link[rel="canonical"]');
    if (!path) {
      existing?.remove();
      return;
    }

    const link = existing ?? this.document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', `${SITE_URL}${path}`);
    if (!existing) this.document.head.appendChild(link);
  }
}
