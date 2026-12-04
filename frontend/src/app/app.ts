import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-root',
  imports: [MatButtonModule, RouterOutlet],
  template: `
    <main>
      <h1>Sistema de Piscicultura</h1>

      <button type="button" mat-flat-button (click)="carregarTanques()">
        Carregar tanques
      </button>

      <p role="status">{{ mensagem() }}</p>

      <router-outlet />
    </main>
  `,
})
export class App {
  private readonly http = inject(HttpClient);
  readonly mensagem = signal('');

  carregarTanques(): void {
    this.mensagem.set('Carregando…');

    this.http.get<{ id: number; nome: string }[]>('tanques.json').subscribe({
      next: (tanques) => {
        this.mensagem.set(tanques.map((tanque) => tanque.nome).join(', '));
      },
      error: () => {
        this.mensagem.set('Não foi possível carregar os tanques.');
      },
    });
  }
}