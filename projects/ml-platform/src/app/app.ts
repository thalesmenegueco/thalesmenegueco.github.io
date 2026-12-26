import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { SITE_NAVIGATION, activeSection } from './site-navigation';
import { LearningSession } from './progress/learning-session';

/**
 * Persistent navigation and a contextual return for Calculus. The route's
 * lightweight section metadata is enough to highlight a learning area,
 * including aliases and child pages, without loading any course content.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);
  readonly navigation = SITE_NAVIGATION;
  readonly session = inject(LearningSession);

  private readLocation() {
    const route = this.router.routerState.snapshot.root.firstChild;
    const isHome = route?.routeConfig?.path === '';
    const fragment = isHome ? this.router.parseUrl(this.router.url).fragment : null;
    return {
      home: isHome,
      section: activeSection(route?.data['section'], fragment),
    };
  }

  readonly location = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.readLocation()),
    ),
    { initialValue: this.readLocation() },
  );
}
