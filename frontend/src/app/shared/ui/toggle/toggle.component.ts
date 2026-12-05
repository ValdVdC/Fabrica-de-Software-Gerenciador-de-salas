import { Component, input } from '@angular/core';
import { CvaControlBase, provideCva } from '../cva-base';

@Component({
  selector: 'sigaas-toggle',
  providers: [provideCva(ToggleComponent)],
  template: `<label class="sigaas-toggle" [for]="id()" [class.is-disabled]="isDisabled()">
    <input
      type="checkbox"
      role="switch"
      class="sigaas-toggle-input"
      [id]="id()"
      [checked]="valor()"
      [disabled]="isDisabled()"
      [attr.aria-checked]="valor()"
      (change)="onToggle($event)"
      (blur)="onTouched()"
    />
    <span class="sigaas-toggle-track" aria-hidden="true"
      ><span class="sigaas-toggle-thumb"></span
    ></span>
    <span class="sigaas-toggle-copy">
      <span class="sigaas-toggle-label">{{ rotulo() }}</span>
      @if (descricao()) {
        <span class="sigaas-toggle-desc">{{ descricao() }}</span>
      }
    </span>
  </label>`,
})
export class ToggleComponent extends CvaControlBase<boolean> {
  readonly descricao = input<string | null>(null);
  constructor() {
    super(false);
  }
  onToggle = (e: Event) => this.emitValue((e.target as HTMLInputElement).checked);
}
