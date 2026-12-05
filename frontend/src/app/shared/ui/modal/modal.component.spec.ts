import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal.component';

@Component({
  standalone: true,
  imports: [ModalComponent],
  template: `
    <button type="button" id="trigger-btn" (click)="aberto.set(true)">Abrir</button>
    <sigaas-modal
      [aberto]="aberto()"
      titulo="Nova Sala"
      [ocupado]="ocupado()"
      [temAlteracoes]="temAlteracoes()"
      (fechado)="onFechado()"
    >
      <input id="campo-bloco" type="text" />
      <button type="button" id="btn-salvar">Salvar</button>
    </sigaas-modal>
  `,
})
class ModalHostComponent {
  aberto = signal(false);
  ocupado = signal(false);
  temAlteracoes = signal(false);
  fechamentos = 0;

  onFechado(): void {
    this.fechamentos++;
    this.aberto.set(false);
  }
}

describe('ModalComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalHostComponent],
    }).compileComponents();
  });

  it('deve renderizar role="dialog", aria-modal="true" e aria-labelledby quando aberto', () => {
    const fixture = TestBed.createComponent(ModalHostComponent);
    fixture.componentInstance.aberto.set(true);
    fixture.detectChanges();

    const dialog: HTMLElement | null = fixture.nativeElement.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute('aria-modal')).toBe('true');

    const labelledBy = dialog?.getAttribute('aria-labelledby');
    expect(labelledBy).toBeTruthy();
    const titleEl = fixture.nativeElement.querySelector(`#${labelledBy}`);
    expect(titleEl?.textContent).toContain('Nova Sala');
  });

  it('deve fechar ao pressionar Escape e restaurar foco ao elemento disparador', () => {
    const fixture = TestBed.createComponent(ModalHostComponent);
    fixture.detectChanges();

    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('#trigger-btn');
    document.body.appendChild(fixture.nativeElement);
    trigger.focus();
    trigger.click();
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.fechamentos).toBe(1);
    expect(fixture.componentInstance.aberto()).toBeFalse();
    expect(document.activeElement).toBe(trigger);
    fixture.nativeElement.remove();
  });

  it('nao deve fechar por Escape nem clique no backdrop quando ocupado=true', () => {
    const fixture = TestBed.createComponent(ModalHostComponent);
    fixture.componentInstance.aberto.set(true);
    fixture.componentInstance.ocupado.set(true);
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.sigaas-modal-backdrop');
    backdrop.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.fechamentos).toBe(0);
    expect(fixture.componentInstance.aberto()).toBeTrue();
  });

  it('deve exigir confirmacao de descarte quando temAlteracoes=true', () => {
    const fixture = TestBed.createComponent(ModalHostComponent);
    fixture.componentInstance.aberto.set(true);
    fixture.componentInstance.temAlteracoes.set(true);
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.fechamentos).toBe(0);
    const discardBtn: HTMLButtonElement | null = fixture.nativeElement.querySelector(
      '[data-testid="modal-confirm-discard"]',
    );
    expect(discardBtn).not.toBeNull();
    discardBtn?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.fechamentos).toBe(1);
  });

  it('deve manter focus trap entre o primeiro e o ultimo elemento focavel via Tab', () => {
    const fixture = TestBed.createComponent(ModalHostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.componentInstance.aberto.set(true);
    fixture.detectChanges();

    const closeBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.sigaas-close');
    const saveBtn: HTMLButtonElement = fixture.nativeElement.querySelector('#btn-salvar');

    saveBtn.focus();
    const tabForward = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    document.dispatchEvent(tabForward);
    expect(document.activeElement).toBe(closeBtn);

    closeBtn.focus();
    const tabBack = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, cancelable: true });
    document.dispatchEvent(tabBack);
    expect(document.activeElement).toBe(saveBtn);

    fixture.nativeElement.remove();
  });

  it('deve impedir fuga de foco via Tab quando nao houver elementos focaveis (ocupado=true)', () => {
    const fixture = TestBed.createComponent(ModalHostComponent);
    fixture.componentInstance.aberto.set(true);
    fixture.detectChanges();

    const closeBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.sigaas-close');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#campo-bloco');
    const saveBtn: HTMLButtonElement = fixture.nativeElement.querySelector('#btn-salvar');
    closeBtn.disabled = true;
    input.disabled = true;
    saveBtn.disabled = true;

    const tabEvt = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    document.dispatchEvent(tabEvt);
    expect(tabEvt.defaultPrevented).toBeTrue();
  });
});
