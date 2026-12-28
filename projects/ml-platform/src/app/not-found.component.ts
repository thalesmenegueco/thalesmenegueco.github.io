import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <h1>Página não encontrada</h1>
    <p>Confira o endereço ou escolha uma seção para continuar.</p>
    <ul>
      <li><a routerLink="/">Início</a></li>
      <li><a routerLink="/experimentos">Experimentos</a></li>
      <li><a routerLink="/linguas">Línguas</a></li>
    </ul>
  `,
  styles: `
    :host { display: block; max-width: 42rem; margin: 4rem auto; padding: 0 1rem; }
    li { margin-block: 0.5rem; }
  `,
})
export class NotFoundComponent {}
