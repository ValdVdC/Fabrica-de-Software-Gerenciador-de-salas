import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AdminComponent } from './admin.component';
import { AdminService, Sala, Equipamento } from '../../services/admin.service';
import { AuthService, UserSummary } from '../../services/auth.service';
import { AlocacaoService, MetricasAlocacao, AlocacaoItem } from '../../services/alocacao.service';
import { IaService, SugestaoRemanejamento } from '../../services/ia.service';
import { of } from 'rxjs';
import { signal, computed } from '@angular/core';

describe('AdminComponent', () => {
  let component: AdminComponent;
  let fixture: ComponentFixture<AdminComponent>;
  let adminServiceSpy: jasmine.SpyObj<AdminService>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let alocacaoServiceSpy: jasmine.SpyObj<AlocacaoService>;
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
        { provide: IaService, useValue: iaServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve inicializar com salas e equipamentos carregados e campus do usuario', () => {
    expect(component).toBeTruthy();
    expect(component.campusId).toBe(2);
    expect(adminServiceSpy.listarSalas).toHaveBeenCalledWith(2);
    expect(adminServiceSpy.listarEquipamentos).toHaveBeenCalled();
    expect(component.abaAtiva()).toBe('salas');
    expect(component.totalSalas()).toBe(1);
    expect(component.capacidadeTotal()).toBe(40);
  });

  it('nao deve listar salas se usuario autenticado nao possuir campus valido', () => {
    mockCurrentUser.set({
      id: 2,
      nome: 'Admin Sem Campus',
      email: 'sem@campus.br',
      perfil: 'admin',
      campus_id: 0,
    });
    const localFixture = TestBed.createComponent(AdminComponent);
    const localComp = localFixture.componentInstance;
    adminServiceSpy.listarSalas.calls.reset();

    localComp.ngOnInit();
    expect(localComp.campusId).toBe(0);
    expect(adminServiceSpy.listarSalas).not.toHaveBeenCalled();
  });

  it('deve alternar entre as abas e limpar mensagens', () => {
    component.mensagemSucesso.set('Mensagem antiga');
    component.selecionarAba('equipamentos');
    expect(component.abaAtiva()).toBe('equipamentos');
    expect(component.mensagemSucesso()).toBeNull();

    component.selecionarAba('alocacao');
    expect(component.abaAtiva()).toBe('alocacao');

    component.selecionarAba('resumo');
    expect(component.abaAtiva()).toBe('resumo');
  });

  it('deve formatar corretamente os dias da semana segundo ISO 8601', () => {
    expect(component.formatarDiaSemana(0)).toBe('Segunda-feira');
    expect(component.formatarDiaSemana(1)).toBe('Terca-feira');
    expect(component.formatarDiaSemana(2)).toBe('Quarta-feira');
    expect(component.formatarDiaSemana(3)).toBe('Quinta-feira');
    expect(component.formatarDiaSemana(4)).toBe('Sexta-feira');
    expect(component.formatarDiaSemana(5)).toBe('Sabado');
    expect(component.formatarDiaSemana(6)).toBe('Domingo');
    expect(component.formatarDiaSemana(7)).toBe('Dia 7');
    expect(component.formatarDiaSemana(null)).toBe('Dia a definir');
    expect(component.formatarDiaSemana(undefined)).toBe('Dia a definir');
  });

  it('deve acionar alocacao inteligente via alocacaoService', () => {
    component.campusId = 2;
    component.formPeriodoLetivo = '2026.1';
    component.formMaxThreads = 4;
    component.formSalvarNoBanco = true;

    alocacaoServiceSpy.otimizarAlocacao.and.returnValue(
      of({
        sucesso: true,
        mensagem: 'Alocacao executada com sucesso.',
        metricas: {
          tempo_sequencial_ms: 18.0,
          tempo_paralelo_ms: 4.5,
          speedup: 4.0,
          eficiencia_pct: 100.0,
          fracao_amdahl: 1.0,
          threads: 4,
          total_turmas: 10,
          alocadas: 10,
          conflitos: 0,
        },
        alocacoes: [],
      }),
    );

    component.executarAlocacao();

    expect(alocacaoServiceSpy.otimizarAlocacao).toHaveBeenCalledWith({
      periodo_letivo: '2026.1',
      campus_id: 2,
      max_threads: 4,
      salvar_no_banco: true,
    });
  });

  it('deve acionar benchmark cientifico via alocacaoService', () => {
    component.formMaxThreads = 4;
    alocacaoServiceSpy.executarBenchmark.and.returnValue(
      of({
        cenario: 'medio',
        num_turmas: 100,
        num_salas: 40,
        metricas: {
          tempo_sequencial_ms: 19.0,
          tempo_paralelo_ms: 5.0,
          speedup: 3.8,
          eficiencia_pct: 95.0,
          fracao_amdahl: 0.98,
          threads: 4,
          total_turmas: 100,
          alocadas: 99,
          conflitos: 1,
        },
      }),
    );

    component.executarBenchmark('medio');

    expect(alocacaoServiceSpy.executarBenchmark).toHaveBeenCalledWith({
      cenario: 'medio',
      threads: 4,
    });
  });

  it('deve cadastrar nova sala com sucesso e limpar formulario', () => {
    const novaSala: Sala = {
      id: 2,
      campus_id: 2,
      bloco: 'B',
      numero: '202',
      tipo: 'laboratorio',
      capacidade: 30,
      turnos_disponiveis: ['matutino', 'vespertino', 'noturno'],
      ativo: true,
    };
    adminServiceSpy.criarSala.and.returnValue(of(novaSala));

    component.campusId = 2;
    component.formBloco = 'B';
    component.formNumero = '202';
    component.formTipo = 'laboratorio';
    component.formCapacidade = 30;
    component.cadastrarSala();

    expect(adminServiceSpy.criarSala).toHaveBeenCalledWith({
      campus_id: 2,
      bloco: 'B',
      numero: '202',
      tipo: 'laboratorio',
      capacidade: 30,
      turnos_disponiveis: ['matutino', 'vespertino', 'noturno'],
    });
    expect(component.mensagemSucesso()).toContain('Sala B - 202 cadastrada com sucesso.');
    expect(component.formBloco).toBe('');
    expect(component.formNumero).toBe('');
  });

  it('deve cadastrar novo equipamento no catalogo institucional', () => {
    const novoEquip: Equipamento = {
      id: 15,
      nome: 'Projetor 4K',
      descricao: 'Para auditorio',
      created_at: '2026-03-02T12:00:00Z',
    };
    adminServiceSpy.criarEquipamento.and.returnValue(of(novoEquip));

    component.formEquipNome = 'Projetor 4K';
    component.formEquipDesc = 'Para auditorio';
    component.cadastrarEquipamento();

    expect(adminServiceSpy.criarEquipamento).toHaveBeenCalledWith({
      nome: 'Projetor 4K',
      descricao: 'Para auditorio',
    });
    expect(component.mensagemSucesso()).toContain(
      "Equipamento 'Projetor 4K' cadastrado com sucesso.",
    );
    expect(component.formEquipNome).toBe('');
  });

  it('deve atualizar sala em edicao com sucesso', () => {
    const salaAlvo: Sala = {
      id: 10,
      campus_id: 2,
      bloco: 'C',
      numero: '301',
      tipo: 'auditorio',
      capacidade: 100,
      turnos_disponiveis: ['noturno'],
      ativo: true,
    };
    const salaAtualizada: Sala = { ...salaAlvo, capacidade: 150, tipo: 'regular' };
    adminServiceSpy.atualizarSala.and.returnValue(of(salaAtualizada));

    component.iniciarEdicao(salaAlvo);
    component.formEditCapacidade = 150;
    component.formEditTipo = 'regular';
    component.salvarEdicao();

    expect(adminServiceSpy.atualizarSala).toHaveBeenCalledWith(10, {
      bloco: 'C',
      numero: '301',
      tipo: 'regular',
      capacidade: 150,
    });
    expect(component.mensagemSucesso()).toContain('Sala C - 301 atualizada com sucesso.');
    expect(component.salaEmEdicao()).toBeNull();
  });

  it('deve excluir sala com sucesso e fechar edicao caso a sala excluida estivesse em edicao', () => {
    // prettier-ignore
    const salaAlvo: Sala = { id: 15, campus_id: 2, bloco: 'D', numero: '401', tipo: 'laboratorio', capacidade: 25, turnos_disponiveis: ['vespertino'], ativo: true };
    adminServiceSpy.excluirSala.and.returnValue(of(void 0));

    component.iniciarEdicao(salaAlvo);
    component.excluirSala(salaAlvo);

    expect(adminServiceSpy.excluirSala).toHaveBeenCalledWith(15);
    expect(component.mensagemSucesso()).toContain('Sala D - 401 excluida com sucesso.');
    expect(component.salaEmEdicao()).toBeNull();
  });

  it('deve vincular equipamento a sala com sucesso', () => {
    adminServiceSpy.associarEquipamento.and.returnValue(
      of({ sala_id: 1, equipamento_id: 10, quantidade: 3 }),
    );
    component.formAssocSalaId = 1;
    component.formAssocEquipId = 10;
    component.formAssocQtd = 3;
    component.vincularEquipamento();

    expect(adminServiceSpy.associarEquipamento).toHaveBeenCalledWith(1, {
      equipamento_id: 10,
      quantidade: 3,
    });
    expect(component.mensagemSucesso()).toContain('Equipamento vinculado a sala com sucesso.');
    expect(component.formAssocSalaId).toBeNull();
    expect(component.formAssocEquipId).toBeNull();
  });

  it('deve carregar sugestoes pendentes na inicializacao se campus for valido', () => {
    expect(iaServiceSpy.obterSugestoes).toHaveBeenCalledWith('pendente', 2);
  });

  it('deve alternar para a aba de remanejamento e carregar sugestoes se lista estiver vazia', () => {
    iaServiceSpy.obterSugestoes.calls.reset();
    mockSugestoes.set([]);
    component.selecionarAba('remanejamento');
    expect(component.abaAtiva()).toBe('remanejamento');
    expect(iaServiceSpy.obterSugestoes).toHaveBeenCalledWith('pendente', 2);
    expect(iaServiceSpy.limparMensagens).toHaveBeenCalled();
    expect(alocacaoServiceSpy.limparMensagens).toHaveBeenCalled();
  });

  it('deve calcular a economia de vagas corretamente entre sala atual e sugerida', () => {
    const economia = component.calcularEconomiaVagas(mockSugestao);
    expect(economia).toBe(35);

    const semEconomia: SugestaoRemanejamento = {
      ...mockSugestao,
      sala_atual_capacidade: 20,
      sala_sugerida_capacidade: 25,
    };
    expect(component.calcularEconomiaVagas(semEconomia)).toBe(0);
  });

  it('deve aprovar sugestao chamando iaService.aprovarSugestao com justificativa informada', () => {
    component.justificativas[1] = 'Aprovada para remanejamento de turma';
    component.aprovarSugestao(mockSugestao);

    expect(iaServiceSpy.aprovarSugestao).toHaveBeenCalledWith(
      1,
      'Aprovada para remanejamento de turma',
    );
    expect(component.justificativas[1]).toBeUndefined();
  });

  it('deve rejeitar sugestao chamando iaService.rejeitarSugestao com justificativa informada', () => {
    component.justificativas[1] = 'Turma requer laboratorio especializado';
    component.rejeitarSugestao(mockSugestao);

    expect(iaServiceSpy.rejeitarSugestao).toHaveBeenCalledWith(
      1,
      'Turma requer laboratorio especializado',
    );
    expect(component.justificativas[1]).toBeUndefined();
  });

  it('nao deve rejeitar sugestao se justificativa for vazia e deve exibir mensagem de erro', () => {
    iaServiceSpy.rejeitarSugestao.calls.reset();
    component.justificativas[1] = '   ';
    component.rejeitarSugestao(mockSugestao);

    expect(iaServiceSpy.rejeitarSugestao).not.toHaveBeenCalled();
    expect(iaServiceSpy.definirErro).toHaveBeenCalledWith(
      'Justificativa e obrigatoria para rejeitar a sugestao.',
    );
  });

  it('deve acionar analise preditiva de IA via executarAnaliseIA e atualizar lista', () => {
    iaServiceSpy.obterSugestoes.calls.reset();
    component.campusId = 2;
    component.formPeriodoLetivo = '2026.1';
    component.executarAnaliseIA();

    expect(iaServiceSpy.dispararAnalise).toHaveBeenCalledWith(2, '2026.1', 0.4);
    expect(component.filtroStatusRemanejamento).toBe('pendente');
    expect(iaServiceSpy.obterSugestoes).toHaveBeenCalledWith('pendente', 2);
  });

  it('nao deve acionar aprovacao ou rejeicao se iaService.isLoading for true', () => {
    mockIaLoading.set(true);
    iaServiceSpy.aprovarSugestao.calls.reset();
    iaServiceSpy.rejeitarSugestao.calls.reset();

    component.aprovarSugestao(mockSugestao);
    component.rejeitarSugestao(mockSugestao);

    expect(iaServiceSpy.aprovarSugestao).not.toHaveBeenCalled();
    expect(iaServiceSpy.rejeitarSugestao).not.toHaveBeenCalled();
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

  it('deve aplicar debounce de 300ms ao pesquisar salas por texto', fakeAsync(() => {
    adminServiceSpy.listarSalas.calls.reset();
    component.aoDigitarBuscaSalas('la');
    tick(150);
    component.aoDigitarBuscaSalas('lab');
    tick(150);
    expect(adminServiceSpy.listarSalas).not.toHaveBeenCalled();
    tick(150);
    expect(adminServiceSpy.listarSalas).toHaveBeenCalledWith(2, 'lab');
  }));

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
    expect(el.querySelector('.btn-primary')).toBeNull();

    component.selecionarAba('remanejamento');
    fixture.detectChanges();
    expect(el.querySelector('.sugestao-decisao')).toBeNull();
  });

  it('deve exibir indicador de backend OpenCL com dispositivo e tempos de kernel e transferencia', () => {
    mockMetricas.set({
      tempo_sequencial_ms: 18.5,
      tempo_paralelo_ms: 4.2,
      speedup: 4.4,
      eficiencia_pct: 110.0,
      fracao_amdahl: 0.95,
      threads: 4,
      total_turmas: 120,
      alocadas: 120,
      conflitos: 0,
      backend_usado: 'opencl',
      dispositivo_opencl: 'AMD Radeon(TM) Graphics',
      tempo_kernel_ms: 1.45,
      tempo_transferencia_ms: 0.32,
    });
    component.selecionarAba('alocacao');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const label = el.querySelector('[data-testid="alocacao-backend-label"]');
    const tempos = el.querySelector('[data-testid="alocacao-backend-tempos"]');
    expect(label?.textContent?.trim()).toBe('Backend: OpenCL (AMD Radeon(TM) Graphics)');
    expect(tempos?.textContent?.trim()).toBe('Kernel: 1.45 ms | Transf.: 0.32 ms');
  });

  it('deve exibir backend OpenMP (CPU) sem tempos de kernel quando ausentes e omitir card sem backend_usado', () => {
    mockMetricas.set({
      tempo_sequencial_ms: 12.0,
      tempo_paralelo_ms: 3.5,
      speedup: 3.43,
      eficiencia_pct: 85.7,
      fracao_amdahl: 0.91,
      threads: 4,
      total_turmas: 50,
      alocadas: 50,
      conflitos: 0,
      backend_usado: 'openmp',
      dispositivo_opencl: null,
      tempo_kernel_ms: 0,
      tempo_transferencia_ms: 0,
    });
    component.selecionarAba('alocacao');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="alocacao-backend-label"]')?.textContent?.trim()).toBe(
      'Backend: OpenMP (CPU)',
    );
    expect(el.querySelector('[data-testid="alocacao-backend-tempos"]')).toBeNull();

    mockMetricas.set({
      tempo_sequencial_ms: 12.0,
      tempo_paralelo_ms: 3.5,
      speedup: 3.43,
      eficiencia_pct: 85.7,
      fracao_amdahl: 0.91,
      threads: 4,
      total_turmas: 50,
      alocadas: 50,
      conflitos: 0,
    });
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="alocacao-backend-card"]')).toBeNull();
  });

  it('oculta e bloqueia Excluir Sala e Benchmark Cientifico para perfil coordenador, mantendo edicao e alocacao', () => {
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

    component.excluirSala(mockSalas()[0]);
    expect(adminServiceSpy.excluirSala).not.toHaveBeenCalled();

    component.selecionarAba('alocacao');
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Benchmark Cientifico');

    component.executarBenchmark('medio');
    expect(alocacaoServiceSpy.executarBenchmark).not.toHaveBeenCalled();
  });
});
