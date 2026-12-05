import { Directive, Provider, Type, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

let nextUiId = 0;

export const provideCva = (cmp: Type<unknown>): Provider => ({
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => cmp),
  multi: true,
});

@Directive()
export abstract class CvaControlBase<T> implements ControlValueAccessor {
  readonly id = input<string>(`sigaas-ctrl-${++nextUiId}`);
  readonly rotulo = input<string>('');
  readonly obrigatorio = input<boolean>(false);
  readonly erro = input<string | null>(null);
  readonly desabilitado = input<boolean>(false);
  readonly valor = signal<T>(undefined as T);
  private readonly formDisabled = signal(false);
  readonly isDisabled = computed(() => this.desabilitado() || this.formDisabled());
  protected onChange: (value: T) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor(private readonly def: T) {
    this.valor.set(def);
  }
  protected emitValue = (v: T) => (this.valor.set(v), this.onChange(v));
  writeValue = (v: T | null) => this.valor.set(v ?? this.def);
  registerOnChange = (fn: (v: T) => void) => (this.onChange = fn);
  registerOnTouched = (fn: () => void) => (this.onTouched = fn);
  setDisabledState = (d: boolean) => this.formDisabled.set(d);
}
