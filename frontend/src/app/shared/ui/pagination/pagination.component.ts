import { Component, input, output } from '@angular/core';
import { ChevronLeft, ChevronRight, LucideAngularModule } from 'lucide-angular';

export const paginarLimitPlusOne = <T>(items: readonly T[], size: number) => ({
  itens: items.slice(0, size),
  temProxima: items.length > size,
});

@Component({
  selector: 'sigaas-pagination',
  imports: [LucideAngularModule],
  template: `<nav class="sigaas-pagination" aria-label="Paginação">
    <span class="sigaas-pagination-info"
      >Página {{ paginaAtual() + 1 }} • {{ totalExibido() }} registros</span
    >
    <div class="sigaas-pagination-actions">
      <button
        type="button"
        class="btn-outline"
        [disabled]="carregando() || paginaAtual() <= 0"
        (click)="paginaAlterada.emit(paginaAtual() - 1)"
      >
        <lucide-angular [img]="icons.prev" [size]="16" aria-hidden="true" />Anterior
      </button>
      <button
        type="button"
        class="btn-outline"
        [disabled]="carregando() || !temProxima()"
        (click)="paginaAlterada.emit(paginaAtual() + 1)"
      >
        Próxima<lucide-angular [img]="icons.next" [size]="16" aria-hidden="true" />
      </button>
    </div>
  </nav>`,
})
export class PaginationComponent {
  readonly paginaAtual = input<number>(0);
  readonly pageSize = input<number>(20);
  readonly temProxima = input<boolean>(false);
  readonly carregando = input<boolean>(false);
  readonly totalExibido = input<number>(0);
  readonly paginaAlterada = output<number>();
  readonly icons = { prev: ChevronLeft, next: ChevronRight };
}
