import { Component, input } from '@angular/core';
import {
  LucideAngularModule,
  CheckCircle2,
  AlertTriangle,
  Clock3,
  Sparkles,
  Info,
} from 'lucide-angular';

@Component({
  selector: 'sigaas-status-badge',
  standalone: true,
  imports: [LucideAngularModule],
  template: `<span [class]="'sigaas-badge sigaas-badge--' + variante()">
    @if (icone(); as ic) {
      <lucide-angular [img]="icons[ic]" [size]="14" [strokeWidth]="2" aria-hidden="true" />
    }
    <span>{{ texto() }}</span>
  </span>`,
})
export class StatusBadgeComponent {
  readonly variante = input<'success' | 'warning' | 'danger' | 'info' | 'neutral'>('neutral');
  readonly texto = input.required<string>();
  readonly icone = input<'check' | 'alert' | 'clock' | 'sparkles' | 'info' | null>(null);
  readonly icons = {
    check: CheckCircle2,
    alert: AlertTriangle,
    clock: Clock3,
    sparkles: Sparkles,
    info: Info,
  };
}
