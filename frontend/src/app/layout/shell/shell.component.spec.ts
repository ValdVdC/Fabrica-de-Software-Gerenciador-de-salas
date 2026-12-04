import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShellComponent } from './shell.component';
import { AuthService } from '../../services/auth.service';
import { seedAuthStorage } from '../../testing/auth-test-helper';

describe('ShellComponent - Layout, Lucide Icons, Acentuacao e RBAC', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  async function setupWithRole(role: 'admin' | 'coordenador') {
    seedAuthStorage(role);
    await TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [AuthService, provideRouter([])],
    }).compileComponents();
    return {
      auth: TestBed.inject(AuthService),
      fixture: TestBed.createComponent(ShellComponent),
    };
  }

  it('deve exibir discretamente a tag de versao v1.0.0-rc.1 no rodape com acentuacao correta', async () => {
    const { fixture } = await setupWithRole('admin');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const footer = el.querySelector('.shell-footer');
    const versionTag = el.querySelector('[data-testid="app-version"]');

    expect(fixture.componentInstance.appVersion).toBe('v1.0.0-rc.1');
    expect(footer?.textContent).toContain('Sistema Integrado de Gestão Acadêmica');
    expect(versionTag?.textContent?.trim()).toBe('v1.0.0-rc.1');
  });

  it('nao deve renderizar emojis nem atributos style inline no shell', async () => {
    const { auth, fixture } = await setupWithRole('coordenador');
    auth.notifyAccessDenied('Acesso restrito de teste');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const texto = el.textContent ?? '';
    expect(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(texto)).toBeFalse();
    expect(el.querySelector('[style]')).toBeNull();
  });

  it('deve renderizar icones lucide-angular com aria-hidden nos links e botao sair', async () => {
    const { fixture } = await setupWithRole('admin');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const lucideIcons = el.querySelectorAll('lucide-angular');
    expect(lucideIcons.length).toBeGreaterThanOrEqual(6);
    lucideIcons.forEach((icon) => {
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });
  });
});
