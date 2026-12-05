import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { TextareaComponent } from './textarea.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, TextareaComponent],
  template: `
    <sigaas-textarea
      id="justificativa-input"
      rotulo="Justificativa"
      [maxLength]="120"
      [erro]="erro"
      [formControl]="control"
    />
  `,
})
class TextareaHostComponent {
  control = new FormControl<string>('', { nonNullable: true });
  erro: string | null = null;
}

describe('TextareaComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextareaHostComponent],
    }).compileComponents();
  });

  it('deve atualizar contador tabular-nums e sincronizar ControlValueAccessor', () => {
    const fixture = TestBed.createComponent(TextareaHostComponent);
    fixture.detectChanges();

    const label = fixture.nativeElement.querySelector('label[for="justificativa-input"]');
    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector(
      'textarea#justificativa-input',
    );
    expect(label).toBeTruthy();
    expect(textarea).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('0/120');

    textarea.value = 'Conflito de sala';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBe('Conflito de sala');
    expect(fixture.nativeElement.textContent).toContain('16/120');

    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(textarea.disabled).toBeTrue();
  });

  it('deve exibir erro e conectar aria-describedby', () => {
    const fixture = TestBed.createComponent(TextareaHostComponent);
    fixture.componentInstance.erro = 'Justificativa obrigatória';
    fixture.detectChanges();

    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    const describedBy = textarea.getAttribute('aria-describedby') ?? '';
    expect(describedBy).toContain('justificativa-input-counter');
    expect(describedBy).toContain('justificativa-input-error');
    expect(fixture.nativeElement.textContent).toContain('Justificativa obrigatória');
  });
});
