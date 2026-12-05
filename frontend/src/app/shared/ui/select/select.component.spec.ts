import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { SelectComponent, SelectOption } from './select.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, SelectComponent],
  template: `
    <sigaas-select
      id="campus-select"
      rotulo="Campus"
      [opcoes]="opcoes"
      [pesquisavel]="pesquisavel"
      [erro]="erro"
      [formControl]="control"
      (buscaAlterada)="ultimaBusca = $event"
    />
  `,
})
class SelectHostComponent {
  opcoes: SelectOption<number>[] = Array.from({ length: 55 }, (_, i) => ({
    valor: i + 1,
    rotulo:
      i === 0
        ? 'Campus Central com nome extremamente longo para validar truncamento e atributo title acima de cem caracteres no seletor'
        : `Campus ${i + 1}`,
  }));
  pesquisavel = true;
  erro: string | null = null;
  control = new FormControl<number | null>(null);
  ultimaBusca = '';
}

describe('SelectComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectHostComponent],
    }).compileComponents();
  });

  it('deve associar label, role combobox e sincronizar ControlValueAccessor', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const label = fixture.nativeElement.querySelector('label[for="campus-select"]');
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[role="combobox"]#campus-select',
    );
    expect(label).toBeTruthy();
    expect(trigger).toBeTruthy();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    fixture.componentInstance.control.setValue(2);
    fixture.detectChanges();
    expect(trigger.textContent).toContain('Campus 2');

    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(trigger.disabled).toBeTrue();
  });

  it('deve filtrar opcoes pesquisaveis, exibir estado vazio e suportar teclado', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.detectChanges();

    const trigger: HTMLButtonElement =
      fixture.nativeElement.querySelector('button[role="combobox"]');
    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const firstOption: HTMLElement = fixture.nativeElement.querySelector('li[role="option"]');
    expect(firstOption.getAttribute('title')).toContain('Campus Central');

    const searchInput: HTMLInputElement =
      fixture.nativeElement.querySelector('.sigaas-select-search');
    searchInput.value = 'Campus 55';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.ultimaBusca).toBe('Campus 55');
    const filtered = fixture.nativeElement.querySelectorAll('li[role="option"]');
    expect(filtered.length).toBe(1);

    searchInput.value = 'Inexistente';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhuma opção encontrada.');

    searchInput.value = 'Campus 3';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBe(3);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('deve fechar com Escape e exibir erro com aria-invalid', () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    fixture.componentInstance.erro = 'Selecione um campus';
    fixture.detectChanges();

    const trigger: HTMLButtonElement =
      fixture.nativeElement.querySelector('button[role="combobox"]');
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('Selecione um campus');

    trigger.click();
    fixture.detectChanges();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});
