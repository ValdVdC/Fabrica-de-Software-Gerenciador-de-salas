import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { LucideAngularModule, AlertTriangle } from 'lucide-angular';
import { OverlayBaseDirective } from '../overlay-focus.util';

@Component({
  selector: 'sigaas-confirm-dialog',
  standalone: true,
  imports: [LucideAngularModule],
  template: `@if (aberto()) {
    <div
      class="sigaas-modal-backdrop"
      (click)="$event.target === $event.currentTarget && !ocupado() && cancelado.emit()"
    >
      <div
        #panel
        class="sigaas-modal-panel sigaas-modal--sm"
        role="alertdialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
        [attr.aria-describedby]="titleId + '-d'"
      >
        <div class="sigaas-confirm-header">
          <span [class]="'sigaas-confirm-icon sigaas-confirm-icon--' + variante()">
            <lucide-angular [img]="alertIcon" [size]="20" [strokeWidth]="2" aria-hidden="true" />
          </span>
          <div class="sigaas-confirm-copy">
            <h2 [id]="titleId" class="sigaas-overlay-title">{{ titulo() }}</h2>
            <p [id]="titleId + '-d'" class="sigaas-confirm-message">{{ mensagem() }}</p>
            @if (detalheObjeto()) {
              <p class="sigaas-confirm-detail">{{ detalheObjeto() }}</p>
            }
          </div>
        </div>
        <footer class="sigaas-confirm-actions">
          <button
            #cancelBtn
            type="button"
            class="btn-secondary"
            data-testid="confirm-dialog-cancel"
            [disabled]="ocupado()"
            (click)="cancelado.emit()"
          >
            {{ rotuloCancelar() }}
          </button>
          <button
            type="button"
            [class]="variante() === 'danger' ? 'btn-danger' : 'btn-primary'"
            data-testid="confirm-dialog-submit"
            [disabled]="ocupado()"
            (click)="confirmado.emit()"
          >
            {{ ocupado() ? 'Processando…' : rotuloConfirmar() }}
          </button>
        </footer>
      </div>
    </div>
  }`,
})
export class ConfirmDialogComponent extends OverlayBaseDirective {
  readonly titulo = input.required<string>();
  readonly mensagem = input.required<string>();
  readonly detalheObjeto = input<string>();
  readonly rotuloConfirmar = input.required<string>();
  readonly rotuloCancelar = input('Cancelar');
  readonly variante = input<'danger' | 'warning' | 'primary'>('danger');
  readonly ocupado = input(false);
  readonly confirmado = output<void>();
  readonly cancelado = output<void>();
  readonly alertIcon = AlertTriangle;
  private readonly cancelBtn = viewChild<ElementRef<HTMLButtonElement>>('cancelBtn');

  protected override firstFocus = () => this.cancelBtn()?.nativeElement ?? null;
  protected override onEsc() {
    if (!this.ocupado()) this.cancelado.emit();
  }
}
