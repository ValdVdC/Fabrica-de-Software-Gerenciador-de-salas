import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
  standalone: true,
  imports: [ConfirmDialogComponent],
  template: `
    <sigaas-confirm-dialog
      [aberto]="aberto()"
      titulo="Confirmar exclusão"
      mensagem="Esta ação remove permanentemente os vínculos de equipamentos."
      detalheObjeto="Sala Bloco B - 204"
      rotuloConfirmar="Excluir sala"
      [variante]="variante()"
      [ocupado]="ocupado()"
      (confirmado)="confirmacoes = confirmacoes + 1"
      (cancelado)="cancelamentos = cancelamentos + 1"
    />
  `,
})
class ConfirmHostComponent {
  aberto = signal(true);
  variante = signal<'danger' | 'warning' | 'primary'>('danger');
  ocupado = signal(false);
  confirmacoes = 0;
  cancelamentos = 0;
}

describe('ConfirmDialogComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmHostComponent],
    }).compileComponents();
  });

  it('deve renderizar role="alertdialog", detalheObjeto e verbo especifico no botao confirmar', () => {
    const fixture = TestBed.createComponent(ConfirmHostComponent);
    fixture.detectChanges();

    const dialog: HTMLElement | null = fixture.nativeElement.querySelector('[role="alertdialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(dialog?.textContent).toContain('Sala Bloco B - 204');

    const confirmBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="confirm-dialog-submit"]',
    );
    expect(confirmBtn.textContent?.trim()).toBe('Excluir sala');
    expect(confirmBtn.classList.contains('btn-danger')).toBeTrue();
  });

  it('deve emitir confirmado e cancelado exclusivamente e bloquear botoes quando ocupado=true', () => {
    const fixture = TestBed.createComponent(ConfirmHostComponent);
    fixture.detectChanges();

    const confirmBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="confirm-dialog-submit"]',
    );
    const cancelBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="confirm-dialog-cancel"]',
    );

    confirmBtn.click();
    cancelBtn.click();
    expect(fixture.componentInstance.confirmacoes).toBe(1);
    expect(fixture.componentInstance.cancelamentos).toBe(1);

    fixture.componentInstance.ocupado.set(true);
    fixture.detectChanges();
    expect(confirmBtn.disabled).toBeTrue();
    expect(cancelBtn.disabled).toBeTrue();
  });
});
