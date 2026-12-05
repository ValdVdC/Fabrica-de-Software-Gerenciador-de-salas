import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EmptyStateComponent } from './empty-state.component';

@Component({
  standalone: true,
  imports: [EmptyStateComponent],
  template: `
    <sigaas-empty-state
      titulo="Nenhuma sala cadastrada"
      descricao="Cadastre uma sala para iniciar a alocação do campus."
      icone="building"
      rotuloAcao="Nova Sala"
      (acaoAcionada)="acionado = acionado + 1"
    />
  `,
})
class EmptyHostComponent {
  acionado = 0;
}

describe('EmptyStateComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyHostComponent],
    }).compileComponents();
  });

  it('deve exibir titulo, descricao, icone Lucide e disparar acaoAcionada ao clicar no CTA', () => {
    const fixture = TestBed.createComponent(EmptyHostComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Nenhuma sala cadastrada');
    expect(el.querySelector('lucide-angular')?.getAttribute('aria-hidden')).toBe('true');

    const cta: HTMLButtonElement | null = el.querySelector('button');
    expect(cta?.textContent?.trim()).toBe('Nova Sala');
    cta?.click();
    expect(fixture.componentInstance.acionado).toBe(1);
  });
});
