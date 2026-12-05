import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { roleGuard } from './role.guard';
import { authGuard, guestGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { seedAuthViaLogin } from '../testing/auth-test-helper';

describe('Guards de Autenticacao e Perfil', () => {
  let auth: AuthService;
  let httpMock: HttpTestingController;
  let router: { createUrlTree: jasmine.Spy };

  beforeEach(() => {
    localStorage.clear();
    router = {
      createUrlTree: jasmine.createSpy('createUrlTree').and.callFake((c: string[]) => c.join('/')),
    };
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: router },
      ],
    });
    auth = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('authGuard permite autenticado valido, bloqueia nulo e desloga token expirado em memoria', () => {
    const resNull = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(String(resNull)).toBe('/login');

    const exp = Math.floor(Date.now() / 1000) + 60;
    seedAuthViaLogin(auth, httpMock, 'admin', { exp });
    expect(
      TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
      ),
    ).toBeTrue();

    // Avanca o relogio para alem de exp sem chamar logout manualmente
    router.createUrlTree.calls.reset();
    const logoutSpy = spyOn(auth, 'logout').and.callThrough();
    spyOn(Date, 'now').and.returnValue((exp + 30) * 1000);

    const resExpired = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(String(resExpired)).toBe('/login');
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
    expect(localStorage.getItem('sigaas_token')).toBeNull();
  });

  it('guestGuard permite anonimo, redireciona autenticado e limpa sessao expirada residual', () => {
    expect(
      TestBed.runInInjectionContext(() =>
        guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
      ),
    ).toBeTrue();

    const exp = Math.floor(Date.now() / 1000) + 60;
    seedAuthViaLogin(auth, httpMock, 'secretaria', { exp });
    router.createUrlTree.calls.reset();
    const redirectRes = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(String(redirectRes)).toBe('/secretaria');
    expect(router.createUrlTree).toHaveBeenCalledWith(['/secretaria']);

    const logoutSpy = spyOn(auth, 'logout').and.callThrough();
    spyOn(Date, 'now').and.returnValue((exp + 30) * 1000);
    const expiredGuestRes = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(expiredGuestRes).toBeTrue();
    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('sigaas_token')).toBeNull();
  });

  it('roleGuard bloqueia nao autenticado, limpa token expirado em memoria e desloga quando roles vazias', () => {
    const route = {
      data: { roles: ['admin', 'coordenador'] },
    } as unknown as ActivatedRouteSnapshot;
    const resAnon = TestBed.runInInjectionContext(() =>
      roleGuard(route, {} as RouterStateSnapshot),
    );
    expect(String(resAnon)).toBe('/login');

    const exp = Math.floor(Date.now() / 1000) + 60;
    seedAuthViaLogin(auth, httpMock, 'admin', { exp });
    router.createUrlTree.calls.reset();

    // Rota sem roles configuradas desloga antes de redirecionar para /login (evita loop com guestGuard)
    const resSemRole = TestBed.runInInjectionContext(() =>
      roleGuard({ data: {} } as unknown as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(String(resSemRole)).toBe('/login');
    expect(auth.isAuthenticated()).toBeFalse();
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);

    // Token expirado em memoria no roleGuard
    seedAuthViaLogin(auth, httpMock, 'admin', { exp });
    router.createUrlTree.calls.reset();
    const logoutSpy = spyOn(auth, 'logout').and.callThrough();
    spyOn(Date, 'now').and.returnValue((exp + 30) * 1000);

    const resExp = TestBed.runInInjectionContext(() => roleGuard(route, {} as RouterStateSnapshot));
    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(String(resExp)).toBe('/login');
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
  });

  it('roleGuard diferencia admin de coordenador em rota exclusiva e aceita roles explicitas', () => {
    const adminOnlyRoute = { data: { role: 'admin' } } as unknown as ActivatedRouteSnapshot;
    seedAuthViaLogin(auth, httpMock, 'admin');
    expect(
      TestBed.runInInjectionContext(() => roleGuard(adminOnlyRoute, {} as RouterStateSnapshot)),
    ).toBeTrue();

    seedAuthViaLogin(auth, httpMock, 'coordenador');
    router.createUrlTree.calls.reset();
    TestBed.runInInjectionContext(() => roleGuard(adminOnlyRoute, {} as RouterStateSnapshot));
    expect(router.createUrlTree).toHaveBeenCalledWith(['/admin']);

    const gestaoRoute = {
      data: { roles: ['admin', 'coordenador'] },
    } as unknown as ActivatedRouteSnapshot;
    expect(
      TestBed.runInInjectionContext(() => roleGuard(gestaoRoute, {} as RouterStateSnapshot)),
    ).toBeTrue();

    const secretariaRoute = {
      data: { roles: ['admin', 'coordenador', 'secretaria'] },
    } as unknown as ActivatedRouteSnapshot;
    seedAuthViaLogin(auth, httpMock, 'secretaria');
    expect(
      TestBed.runInInjectionContext(() => roleGuard(secretariaRoute, {} as RouterStateSnapshot)),
    ).toBeTrue();
    seedAuthViaLogin(auth, httpMock, 'coordenador');
    expect(
      TestBed.runInInjectionContext(() => roleGuard(secretariaRoute, {} as RouterStateSnapshot)),
    ).toBeTrue();
  });

  it('roleGuard redireciona perfis nao autorizados e registra aviso de acesso restrito', () => {
    seedAuthViaLogin(auth, httpMock, 'professor');
    router.createUrlTree.calls.reset();
    TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { roles: ['admin', 'coordenador'] } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(router.createUrlTree).toHaveBeenCalledWith(['/professor']);
    expect(auth.accessDeniedMessage()).toContain('Acesso restrito');

    seedAuthViaLogin(auth, httpMock, 'aluno');
    router.createUrlTree.calls.reset();
    TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { roles: ['admin', 'coordenador'] } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(router.createUrlTree).toHaveBeenCalledWith(['/aluno']);
    expect(auth.accessDeniedMessage()).toContain('Acesso restrito');
  });

  it('roleGuard permite secretaria acessar /historico alinhado ao backend', () => {
    seedAuthViaLogin(auth, httpMock, 'secretaria');
    const res = TestBed.runInInjectionContext(() =>
      roleGuard(
        {
          data: { roles: ['admin', 'coordenador', 'secretaria'] },
        } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
    expect(res).toBeTrue();
  });
});
