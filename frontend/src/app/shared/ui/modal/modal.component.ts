import { Component, input, output, signal } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';
import { OverlayBaseDirective } from '../overlay-focus.util';

@Component({
  selector: 'sigaas-modal',
  standalone: true,
  imports: [LucideAngularModule],
  template: `@if (aberto()) {
    <div class="sigaas-modal-backdrop" (click)="$event.target === $event.currentTarget && fechar()">
      <div
        #panel
        [class]="'sigaas-modal-panel sigaas-modal--' + largura()"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
      >
        <header class="sigaas-overlay-header">
          <h2 [id]="titleId" class="sigaas-overlay-title">{{ titulo() }}</h2>
          <button
            type="button"
            class="sigaas-close"
            aria-label="Fechar"
            [disabled]="ocupado()"
            (click)="fechar()"
          >
            <lucide-angular [img]="closeIcon" [size]="18" [strokeWidth]="2" aria-hidden="true" />
          </button>
        </header>
        @if (descarte()) {
          <div class="sigaas-discard-bar" role="alert">
            <span>Descartar alterações não salvas?</span>
            <button type="button" class="btn-secondary" (click)="descarte.set(false)">
              Continuar
            </button>
            <button
              type="button"
              class="btn-danger"
              data-testid="modal-confirm-discard"
              (click)="fechar(true)"
            >
              Descartar
            </button>
          </div>
        }
        <div class="sigaas-overlay-body"><ng-content /></div>
      </div>
    </div>
  }`,
})
export class ModalComponent extends OverlayBaseDirective {
  readonly titulo = input.required<string>();
  readonly largura = input<'sm' | 'md' | 'lg'>('md');
  readonly ocupado = input(false);
  readonly temAlteracoes = input(false);
  readonly fechado = output<void>();
  readonly closeIcon = X;
  readonly descarte = signal(false);

  protected override onClose = () => this.descarte.set(false);
  protected override onEsc = () => this.fechar();
  fechar(forcar = false) {
    if (this.ocupado()) return;
    if (!forcar && this.temAlteracoes() && !this.descarte()) return this.descarte.set(true);
    this.descarte.set(false);
    this.fechado.emit();
  }
}
