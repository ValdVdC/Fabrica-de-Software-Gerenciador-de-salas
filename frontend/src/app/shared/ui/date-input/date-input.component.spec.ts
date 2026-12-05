import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { DateInputComponent } from './date-input.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, DateInputComponent],
  template: `
    <sigaas-date-input
      id="data-inicio"
      rotulo="Data inicial"
      min="2026-01-01"
      max="2026-12-31"
      [erro]="erro"
      [formControl]="control"
    />
  `,
})
class DateHostComponent {
  control = new FormControl<string>('', { nonNullable: true });
  erro: string | null = null;
}

describe('DateInputComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateHostComponent],
    }).compileComponents();
  });

  it('deve sincronizar valor de data via ControlValueAccessor e limpar ao clicar em limpar', () => {
    const fixture = TestBed.createComponent(DateHostComponent);
    fixture.detectChanges();

    const label = fixture.nativeElement.querySelector('label[for="data-inicio"]');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input#data-inicio');
    expect(label).toBeTruthy();
    expect(input.type).toBe('date');
    expect(input.min).toBe('2026-01-01');
    expect(input.max).toBe('2026-12-31');

    input.value = '2026-05-10';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBe('2026-05-10');
    const clearBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.sigaas-date-clear');
    expect(clearBtn).toBeTruthy();
    clearBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBe('');
  });

  it('deve exibir erro e desabilitar corretamente', () => {
    const fixture = TestBed.createComponent(DateHostComponent);
    fixture.componentInstance.erro = 'Data inválida';
    fixture.componentInstance.control.disable();
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input#data-inicio');
    expect(input.disabled).toBeTrue();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('Data inválida');
  });
});
