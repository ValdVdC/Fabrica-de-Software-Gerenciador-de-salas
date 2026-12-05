import { Component, input, output } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';
import { OverlayBaseDirective } from '../overlay-focus.util';

@Component({
  selector: 'sigaas-drawer',
  standalone: true,
  imports: [LucideAngularModule],
  template: `@if (aberto()) {
    <div
      class="sigaas-drawer-backdrop"
      (click)="$event.target === $event.currentTarget && fechado.emit()"
    >
      <aside
        #panel
        class="sigaas-drawer-panel"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
      >
        <header class="sigaas-overlay-header">
          <div class="sigaas-drawer-headings">
            <h2 [id]="titleId" class="sigaas-overlay-title">{{ titulo() }}</h2>
            @if (subtitulo()) {
              <p class="sigaas-drawer-subtitle">{{ subtitulo() }}</p>
            }
          </div>
          <button type="button" class="sigaas-close" aria-label="Fechar" (click)="fechado.emit()">
            <lucide-angular [img]="closeIcon" [size]="18" [strokeWidth]="2" aria-hidden="true" />
          </button>
        </header>
        <div class="sigaas-overlay-body"><ng-content /></div>
      </aside>
    </div>
  }`,
})
export class DrawerComponent extends OverlayBaseDirective {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string>();
  readonly fechado = output<void>();
  readonly closeIcon = X;

  protected override onEsc = () => this.fechado.emit();
}
