import { Component, input, output } from '@angular/core';
import { LucideAngularModule, FileText, Calendar, Search, Building2 } from 'lucide-angular';

@Component({
  selector: 'sigaas-empty-state',
  standalone: true,
  imports: [LucideAngularModule],
  template: `<div class="sigaas-empty-state">
    <lucide-angular [img]="icons[icone()]" [size]="32" [strokeWidth]="1.75" aria-hidden="true" />
    <h3 class="sigaas-empty-title">{{ titulo() }}</h3>
    <p class="sigaas-empty-desc">{{ descricao() }}</p>
    @if (rotuloAcao()) {
      <button type="button" class="btn-primary" (click)="acaoAcionada.emit()">
        {{ rotuloAcao() }}
      </button>
    }
  </div>`,
})
export class EmptyStateComponent {
  readonly titulo = input.required<string>();
  readonly descricao = input.required<string>();
  readonly icone = input<'file' | 'calendar' | 'search' | 'building'>('file');
  readonly rotuloAcao = input<string>();
  readonly acaoAcionada = output<void>();
  readonly icons = { file: FileText, calendar: Calendar, search: Search, building: Building2 };
}
