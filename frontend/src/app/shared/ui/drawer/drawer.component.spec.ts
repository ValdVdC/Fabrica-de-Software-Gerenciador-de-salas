import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DrawerComponent } from './drawer.component';

@Component({
  standalone: true,
  imports: [DrawerComponent],
  template: `
    <button type="button" id="cell-btn" (click)="aberto.set(true)">M1</button>
    <sigaas-drawer
      [aberto]="aberto()"
      titulo="Algoritmos e Estruturas de Dados"
      subtitulo="Bloco B - Sala 204"
      (fechado)="onFechado()"
    >
      <p>Detalhes read-only da alocação.</p>
    </sigaas-drawer>
  `,
})
class DrawerHostComponent {
  aberto = signal(false);
  fechamentos = 0;

  onFechado(): void {
    this.fechamentos++;
    this.aberto.set(false);
  }
}

describe('DrawerComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawerHostComponent],
    }).compileComponents();
  });

  it('deve abrir com role="dialog", titulo, subtitulo e fechar com Escape restaurando foco', () => {
    const fixture = TestBed.createComponent(DrawerHostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();

    const cellBtn: HTMLButtonElement = fixture.nativeElement.querySelector('#cell-btn');
    cellBtn.focus();
    cellBtn.click();
    fixture.detectChanges();

    const drawer: HTMLElement | null = fixture.nativeElement.querySelector('[role="dialog"]');
    expect(drawer).not.toBeNull();
    expect(drawer?.getAttribute('aria-modal')).toBe('true');
    expect(drawer?.textContent).toContain('Algoritmos e Estruturas de Dados');
    expect(drawer?.textContent).toContain('Bloco B - Sala 204');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.fechamentos).toBe(1);
    expect(document.activeElement).toBe(cellBtn);
    fixture.nativeElement.remove();
  });
});
