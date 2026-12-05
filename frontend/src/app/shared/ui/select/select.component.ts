import { Component, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { Check, ChevronDown, LucideAngularModule, Search } from 'lucide-angular';
import { CvaControlBase, provideCva } from '../cva-base';

export interface SelectOption<T = unknown> {
  valor: T;
  rotulo: string;
  desabilitado?: boolean;
}

@Component({
  selector: 'sigaas-select',
  imports: [LucideAngularModule],
  providers: [provideCva(SelectComponent)],
  host: { '(document:click)': 'onDocClick($event)' },
  template: `<div class="sigaas-field">
    @if (rotulo()) {
      <label class="sigaas-field-label" [for]="id()"
        >{{ rotulo() }}{{ obrigatorio() ? ' *' : '' }}</label
      >
    }
    <div class="sigaas-select-wrapper">
      <button
        type="button"
        role="combobox"
        class="sigaas-select-trigger"
        [class.is-placeholder]="!sel()"
        [id]="id()"
        [disabled]="isDisabled()"
        [attr.aria-expanded]="aberto()"
        [attr.aria-controls]="id() + '-listbox'"
        [attr.aria-invalid]="!!erro()"
        [attr.aria-describedby]="erro() ? id() + '-error' : null"
        [attr.aria-activedescendant]="activeId()"
        (click)="toggle()"
        (keydown)="onKeydown($event)"
      >
        <span class="sigaas-select-value">{{ sel()?.rotulo ?? placeholder() }}</span>
        <lucide-angular [img]="icons.chevron" [size]="16" aria-hidden="true" />
      </button>
      @if (aberto()) {
        <div class="sigaas-select-dropdown">
          @if (pesquisavel()) {
            <div class="sigaas-select-search-box">
              <lucide-angular [img]="icons.search" [size]="15" aria-hidden="true" />
              <input
                type="search"
                class="sigaas-select-search"
                placeholder="Buscar…"
                aria-label="Filtrar opções"
                [value]="busca()"
                (input)="onBusca($any($event.target).value)"
                (keydown)="onKeydown($event)"
              />
            </div>
          }
          <ul class="sigaas-select-list" role="listbox" [id]="id() + '-listbox'">
            @for (opt of filtradas(); track opt.valor; let idx = $index) {
              <li
                role="option"
                class="sigaas-select-option"
                [id]="id() + '-opt-' + idx"
                [class.is-active]="idx === activeIdx()"
                [attr.aria-selected]="opt.valor === valor()"
                [attr.aria-disabled]="opt.desabilitado || null"
                [title]="opt.rotulo"
                (click)="selecionar(opt)"
              >
                {{ opt.rotulo }}
                @if (opt.valor === valor()) {
                  <lucide-angular [img]="icons.check" [size]="15" aria-hidden="true" />
                }
              </li>
            } @empty {
              <li class="sigaas-select-empty">Nenhuma opção encontrada.</li>
            }
          </ul>
        </div>
      }
    </div>
    @if (erro()) {
      <p [id]="id() + '-error'" class="sigaas-field-error" aria-live="polite">{{ erro() }}</p>
    }
  </div>`,
})
export class SelectComponent<T = unknown> extends CvaControlBase<T | null> {
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly opcoes = input<SelectOption<T>[]>([]);
  readonly placeholder = input<string>('Selecione…');
  readonly pesquisavel = input<boolean>(false);
  readonly buscaAlterada = output<string>();
  readonly icons = { chevron: ChevronDown, search: Search, check: Check };
  readonly aberto = signal(false);
  readonly busca = signal('');
  readonly activeIdx = signal(-1);
  activeId = () => (this.activeIdx() >= 0 ? `${this.id()}-opt-${this.activeIdx()}` : null);
  readonly sel = computed(() => this.opcoes().find((o) => o.valor === this.valor()) ?? null);
  readonly filtradas = computed(() =>
    this.opcoes().filter((o) => o.rotulo.toLowerCase().includes(this.busca().trim().toLowerCase())),
  );
  constructor() {
    super(null);
  }
  toggle = () =>
    !this.isDisabled() &&
    (this.aberto() ? this.fechar(false) : (this.aberto.set(true), this.activeIdx.set(-1)));
  onBusca = (v: string) => (this.busca.set(v), this.activeIdx.set(-1), this.buscaAlterada.emit(v));
  selecionar = (o: SelectOption<T>) =>
    !o.desabilitado && (this.emitValue(o.valor), this.fechar(true));
  onDocClick = (e: MouseEvent) =>
    this.aberto() && !this.host.nativeElement.contains(e.target as Node) && this.fechar(false);
  onKeydown(e: KeyboardEvent): void {
    if (this.isDisabled()) return;
    const opts = this.filtradas();
    if (e.key === 'Escape') return this.fechar(true, e);
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!this.aberto()) this.aberto.set(true);
      else if (opts[this.activeIdx()]) this.selecionar(opts[this.activeIdx()]);
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && opts.length) {
      e.preventDefault();
      this.aberto.set(true);
      const d = e.key === 'ArrowDown' ? 1 : -1;
      const idx = opts
        .map((_, k) => (this.activeIdx() + d * (k + 1) + opts.length * 2) % opts.length)
        .find((i) => !opts[i].desabilitado);
      if (idx !== undefined) this.activeIdx.set(idx);
    }
  }
  private fechar(foco: boolean, e?: Event): void {
    e?.preventDefault();
    this.aberto.set(false);
    this.busca.set('');
    this.activeIdx.set(-1);
    this.onTouched();
    if (foco) this.host.nativeElement.querySelector('button')?.focus();
  }
}
