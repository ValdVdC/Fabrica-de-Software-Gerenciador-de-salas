import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService, TokenResponse, UserRole } from './auth.service';
import {
  createMockJwt,
  createMockUser,
  seedAuthStorage,
  seedAuthViaLogin,
  toBase64Url,
} from '../testing/auth-test-helper';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  function createFreshServiceFromStorage(): AuthService {
    return TestBed.runInInjectionContext(() => new AuthService());
  }

  it('separa estritamente admin de coordenador em hasRole, isAdminOnly, canManageCampus e canAccessSecretaria', () => {
    expect(service.currentRole()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();

    seedAuthViaLogin(service, httpMock, 'coordenador');
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.hasRole('coordenador')).toBeTrue();
    expect(service.hasRole('admin')).toBeFalse();
    expect(service.isAdminOnly()).toBeFalse();
    expect(service.canManageCampus()).toBeTrue();
    expect(service.canAccessSecretaria()).toBeTrue();

    seedAuthViaLogin(service, httpMock, 'admin');
    expect(service.hasRole('admin')).toBeTrue();
    expect(service.isAdminOnly()).toBeTrue();
    expect(service.canManageCampus()).toBeTrue();

    seedAuthViaLogin(service, httpMock, 'secretaria');
    expect(service.isAdminOnly()).toBeFalse();
    expect(service.canManageCampus()).toBeFalse();
    expect(service.canAccessSecretaria()).toBeTrue();

    service.logout();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('rejeita JWT expirado, alg=none, sem assinatura, malformado e bordas de exp na restauracao', () => {
    const user = createMockUser('admin');
    const tokensInvalidos = [
      createMockJwt({ exp: Math.floor(Date.now() / 1000) - 60, perfil: 'admin' }),
      createMockJwt({ exp: 0, perfil: 'admin' }),
      createMockJwt({ exp: -100, perfil: 'admin' }),
      createMockJwt({ exp: '9999999999', perfil: 'admin' }),
      createMockJwt({ exp: undefined, perfil: 'admin' }),
      createMockJwt({ alg: 'none', perfil: 'admin' }),
      createMockJwt({ alg: 'NONE', perfil: 'admin' }),
      `.${toBase64Url(JSON.stringify({ perfil: 'admin', exp: Math.floor(Date.now() / 1000) + 3600 }))}.sig`,
      `${toBase64Url(JSON.stringify({ alg: 'HS256' }))}.${toBase64Url(JSON.stringify({ perfil: 'admin', exp: Math.floor(Date.now() / 1000) + 3600 }))}.`,
      `${toBase64Url(JSON.stringify({ alg: 'HS256' }))}.${toBase64Url('[]')}.sig`,
      'token-invalido',
    ];

    for (const token of tokensInvalidos) {
      localStorage.setItem('sigaas_token', token);
      localStorage.setItem('sigaas_user', JSON.stringify(user));

      const fresh = createFreshServiceFromStorage();
      expect(fresh.isAuthenticated()).toBeFalse();
      expect(fresh.getToken()).toBeNull();
      expect(localStorage.getItem('sigaas_token')).toBeNull();
    }
  });

  it('bloqueia adulteracao de perfil, sub ou campus_id em localStorage divergente das claims do JWT', () => {
    const alunoJwt = createMockJwt({ perfil: 'aluno', sub: '10', campus_id: 1 });
    const casosAdulterados = [
      { ...createMockUser('admin', { id: 10, campus_id: 1 }) },
      { ...createMockUser('aluno', { id: 99, campus_id: 1 }) },
      { ...createMockUser('aluno', { id: 10, campus_id: 2 }) },
    ];

    for (const userAdulterado of casosAdulterados) {
      localStorage.setItem('sigaas_token', alunoJwt);
      localStorage.setItem('sigaas_user', JSON.stringify(userAdulterado));

      const fresh = createFreshServiceFromStorage();
      expect(fresh.isAuthenticated()).toBeFalse();
      expect(fresh.currentRole()).toBeNull();
      expect(localStorage.getItem('sigaas_token')).toBeNull();
    }
  });

  it('limpa chave orfa no localStorage e suporta UTF-8 multi-byte e Base64URL no JWT', () => {
    localStorage.setItem('sigaas_token', createMockJwt({ perfil: 'admin' }));
    const orphanService = createFreshServiceFromStorage();
    expect(orphanService.isAuthenticated()).toBeFalse();
    expect(localStorage.getItem('sigaas_token')).toBeNull();

    const utf8Jwt = createMockJwt({
      perfil: 'coordenador',
      sub: '7',
      campus_id: 3,
      nome: 'Coordenação Acadêmica — Gestão',
    });
    localStorage.setItem('sigaas_token', utf8Jwt);
    localStorage.setItem(
      'sigaas_user',
      JSON.stringify(createMockUser('coordenador', { id: 7, campus_id: 3 })),
    );
    const validService = createFreshServiceFromStorage();
    expect(validService.isAuthenticated()).toBeTrue();
    expect(validService.currentRole()).toBe('coordenador');
  });

  it('retorna rota inicial correta para cada perfil e /login quando expirado em memoria', () => {
    expect(service.getHomeRoute()).toBe('/login');

    const expectativas = [
      { role: 'admin' as const, home: '/admin' },
      { role: 'coordenador' as const, home: '/admin' },
      { role: 'secretaria' as const, home: '/secretaria' },
      { role: 'professor' as const, home: '/professor' },
      { role: 'aluno' as const, home: '/aluno' },
    ];

    for (const item of expectativas) {
      seedAuthViaLogin(service, httpMock, item.role);
      expect(service.getHomeRoute()).toBe(item.home);
    }

    const futuroExp = Math.floor(Date.now() / 1000) + 10;
    seedAuthViaLogin(service, httpMock, 'admin', { exp: futuroExp });
    spyOn(Date, 'now').and.returnValue((futuroExp + 30) * 1000);
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getHomeRoute()).toBe('/login');
  });

  it('realiza login com sucesso e rejeita resposta de login com token expirado ou perfil invalido', () => {
    const validJwt = createMockJwt({ perfil: 'admin', sub: '1', campus_id: 1 });
    const mockResponse: TokenResponse = {
      access_token: validJwt,
      token_type: 'bearer',
      usuario: createMockUser('admin', { id: 1, nome: 'Admin Teste', campus_id: 1 }),
    };

    service.login({ email: 'admin@sigaas.edu', senha: '123' }).subscribe((res) => {
      expect(res.access_token).toBe(validJwt);
      expect(service.getToken()).toBe(validJwt);
      expect(service.isAuthenticated()).toBeTrue();
      expect(service.currentRole()).toBe('admin');
      expect(service.currentUser()?.nome).toBe('Admin Teste');
      expect(localStorage.getItem('sigaas_token')).toBe(validJwt);
    });

    const req = httpMock.expectOne('/api/v1/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    let erroRecebido = false;
    service.login({ email: 'x@sigaas.edu', senha: '123' }).subscribe({
      error: () => {
        erroRecebido = true;
      },
    });
    httpMock.expectOne('/api/v1/auth/login').flush({
      access_token: createMockJwt({ exp: Math.floor(Date.now() / 1000) - 10, perfil: 'admin' }),
      token_type: 'bearer',
      usuario: createMockUser('admin'),
    });
    expect(erroRecebido).toBeTrue();
    expect(service.isAuthenticated()).toBeFalse();

    let erroPerfil = false;
    service.login({ email: 'x@sigaas.edu', senha: '123' }).subscribe({
      error: () => {
        erroPerfil = true;
      },
    });
    httpMock.expectOne('/api/v1/auth/login').flush({
      access_token: createMockJwt({ perfil: 'gestor' }),
      token_type: 'bearer',
      usuario: { ...createMockUser('admin'), perfil: 'gestor' as UserRole },
    });
    expect(erroPerfil).toBeTrue();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('limpa estado e storage ao efetuar logout e nao expoe setRole em producao', () => {
    seedAuthStorage('admin');
    const fresh = createFreshServiceFromStorage();
    expect(fresh.isAuthenticated()).toBeTrue();

    fresh.logout();

    expect(fresh.getToken()).toBeNull();
    expect(fresh.currentRole()).toBeNull();
    expect(fresh.currentUser()).toBeNull();
    expect(localStorage.getItem('sigaas_token')).toBeNull();
    expect(localStorage.getItem('sigaas_user')).toBeNull();
    expect('setRole' in fresh).toBeFalse();
  });
});
