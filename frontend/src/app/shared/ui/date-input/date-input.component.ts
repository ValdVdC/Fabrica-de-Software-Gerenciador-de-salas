import { Component, input } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';
import { CvaControlBase, provideCva } from '../cva-base';

@Component({
  selector: 'sigaas-date-input',
  imports: [LucideAngularModule],
  providers: [provideCva(DateInputComponent)],
  template: `<div class="sigaas-field">
    @if (rotulo()) {
      <label class="sigaas-field-label" [for]="id()"
        >{{ rotulo() }}{{ obrigatorio() ? ' *' : '' }}</label
      >
    }
    <div class="sigaas-date-wrapper">
      <input
        type="date"
        class="sigaas-date-control"
        [id]="id()"
        [attr.min]="min() || null"
        [attr.max]="max() || null"
        [required]="obrigatorio()"
        [disabled]="isDisabled()"
        [value]="valor()"
        [attr.aria-invalid]="!!erro()"
        [attr.aria-describedby]="erro() ? id() + '-error' : null"
        (input)="onInput($event)"
        (blur)="onTouched()"
      />
      @if (limpavel() && valor() && !isDisabled()) {
        <button type="button" class="sigaas-date-clear" aria-label="Limpar data" (click)="limpar()">
          <lucide-angular [img]="clearIcon" [size]="14" aria-hidden="true" />
        </button>
      }
    </div>
    @if (erro()) {
      <p [id]="id() + '-error'" class="sigaas-field-error" aria-live="polite">{{ erro() }}</p>
    }
  </div>`,
})
export class DateInputComponent extends CvaControlBase<string> {
  readonly min = input<string | null>(null);
  readonly max = input<string | null>(null);
  readonly limpavel = input<boolean>(true);
  readonly clearIcon = X;
  constructor() {
    super('');
  }
  onInput = (e: Event) => this.emitValue((e.target as HTMLInputElement).value);
  limpar = () => (this.emitValue(''), this.onTouched());
}
