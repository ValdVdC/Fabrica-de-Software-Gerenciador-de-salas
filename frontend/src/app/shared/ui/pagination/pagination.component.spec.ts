import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PaginationComponent, paginarLimitPlusOne } from './pagination.component';

@Component({
  standalone: true,
  imports: [PaginationComponent],
  template: `
    <sigaas-pagination
      [paginaAtual]="paginaAtual"
      [pageSize]="pageSize"
      [temProxima]="temProxima"
      [carregando]="carregando"
      [totalExibido]="totalExibido"
      (paginaAlterada)="ultimaPagina = $event"
    />
  `,
})
class PaginationHostComponent {
  paginaAtual = 0;
  pageSize = 50;
  temProxima = false;
  carregando = false;
  totalExibido = 50;
  ultimaPagina: number | null = null;
}

describe('PaginationComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationHostComponent],
    }).compileComponents();
  });

  it('deve calcular limit+1 corretamente para 50 vs 51 itens', () => {
    const exatos50 = paginarLimitPlusOne(
      Array.from({ length: 50 }, (_, i) => i),
      50,
    );
    expect(exatos50.itens.length).toBe(50);
    expect(exatos50.temProxima).toBeFalse();

    const com51 = paginarLimitPlusOne(
      Array.from({ length: 51 }, (_, i) => i),
      50,
    );
    expect(com51.itens.length).toBe(50);
    expect(com51.temProxima).toBeTrue();
  });

  it('deve desabilitar Anterior na primeira pagina e Proxima quando nao houver mais registros', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('button');
    expect(buttons[0].disabled).toBeTrue();
    expect(buttons[1].disabled).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('Página 1 • 50 registros');
  });

  it('deve emitir paginaAlterada ao navegar e desabilitar controles durante carregamento', () => {
    const fixture = TestBed.createComponent(PaginationHostComponent);
    fixture.componentInstance.paginaAtual = 1;
    fixture.componentInstance.temProxima = true;
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('button');
    expect(buttons[0].disabled).toBeFalse();
    expect(buttons[1].disabled).toBeFalse();

    buttons[1].click();
    expect(fixture.componentInstance.ultimaPagina).toBe(2);

    buttons[0].click();
    expect(fixture.componentInstance.ultimaPagina).toBe(0);

    fixture.componentInstance.carregando = true;
    fixture.detectChanges();
    expect(buttons[0].disabled).toBeTrue();
    expect(buttons[1].disabled).toBeTrue();
  });
});
