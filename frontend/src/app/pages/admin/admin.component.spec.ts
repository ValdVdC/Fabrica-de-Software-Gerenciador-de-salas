import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AdminComponent } from './admin.component';
import { AdminService, Sala, Equipamento } from '../../services/admin.service';
import { AuthService, UserSummary } from '../../services/auth.service';
import { AlocacaoService, MetricasAlocacao, AlocacaoItem } from '../../services/alocacao.service';
import { CampusService, CampusRead } from '../../services/campus.service';
import { IaService, SugestaoRemanejamento } from '../../services/ia.service';
import { of } from 'rxjs';
import { signal, computed } from '@angular/core';

describe('AdminComponent', () => {
  let component: AdminComponent;
  let fixture: ComponentFixture<AdminComponent>;
  let adminServiceSpy: jasmine.SpyObj<AdminService>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let alocacaoServiceSpy: jasmine.SpyObj<AlocacaoService>;
  let campusServiceSpy: jasmine.SpyObj<CampusService>;
  let iaServiceSpy: jasmine.SpyObj<IaService>;

  // prettier-ignore
  const mockSalas = signal<Sala[]>([
    { id: 1, campus_id: 2, bloco: 'A', numero: '101', tipo: 'regular', capacidade: 40, turnos_disponiveis: ['matutino'], ativo: true },
  ]);
  const mockEquipamentos = signal<Equipamento[]>([
    { id: 10, nome: 'Projetor HD', descricao: 'Sala de aula', created_at: '2026-03-01T10:00:00Z' },
  ]);
  // prettier-ignore
  const mockCurrentUser = signal<UserSummary | null>({ id: 1, nome: 'Admin Master', email: 'admin@sigaas.edu', perfil: 'admin', campus_id: 2 });
  const mockLoading = signal(false);

  const mockAlocacaoLoading = signal(false);
  const mockAlocacaoError = signal<string | null>(null);
  const mockAlocacaoSucesso = signal<string | null>(null);
  const mockMetricas = signal<MetricasAlocacao | null>(null);
  const mockAlocacoes = signal<AlocacaoItem[]>([]);

  const mockSugestao: SugestaoRemanejamento = {
    id: 1,
    horario_id: 10,
    sala_atual_id: 101,
    sala_sugerida_id: 204,
    motivo: 'Ociosidade fisica',
    justificativa: null,
    status: 'pendente',
    aprovado_por: null,
    criado_em: '2026-10-15T10:00:00Z',
    atualizado_em: '2026-10-15T10:00:00Z',
    prob_ausencia: 0.78,
    turma_id: 5,
    disciplina_codigo: 'CC101',
    disciplina_nome: 'Algoritmos I',
    sala_atual_bloco: 'A',
    sala_atual_numero: '101',
    sala_atual_capacidade: 60,
    sala_sugerida_bloco: 'B',
    sala_sugerida_numero: '204',
    sala_sugerida_capacidade: 25,
    dia_semana: 0,
    hora_inicio: '08:00',
    hora_fim: '10:00',
    campus_id: 2,
  };
  const mockSugestoes = signal<SugestaoRemanejamento[]>([mockSugestao]);
  const mockIaLoading = signal(false);
  const mockIaError = signal<string | null>(null);
  const mockIaSucesso = signal<string | null>(null);

  beforeEach(async () => {
    mockLoading.set(false);
    mockCurrentUser.set({
      id: 1,
      nome: 'Admin Master',
      email: 'admin@sigaas.edu',
      perfil: 'admin',
      campus_id: 2,
    });
    mockAlocacaoLoading.set(false);
    mockAlocacaoError.set(null);
    mockAlocacaoSucesso.set(null);
    mockMetricas.set(null);
    mockAlocacoes.set([]);

    mockSugestoes.set([mockSugestao]);
    mockIaLoading.set(false);
    mockIaError.set(null);
    mockIaSucesso.set(null);

    adminServiceSpy = jasmine.createSpyObj(
      'AdminService',
      [
        'listarSalas',
        'listarEquipamentos',
        'criarSala',
        'criarEquipamento',
        'atualizarSala',
        'excluirSala',
        'associarEquipamento',
      ],
      {
        salas: mockSalas.asReadonly(),
        equipamentos: mockEquipamentos.asReadonly(),
        errorMessage: signal<string | null>(null).asReadonly(),
        isLoading: mockLoading.asReadonly(),
      },
    );

    authServiceSpy = jasmine.createSpyObj(
      'AuthService',
      ['hasRole', 'isAdminOnly', 'canManageCampus'],
      {
        currentUser: mockCurrentUser.asReadonly(),
        currentRole: computed(() => mockCurrentUser()?.perfil ?? null),
      },
    );
    authServiceSpy.hasRole.and.callFake((r: string) => mockCurrentUser()?.perfil === r);
    authServiceSpy.isAdminOnly.and.callFake(() => mockCurrentUser()?.perfil === 'admin');
    authServiceSpy.canManageCampus.and.callFake(() => {
      const p = mockCurrentUser()?.perfil;
      return p === 'admin' || p === 'coordenador';
    });

    alocacaoServiceSpy = jasmine.createSpyObj(
      'AlocacaoService',
      ['otimizarAlocacao', 'executarBenchmark', 'limparMensagens'],
      {
        isLoading: mockAlocacaoLoading.asReadonly(),
        errorMessage: mockAlocacaoError.asReadonly(),
        sucessoMessage: mockAlocacaoSucesso.asReadonly(),
        metricas: mockMetricas.asReadonly(),
        alocacoes: mockAlocacoes.asReadonly(),
      },
    );

    iaServiceSpy = jasmine.createSpyObj(
      'IaService',
      [
        'obterSugestoes',
        'aprovarSugestao',
        'rejeitarSugestao',
        'dispararAnalise',
        'limparMensagens',
        'definirErro',
      ],
      {
        sugestoes: mockSugestoes.asReadonly(),
        isLoading: mockIaLoading.asReadonly(),
        errorMessage: mockIaError.asReadonly(),
        sucessoMessage: mockIaSucesso.asReadonly(),
      },
    );
    iaServiceSpy.definirErro.and.callFake((msg: string) => mockIaError.set(msg));

    campusServiceSpy = jasmine.createSpyObj('CampusService', ['listarCampi'], {
      campi: signal<CampusRead[]>([
        {
          id: 2,
          nome: 'Campus Central',
          cidade: 'São Luís',
          endereco: 'Av. Principal',
          ativo: true,
        },
        { id: 3, nome: 'Campus Sul', cidade: 'Imperatriz', endereco: 'Rua B', ativo: true },
      ]).asReadonly(),
      isLoading: signal(false).asReadonly(),
      errorMessage: signal<string | null>(null).asReadonly(),
    });
    campusServiceSpy.listarCampi.and.returnValue(of([]));

    adminServiceSpy.listarSalas.and.returnValue(of(mockSalas()));
    adminServiceSpy.listarEquipamentos.and.returnValue(of(mockEquipamentos()));
    iaServiceSpy.obterSugestoes.and.returnValue(of(mockSugestoes()));
    iaServiceSpy.aprovarSugestao.and.returnValue(of({ ...mockSugestao, status: 'aprovado' }));
    iaServiceSpy.rejeitarSugestao.and.returnValue(of({ ...mockSugestao, status: 'rejeitado' }));
    iaServiceSpy.dispararAnalise.and.returnValue(
      of({
        total_turmas_analisadas: 10,
        total_sugestoes_geradas: 1,
        sugestoes: mockSugestoes(),
        tempo_processamento_ms: 25.0,
      }),
    );

    await TestBed.configureTestingModule({
      imports: [AdminComponent],
      providers: [
        { provide: AdminService, useValue: adminServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: AlocacaoService, useValue: alocacaoServiceSpy },
        { provide: CampusService, useValue: campusServiceSpy },
        { provide: IaService, useValue: iaServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve inicializar com salas carregadas, campi para admin e campus do usuario', () => {
    expect(component).toBeTruthy();
    expect(component.campusId()).toBe(2);
    expect(adminServiceSpy.listarSalas).toHaveBeenCalledWith(2, '', 0, 21);
    expect(campusServiceSpy.listarCampi).toHaveBeenCalled();
    expect(component.abaAtiva()).toBe('salas');
    expect(component.totalSalas()).toBe(1);
    expect(component.capacidadeTotal()).toBe(40);
  });

  it('nao deve listar salas se usuario autenticado nao possuir campus valido', () => {
    mockCurrentUser.set({
      id: 2,
      nome: 'Admin Sem Campus',
      email: 'sem@sigaas.edu',
      perfil: 'admin',
      campus_id: 0,
    });
    const localFixture = TestBed.createComponent(AdminComponent);
    const localComp = localFixture.componentInstance;
    adminServiceSpy.listarSalas.calls.reset();

    localComp.ngOnInit();
    expect(localComp.campusId()).toBe(0);
    expect(adminServiceSpy.listarSalas).not.toHaveBeenCalled();
  });

  it('deve alternar entre as abas e trocar campus ativo', () => {
    component.selecionarAba('equipamentos');
    expect(component.abaAtiva()).toBe('equipamentos');

    component.selecionarAba('alocacao');
    expect(component.abaAtiva()).toBe('alocacao');

    component.selecionarAba('resumo');
    expect(component.abaAtiva()).toBe('resumo');

    iaServiceSpy.obterSugestoes.calls.reset();
    component.aoTrocarCampus(3);
    expect(component.campusId()).toBe(3);
    expect(iaServiceSpy.obterSugestoes).toHaveBeenCalledWith('pendente', 3, 0, 21);
  });

  it('deve carregar sugestoes pendentes na inicializacao se campus for valido', () => {
    expect(iaServiceSpy.obterSugestoes).toHaveBeenCalledWith('pendente', 2, 0, 21);
  });

  it('deve alternar para a aba de remanejamento e limpar mensagens', () => {
    component.selecionarAba('remanejamento');
    expect(component.abaAtiva()).toBe('remanejamento');
    expect(iaServiceSpy.limparMensagens).toHaveBeenCalled();
    expect(alocacaoServiceSpy.limparMensagens).toHaveBeenCalled();
  });

  it('deve renderizar painel sem subtitulos eyebrow informais e sem classes ou cores neon roxas de IA', () => {
    component.selecionarAba('remanejamento');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.admin-eyebrow')).toBeNull();
    expect(el.querySelector('.badge-ia')).toBeNull();
    expect(el.querySelector('.chip-ia')).toBeNull();
    expect(el.querySelector('.kpi-val-ia')).toBeNull();
    expect(el.innerHTML).not.toContain('#7c3aed');
    expect(el.innerHTML).not.toContain('#252ceb');
  });

  it('deve ocultar controles de escrita, alocacao e decisao de remanejamento para perfis sem permissao de administracao', () => {
    mockCurrentUser.set({
      id: 10,
      nome: 'Visitante Leitura',
      email: 'leitura@sigaas.edu',
      perfil: 'professor',
      campus_id: 2,
    });
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('form')).toBeNull();
    expect(el.querySelector('.btn-edit')).toBeNull();
    expect(el.querySelector('.btn-delete')).toBeNull();

    component.selecionarAba('alocacao');
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="btn-executar-alocacao"]')).toBeNull();

    component.selecionarAba('remanejamento');
    fixture.detectChanges();
    expect(el.querySelector('.sugestao-decisao')).toBeNull();
  });

  it('oculta Excluir Sala e Benchmark Cientifico para perfil coordenador, mantendo edicao e alocacao', () => {
    mockCurrentUser.set({
      id: 2,
      nome: 'Coordenador Campus',
      email: 'coord@sigaas.edu',
      perfil: 'coordenador',
      campus_id: 2,
    });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(component.podeGerenciar()).toBeTrue();
    expect(component.isAdmin()).toBeFalse();
    expect(el.querySelector('.btn-edit')).not.toBeNull();
    expect(el.querySelector('.btn-delete')).toBeNull();

    component.selecionarAba('alocacao');
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="btn-benchmark"]')).toBeNull();
    expect(el.querySelector('[data-testid="btn-executar-alocacao"]')).not.toBeNull();
  });
});
