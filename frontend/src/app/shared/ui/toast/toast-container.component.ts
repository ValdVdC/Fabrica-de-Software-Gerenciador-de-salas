import { Component, inject } from '@angular/core';
import { LucideAngularModule, CheckCircle2, AlertTriangle, Info, X } from 'lucide-angular';
import { ToastService } from './toast.service';

@Component({
  selector: 'sigaas-toast',
  standalone: true,
  imports: [LucideAngularModule],
  template: `<div class="sigaas-toast-region" aria-live="polite" aria-atomic="false">
    @for (item of ts.mensagens(); track item.id) {
      <div [class]="'sigaas-toast-item sigaas-toast--' + item.tipo" role="status">
        <lucide-angular [img]="icons[item.tipo]" [size]="16" [strokeWidth]="2" aria-hidden="true" />
        <span class="sigaas-toast-text">{{ item.texto }}</span>
        <button
          type="button"
          class="sigaas-toast-close"
          aria-label="Dispensar"
          (click)="ts.dispensar(item.id)"
        >
          <lucide-angular [img]="closeIcon" [size]="14" [strokeWidth]="2" aria-hidden="true" />
        </button>
      </div>
    }
  </div>`,
})
export class ToastContainerComponent {
  readonly ts = inject(ToastService);
  readonly closeIcon = X;
  readonly icons = {
    success: CheckCircle2,
    error: AlertTriangle,
    warning: AlertTriangle,
    info: Info,
  };
}
