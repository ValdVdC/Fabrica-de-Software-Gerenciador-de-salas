import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminService, Sala, SalaCreate, SalaUpdate } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AdminService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('lista salas com e sem campusId via HttpParams', () => {
    const mockSalas: Sala[] = [
      {
        id: 1,
        campus_id: 1,
        bloco: 'A',
        numero: '101',
        tipo: 'regular',
        capacidade: 40,
        turnos_disponiveis: ['matutino'],
        ativo: true,
      },
    ];

    service.listarSalas().subscribe((res) => expect(res.length).toBe(1));
    httpMock.expectOne('/api/v1/salas').flush(mockSalas);
    expect(service.salas().length).toBe(1);

    service.listarSalas(1).subscribe((res) => expect(res.length).toBe(1));
    const req = httpMock.expectOne(
      (r) => r.url === '/api/v1/salas' && r.params.get('campus_id') === '1',
    );
    req.flush(mockSalas);

    service.listarSalas(1, 'A', 20, 21).subscribe((res) => expect(res.length).toBe(1));
    const reqPag = httpMock.expectOne(
      (r) =>
        r.url === '/api/v1/salas' &&
        r.params.get('campus_id') === '1' &&
        r.params.get('q') === 'A' &&
        r.params.get('skip') === '20' &&
        r.params.get('limit') === '21',
    );
    reqPag.flush(mockSalas);

    service.listarEquipamentos(0, 21).subscribe((res) => expect(res.length).toBe(0));
    const reqEq = httpMock.expectOne(
      (r) =>
        r.url === '/api/v1/equipamentos' &&
        r.params.get('skip') === '0' &&
        r.params.get('limit') === '21',
    );
    reqEq.flush([]);
  });

  it('rejeita campusId e salaId invalidos com excecao', () => {
    expect(() => service.listarSalas(0)).toThrowError('Identificador de campus invalido');
    expect(() => service.listarSalas(-5)).toThrowError('Identificador de campus invalido');
    expect(() => service.associarEquipamento(0, { equipamento_id: 1, quantidade: 1 })).toThrowError(
      'Identificador de sala invalido',
    );
  });

  it('cria sala e equipamento com sucesso', () => {
    const payloadSala: SalaCreate = {
      campus_id: 1,
      bloco: 'B',
      numero: '202',
      tipo: 'laboratorio',
      capacidade: 30,
      turnos_disponiveis: ['vespertino'],
    };
    service.criarSala(payloadSala).subscribe((res) => expect(res.id).toBe(2));
    httpMock
      .expectOne('/api/v1/salas')
      .flush({ id: 2, ...payloadSala, tipo: 'laboratorio', ativo: true });
    expect(service.salas().some((s) => s.id === 2)).toBeTrue();

    service
      .criarEquipamento({ nome: 'Caixa de Som' })
      .subscribe((res) => expect(res.nome).toBe('Caixa de Som'));
    httpMock
      .expectOne('/api/v1/equipamentos')
      .flush({ id: 2, nome: 'Caixa de Som', created_at: '2026-09-08' });
    expect(service.equipamentos().some((e) => e.id === 2)).toBeTrue();
  });

  it('associa equipamento a sala com quantidade', () => {
    service
      .associarEquipamento(1, { equipamento_id: 1, quantidade: 2 })
      .subscribe((res) => expect(res.quantidade).toBe(2));
    httpMock
      .expectOne('/api/v1/salas/1/equipamentos')
      .flush({ sala_id: 1, equipamento_id: 1, quantidade: 2 });
  });

  it('nao vaza informacoes internas de servidor em erros HTTP 500', () => {
    service.listarSalas().subscribe({
      error: () => {
        expect(service.errorMessage()).toBe(
          'Erro interno no servidor. Tente novamente mais tarde.',
        );
      },
    });
    httpMock
      .expectOne('/api/v1/salas')
      .flush(
        { detail: 'psycopg2.OperationalError: stacktrace' },
        { status: 500, statusText: 'Server Error' },
      );
    expect(service.isLoading()).toBeFalse();
  });

  it('trata erros de validacao 422 e objetos sem vazar metadados brutos', () => {
    service.criarEquipamento({ nome: 'A' }).subscribe({
      error: () => expect(service.errorMessage()).toBe('Nome muito curto'),
    });
    httpMock
      .expectOne('/api/v1/equipamentos')
      .flush(
        { detail: [null, { msg: 'Nome muito curto' }] },
        { status: 422, statusText: 'Unprocessable' },
      );

    service.criarEquipamento({ nome: 'B' }).subscribe({
      error: () => expect(service.errorMessage()).toBe('Recurso bloqueado'),
    });
    httpMock
      .expectOne('/api/v1/equipamentos')
      .flush({ detail: { message: 'Recurso bloqueado' } }, { status: 409, statusText: 'Conflict' });
  });

  it('gerencia isLoading de forma resiliente contra race conditions em chamadas paralelas', () => {
    service.listarSalas().subscribe();
    service.listarEquipamentos().subscribe();

    expect(service.isLoading()).toBeTrue();
    httpMock.expectOne('/api/v1/salas').flush([]);
    expect(service.isLoading()).toBeTrue();

    httpMock.expectOne('/api/v1/equipamentos').flush([]);
    expect(service.isLoading()).toBeFalse();
  });

  it('expoe signals como somente leitura e reseta estado com resetState', () => {
    expect((service.salas as any).set).toBeUndefined();
    expect((service.equipamentos as any).set).toBeUndefined();

    service.resetState();
    expect(service.salas()).toEqual([]);
    expect(service.equipamentos()).toEqual([]);
    expect(service.errorMessage()).toBeNull();
  });

  it('atualiza sala existente e sincroniza signal local', () => {
    // prettier-ignore
    const salaInicial: Sala = { id: 5, campus_id: 1, bloco: 'A', numero: '101', tipo: 'regular', capacidade: 40, turnos_disponiveis: ['matutino'], ativo: true };
    (service as any)._salas.set([salaInicial]);

    const payloadUpdate: SalaUpdate = { capacidade: 50, tipo: 'laboratorio' };
    const salaAtualizada: Sala = { ...salaInicial, ...payloadUpdate };

    service.atualizarSala(5, payloadUpdate).subscribe((res) => {
      expect(res.capacidade).toBe(50);
      expect(res.tipo).toBe('laboratorio');
    });

    const req = httpMock.expectOne('/api/v1/salas/5');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payloadUpdate);
    req.flush(salaAtualizada);

    expect(service.salas().find((s) => s.id === 5)?.capacidade).toBe(50);
  });

  it('exclui sala existente e remove do signal local', () => {
    // prettier-ignore
    const s1: Sala = { id: 1, campus_id: 1, bloco: 'A', numero: '101', tipo: 'regular', capacidade: 40, turnos_disponiveis: ['matutino'], ativo: true };
    // prettier-ignore
    const s2: Sala = { id: 2, campus_id: 1, bloco: 'B', numero: '102', tipo: 'laboratorio', capacidade: 30, turnos_disponiveis: ['vespertino'], ativo: true };
    (service as any)._salas.set([s1, s2]);

    service.excluirSala(1).subscribe();

    const req = httpMock.expectOne('/api/v1/salas/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(service.salas().some((s) => s.id === 1)).toBeFalse();
    expect(service.salas().length).toBe(1);
  });

  it('rejeita atualizar ou excluir com salaId invalido', () => {
    expect(() => service.atualizarSala(0, { capacidade: 10 })).toThrowError(
      'Identificador de sala invalido',
    );
    expect(() => service.excluirSala(-1)).toThrowError('Identificador de sala invalido');
  });

  it('filtra salas e usuarios por termo textual q', () => {
    service.listarSalas(1, 'lab').subscribe();
    const reqSala = httpMock.expectOne(
      (r) =>
        r.url === '/api/v1/salas' &&
        r.params.get('campus_id') === '1' &&
        r.params.get('q') === 'lab',
    );
    reqSala.flush([]);

    service.listarUsuarios(1, 'maria').subscribe((u) => expect(u.length).toBe(1));
    const reqUser = httpMock.expectOne(
      (r) =>
        r.url === '/api/v1/usuarios' &&
        r.params.get('campus_id') === '1' &&
        r.params.get('q') === 'maria',
    );
    reqUser.flush([
      {
        id: 7,
        campus_id: 1,
        nome: 'Maria',
        email: 'm@sigaas.edu',
        perfil: 'professor',
        ativo: true,
      },
    ]);
    expect(service.usuarios().length).toBe(1);
  });

  it('suporta paginacao, criacao, consulta e atualizacao de usuarios', () => {
    service.listarUsuarios(2, 'ana', 20, 21).subscribe();
    const reqList = httpMock.expectOne(
      (r) =>
        r.url === '/api/v1/usuarios' &&
        r.params.get('campus_id') === '2' &&
        r.params.get('q') === 'ana' &&
        r.params.get('skip') === '20' &&
        r.params.get('limit') === '21',
    );
    reqList.flush([]);

    const novo = {
      id: 8,
      campus_id: 2,
      nome: 'Ana Silva',
      email: 'ana@sigaas.edu',
      perfil: 'professor',
      ativo: true,
    };
    service
      .criarUsuario({
        campus_id: 2,
        nome: 'Ana Silva',
        email: 'ana@sigaas.edu',
        perfil: 'professor',
        senha: 'secret123',
      })
      .subscribe();
    const reqPost = httpMock.expectOne('/api/v1/usuarios');
    expect(reqPost.request.method).toBe('POST');
    reqPost.flush(novo);
    expect(service.usuarios().some((u) => u.id === 8)).toBeTrue();

    service.atualizarUsuario(8, { ativo: false }).subscribe();
    const reqPatch = httpMock.expectOne('/api/v1/usuarios/8');
    expect(reqPatch.request.method).toBe('PATCH');
    reqPatch.flush({ ...novo, ativo: false });
    expect(service.usuarios().find((u) => u.id === 8)?.ativo).toBeFalse();

    service.obterUsuario(8).subscribe((u) => expect(u.id).toBe(8));
    const reqGet = httpMock.expectOne('/api/v1/usuarios/8');
    expect(reqGet.request.method).toBe('GET');
    reqGet.flush(novo);

    expect(() => service.obterUsuario(0)).toThrowError('Identificador de usuario invalido');
    expect(() => service.atualizarUsuario(-1, { ativo: false })).toThrowError(
      'Identificador de usuario invalido',
    );
  });
});
