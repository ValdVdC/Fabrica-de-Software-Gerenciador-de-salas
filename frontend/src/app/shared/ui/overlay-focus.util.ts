import {
  Directive,
  ElementRef,
  HostListener,
  OnDestroy,
  effect,
  input,
  viewChild,
} from '@angular/core';

const SEL =
  'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const STACK = new Set<OverlayBaseDirective>();
let nextId = 0;

@Directive()
export abstract class OverlayBaseDirective implements OnDestroy {
  readonly aberto = input(false);
  readonly titleId = `sigaas-overlay-${++nextId}`;
  protected readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private trigger: HTMLElement | null = null;

  constructor() {
    effect(() => {
      if (this.aberto()) {
        STACK.add(this);
        this.trigger ??= document.activeElement as HTMLElement | null;
        queueMicrotask(() => {
          if (this.aberto())
            (this.firstFocus() ?? this.focusables(this.panel()?.nativeElement)[0])?.focus();
        });
      } else {
        this.onClose();
        STACK.delete(this);
        this.trigger?.focus?.();
        this.trigger = null;
      }
    });
  }

  ngOnDestroy = () => STACK.delete(this);
  protected onClose() {}
  protected firstFocus = (): HTMLElement | null => null;
  protected abstract onEsc(): void;

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    const el = this.aberto() && [...STACK].at(-1) === this ? this.panel()?.nativeElement : null;
    if (!el) return;
    if (e.key === 'Escape') return (e.preventDefault(), this.onEsc());
    if (e.key !== 'Tab') return;
    const list = this.focusables(el);
    if (!list.length) return e.preventDefault();
    const [first, last, act] = [list[0], list[list.length - 1], document.activeElement];
    const back = e.shiftKey && (act === first || !el.contains(act));
    if (back || (!e.shiftKey && (act === last || !el.contains(act)))) {
      e.preventDefault();
      (back ? last : first).focus();
    }
  }

  private focusables(el?: HTMLElement | null): HTMLElement[] {
    return el ? Array.from(el.querySelectorAll<HTMLElement>(SEL)) : [];
  }
}
