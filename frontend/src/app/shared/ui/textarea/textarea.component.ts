import { Component, computed, input } from '@angular/core';
import { CvaControlBase, provideCva } from '../cva-base';

@Component({
  selector: 'sigaas-textarea',
  providers: [provideCva(TextareaComponent)],
  template: `<div class="sigaas-field">
    @if (rotulo()) {
      <label class="sigaas-field-label" [for]="id()"
        >{{ rotulo() }}{{ obrigatorio() ? ' *' : '' }}</label
      >
    }
    <textarea
      class="sigaas-textarea"
      [id]="id()"
      [rows]="linhas()"
      [attr.maxlength]="maxLength()"
      [placeholder]="placeholder()"
      [required]="obrigatorio()"
      [disabled]="isDisabled()"
      [value]="valor()"
      [attr.aria-invalid]="!!erro()"
      [attr.aria-describedby]="describedBy()"
      (input)="onInput($event)"
      (blur)="onTouched()"
    ></textarea>
    <div class="sigaas-field-footer">
      @if (erro()) {
        <p [id]="id() + '-error'" class="sigaas-field-error" aria-live="polite">{{ erro() }}</p>
      }
      <span [id]="id() + '-counter'" class="sigaas-char-counter"
        >{{ valor().length }}/{{ maxLength() }}</span
      >
    </div>
  </div>`,
})
export class TextareaComponent extends CvaControlBase<string> {
  readonly linhas = input<number>(3);
  readonly maxLength = input<number>(500);
  readonly placeholder = input<string>('');
  readonly describedBy = computed(() =>
    this.erro() ? `${this.id()}-counter ${this.id()}-error` : `${this.id()}-counter`,
  );
  constructor() {
    super('');
  }
  onInput = (e: Event) => this.emitValue((e.target as HTMLTextAreaElement).value);
}
