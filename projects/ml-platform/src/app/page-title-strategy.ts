import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { nonPublicMetadata, publicPageMetadata, SITE_URL } from './page-metadata';

function requestedPublicPath(route: ActivatedRouteSnapshot | null): string | undefined {
  const path = route?.data['canonicalPath'];
  if (typeof path === 'string') return path;

  // Parameterized URLs are validated by the public catalogue, not by local storage.
  if (route?.routeConfig?.path === 'experimentos/:moduleId/:lessonId') {
    return `/experimentos/${route.paramMap.get('moduleId')}/${route.paramMap.get('lessonId')}`;
  }
  if (route?.routeConfig?.path === 'linguas/mandarim/:textId') {
    return `/linguas/mandarim/${route.paramMap.get('textId')}`;
  }
  return undefined;
}

/** One owner for the same head on prerender and on every client navigation. */
@Injectable()
export class PageTitleStrategy extends TitleStrategy {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const route = snapshot.root.firstChild;
    const path = requestedPublicPath(route);
    const metadata = (path && publicPageMetadata(path)) || nonPublicMetadata(route?.routeConfig?.path);
    const url = metadata.canonicalPath ? `${SITE_URL}${metadata.canonicalPath}` : undefined;

    this.title.setTitle(metadata.title);
    this.setCanonical(url);
    this.setMeta('name', 'description', metadata.description);
    // The browser-only experiment is not an indexable public page. Remove this
    // tag again when visiting a public page (including after an invalid reading).
    this.setMeta('name', 'robots', url ? undefined : 'noindex');
    this.setMeta('property', 'og:type', 'website');
    this.setMeta('property', 'og:site_name', 'VisuaLab');
    this.setMeta('property', 'og:locale', 'pt_BR');
    this.setMeta('property', 'og:title', metadata.title);
    this.setMeta('property', 'og:description', metadata.description);
    this.setMeta('property', 'og:url', url);
    this.setMeta('property', 'og:image', `${SITE_URL}${metadata.image.path}`);
    this.setMeta('property', 'og:image:width', String(metadata.image.width));
    this.setMeta('property', 'og:image:height', String(metadata.image.height));
    this.setMeta('property', 'og:image:type', metadata.image.type);
    this.setMeta('property', 'og:image:alt', metadata.image.alt);
  }

  private setCanonical(url: string | undefined): void {
    const [first, ...duplicates] = Array.from(this.document.head.querySelectorAll('link[rel="canonical"]'));
    duplicates.forEach(link => link.remove());
    if (!url) {
      first?.remove();
      return;
    }
    const link = first ?? this.document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', url);
    if (!first) this.document.head.appendChild(link);
  }

  private setMeta(attribute: 'name' | 'property', key: string, value: string | undefined): void {
    const [first, ...duplicates] = Array.from(this.document.head.querySelectorAll(`meta[${attribute}="${key}"]`));
    duplicates.forEach(tag => tag.remove());
    if (value === undefined) {
      first?.remove();
      return;
    }
    const tag = first ?? this.document.createElement('meta');
    tag.setAttribute(attribute, key);
    tag.setAttribute('content', value);
    if (!first) this.document.head.appendChild(tag);
  }
}
