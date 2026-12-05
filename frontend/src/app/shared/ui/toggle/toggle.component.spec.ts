import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { ToggleComponent } from './toggle.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, ToggleComponent],
  template: `
    <sigaas-toggle
      id="salvar-banco"
      rotulo="Salvar resultado no banco"
      descricao="Sobrescreve os horários atuais do campus"
      [formControl]="control"
    />
  `,
})
class ToggleHostComponent {
  control = new FormControl<boolean>(false, { nonNullable: true });
}

describe('ToggleComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToggleHostComponent],
    }).compileComponents();
  });

  it('deve renderizar switch acessivel e alternar ControlValueAccessor', () => {
    const fixture = TestBed.createComponent(ToggleHostComponent);
    fixture.detectChanges();

    const label: HTMLLabelElement = fixture.nativeElement.querySelector(
      'label[for="salvar-banco"]',
    );
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[role="switch"]');
    expect(label).toBeTruthy();
    expect(input).toBeTruthy();
    expect(input.getAttribute('aria-checked')).toBe('false');
    expect(fixture.nativeElement.textContent).toContain('Sobrescreve os horários atuais do campus');

    input.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBeTrue();
    expect(input.getAttribute('aria-checked')).toBe('true');

    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(input.disabled).toBeTrue();
  });
});
