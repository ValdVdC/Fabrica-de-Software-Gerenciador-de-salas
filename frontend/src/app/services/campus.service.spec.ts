import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CampusService, CampusRead } from './campus.service';

describe('CampusService', () => {
  let service: CampusService;
  let httpMock: HttpTestingController;

  const mockCampi: CampusRead[] = [
    {
      id: 1,
      nome: 'Campus Central',
      cidade: 'São Luís',
      endereco: 'Av. Principal, 100',
      ativo: true,
    },
    { id: 2, nome: 'Campus Norte', cidade: 'Imperatriz', endereco: 'Rua B, 200', ativo: true },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CampusService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CampusService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve listar campi e preencher campiMap', () => {
    service.listarCampi(0, 50).subscribe((res) => {
      expect(res.length).toBe(2);
    });

    const req = httpMock.expectOne(
      (r) =>
        r.url === '/api/v1/campi' && r.params.get('skip') === '0' && r.params.get('limit') === '50',
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockCampi);

    expect(service.campi().length).toBe(2);
    expect(service.campiMap().get(1)).toBe('Campus Central');
    expect(service.campiMap().get(2)).toBe('Campus Norte');
    expect(service.isLoading()).toBeFalse();
  });

  it('deve obter um campus por id e criar novo campus', () => {
    service.obterCampus(1).subscribe((res) => {
      expect(res.nome).toBe('Campus Central');
    });
    httpMock.expectOne('/api/v1/campi/1').flush(mockCampi[0]);

    const payload = { nome: 'Campus Sul', cidade: 'Caxias', endereco: 'Av. Sul, 50' };
    service.criarCampus(payload).subscribe((res) => {
      expect(res.id).toBe(3);
    });
    const reqPost = httpMock.expectOne('/api/v1/campi');
    expect(reqPost.request.method).toBe('POST');
    reqPost.flush({ id: 3, ...payload, ativo: true });

    expect(service.campiMap().get(3)).toBe('Campus Sul');
  });

  it('deve expor mensagem de erro em falhas HTTP 401/403/422', () => {
    service.listarCampi().subscribe({ error: () => {} });
    httpMock
      .expectOne((r) => r.url === '/api/v1/campi')
      .flush({ detail: 'Acesso negado' }, { status: 403, statusText: 'Forbidden' });

    expect(service.errorMessage()).toBe('Acesso negado');

    service.criarCampus({ nome: '', cidade: '', endereco: '' }).subscribe({ error: () => {} });
    httpMock
      .expectOne('/api/v1/campi')
      .flush(
        { detail: [{ msg: 'Campo obrigatório' }] },
        { status: 422, statusText: 'Unprocessable' },
      );

    expect(service.errorMessage()).toBe('Campo obrigatório');
  });
});
