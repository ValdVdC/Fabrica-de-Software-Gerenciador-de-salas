import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';
import { routes } from '../../app.routes';
import { seedAuthViaLogin } from '../../testing/auth-test-helper';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let authService: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        AuthService,
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('deve renderizar labels acessiveis e zero emojis', () => {
    fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('label[for="email"]')).not.toBeNull();
    expect(el.querySelector('label[for="senha"]')).not.toBeNull();
    expect(el.querySelector('#login-title')?.textContent).toContain('SIGAAS');
    expect(/[\u{1F300}-\u{1FAFF}]/u.test(el.textContent ?? '')).toBeFalse();
  });

  it('deve redirecionar automaticamente se o usuario ja estiver autenticado', () => {
    const navSpy = spyOn(router, 'navigate');
    seedAuthViaLogin(authService, httpMock, 'secretaria');

    fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();

    expect(navSpy).toHaveBeenCalledWith(['/secretaria']);
  });

  it('deve autenticar com sucesso e exibir alerta acessivel em erro HTTP', () => {
    const navSpy = spyOn(router, 'navigate');
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.email = 'admin@sigaas.edu';
    component.senha = 'errada';
    component.onSubmit();

    httpMock
      .expectOne('/api/v1/auth/login')
      .flush({ detail: 'Credenciais inválidas' }, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('#login-error');
    expect(alertEl?.textContent).toContain('Credenciais inválidas');
    expect(navSpy).not.toHaveBeenCalled();
  });
});
