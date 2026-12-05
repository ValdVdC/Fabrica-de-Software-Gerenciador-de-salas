import { Injectable, OnDestroy, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';
export interface ToastItem {
  id: number;
  texto: string;
  tipo: ToastType;
}

@Injectable({ providedIn: 'root' })
export class ToastService implements OnDestroy {
  private nextId = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  readonly mensagens = signal<ToastItem[]>([]);
  readonly sucesso = (t: string) => this.mostrar(t, 'success');
  readonly erro = (t: string) => this.mostrar(t, 'error', 6000);
  readonly aviso = (t: string) => this.mostrar(t, 'warning');
  readonly info = (t: string) => this.mostrar(t, 'info');

  mostrar(texto: string, tipo: ToastType = 'info', duracaoMs = 4500): void {
    const id = ++this.nextId;
    this.mensagens.update((l) => [...l, { id, texto, tipo }]);
    if (duracaoMs > 0)
      this.timers.set(
        id,
        setTimeout(() => this.dispensar(id), duracaoMs),
      );
  }

  dispensar(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.mensagens.update((l) => l.filter((i) => i.id !== id));
  }

  ngOnDestroy = () => {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  };
}
