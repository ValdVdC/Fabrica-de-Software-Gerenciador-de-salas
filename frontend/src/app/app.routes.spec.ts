import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, provideRouter, RedirectFunction, Router } from '@angular/router';
import { routes } from './app.routes';
import { authGuard, guestGuard } from './guards/auth.guard';
import { AuthService } from './services/auth.service';
import { seedAuthViaLogin } from './testing/auth-test-helper';

describe('Rotas Principais', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('define login protegido por guestGuard, shell protegido por authGuard e matriz RBAC alinhada ao backend', () => {
    const loginRoute = routes.find((r) => r.path === 'login');
    expect(loginRoute).toBeDefined();
    expect(loginRoute?.canActivate).toContain(guestGuard);

    const shell = routes.find((r) => r.path === '');
    expect(shell?.canActivate).toContain(authGuard);
    const children = shell?.children || [];

    expect(children.find((r) => r.path === 'admin')?.data?.['roles']).toEqual([
      'admin',
      'coordenador',
    ]);
    expect(children.find((r) => r.path === 'secretaria')?.data?.['roles']).toEqual([
      'admin',
      'coordenador',
      'secretaria',
    ]);
    expect(children.find((r) => r.path === 'dashboard')?.data?.['roles']).toEqual([
      'admin',
      'coordenador',
      'secretaria',
    ]);
    expect(children.find((r) => r.path === 'relatorios')?.data?.['roles']).toEqual([
      'admin',
      'coordenador',
      'secretaria',
    ]);
    expect(children.find((r) => r.path === 'historico')?.data?.['roles']).toEqual([
      'admin',
      'coordenador',
      'secretaria',
    ]);
    expect(children.find((r) => r.path === 'professor')?.data?.['roles']).toEqual(['professor']);
    expect(children.find((r) => r.path === 'aluno')?.data?.['roles']).toEqual(['aluno']);
    expect(routes.find((r) => r.path === '**')?.redirectTo).toBe('login');
  });

  it('redireciona rota raiz "/" e "/login" via Router real sem loop nem banner falso', async () => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const auth = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);
    const httpMock = TestBed.inject(HttpTestingController);
    const shell = routes.find((r) => r.path === '');
    const indexChild = shell?.children?.find((r) => r.path === '');

    expect(typeof indexChild?.redirectTo).toBe('function');
    const redirectFn = indexChild?.redirectTo as RedirectFunction;

    const casos = [
      { role: 'admin' as const, expected: '/admin' },
      { role: 'coordenador' as const, expected: '/admin' },
      { role: 'secretaria' as const, expected: '/secretaria' },
      { role: 'professor' as const, expected: '/professor' },
      { role: 'aluno' as const, expected: '/aluno' },
    ];

    for (const caso of casos) {
      seedAuthViaLogin(auth, httpMock, caso.role);
      const destino = TestBed.runInInjectionContext(() => redirectFn({} as ActivatedRouteSnapshot));
      expect(destino).toBe(caso.expected);

      await router.navigateByUrl('/');
      expect(router.url).toBe(caso.expected);
      expect(auth.accessDeniedMessage()).toBeNull();
      httpMock.match(() => true).forEach((req) => req.flush([]));

      await router.navigateByUrl('/login');
      expect(router.url).toBe(caso.expected);
      httpMock.match(() => true).forEach((req) => req.flush([]));
    }

    auth.logout();
    await router.navigateByUrl('/');
    expect(router.url).toBe('/login');
    httpMock.verify();
  });
});
