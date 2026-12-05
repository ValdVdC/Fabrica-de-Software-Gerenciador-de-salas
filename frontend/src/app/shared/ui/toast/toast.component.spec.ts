import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';
import { ToastContainerComponent } from './toast-container.component';

describe('ToastService & ToastContainerComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastContainerComponent],
    }).compileComponents();
  });

  it('deve exibir notificacoes com aria-live="polite" e permitir dispensar manualmente', () => {
    const service = TestBed.inject(ToastService);
    const fixture = TestBed.createComponent(ToastContainerComponent);

    service.sucesso('Sala criada com sucesso.');
    service.erro('Falha ao excluir registro.');
    fixture.detectChanges();

    const region: HTMLElement | null = fixture.nativeElement.querySelector('[aria-live="polite"]');
    expect(region).not.toBeNull();
    const items = fixture.nativeElement.querySelectorAll('.sigaas-toast-item');
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('Sala criada com sucesso.');

    const dismissBtn: HTMLButtonElement = items[0].querySelector('button');
    dismissBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.sigaas-toast-item').length).toBe(1);
  });
});
