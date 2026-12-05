import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import {
  provideRouter,
  Router,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import {
  DashboardService,
  DashboardResumoRead,
  DashboardOcupacaoRead,
} from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';
import { CampusRead } from '../../services/campus.service';
import { RelatorioOcupacaoSalaRead } from '../../services/relatorio.service';
import { UsuarioRead } from '../../services/admin.service';
import { seedAuthViaLogin } from '../../testing/auth-test-helper';
import { ShellComponent } from '../../layout/shell/shell.component';
import { roleGuard } from '../../guards/role.guard';
import { routes } from '../../app.routes';

describe('DashboardComponent & Roteamento', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let router: Router;

  const mockCampi: CampusRead[] = [
    { id: 1, nome: 'Campus Central', cidade: 'São Luís', endereco: 'Av. 1', ativo: true },
    { id: 2, nome: 'Campus Norte', cidade: 'Imperatriz', endereco: 'Av. 2', ativo: true },
  ];

  const mockUsuarios: UsuarioRead[] = [
    {
      id: 4,
      campus_id: 1,
      nome: 'Ana Coordenadora',
      email: 'ana@sigaas.edu',
      perfil: 'coordenador',
      ativo: true,
    },
  ];

  const mockOcupacaoSalas: RelatorioOcupacaoSalaRead[] = [
    {
      sala_id: 10,
      campus_id: 1,
      sala: 'A-101',
      bloco: 'A',
      numero: '101',
      tipo: 'regular',
      capacidade: 40,
      quantidade_horarios: 21,
      taxa_ocupacao_semanal: 30,
    },
    {
      sala_id: 11,
      campus_id: 1,
      sala: 'B-202',
      bloco: 'B',
      numero: '202',
      tipo: 'laboratorio',
      capacidade: 30,
      quantidade_horarios: 35,
      taxa_ocupacao_semanal: 50,
    },
  ];

  const mockResumo: DashboardResumoRead = {
    salas_ativas: 14,
    turmas: 28,
    horarios: 56,
    sugestoes: { pendente: 3, aprovado: 7, rejeitado: 1, total: 11 },
    vagas_recuperadas: 95,
    eventos_recentes: [
      {
        id: 501,
        campus_id: 1,
        horario_id: 22,
        snapshot_evento: { entidade: 'horario' },
        tipo_evento: 'remanejamento',
        usuario_responsavel: 4,
        detalhes: 'Aprovação de remanejamento para sala 102',
        timestamp: '2026-10-20T12:00:00Z',
      },
    ],
  };

  const mockOcupacao: DashboardOcupacaoRead = {
    por_dia_semana: [
      { dia_semana: 0, total_horarios: 12 },
      { dia_semana: 1, total_horarios: 16 },
      { dia_semana: 2, total_horarios: 10 },
      { dia_semana: 3, total_horarios: 8 },
      { dia_semana: 4, total_horarios: 6 },
      { dia_semana: 5, total_horarios: 4 },
      { dia_semana: 6, total_horarios: 0 },
    ],
    por_turno: [
      { turno: 'matutino', total_horarios: 20 },
      { turno: 'vespertino', total_horarios: 16 },
      { turno: 'noturno', total_horarios: 15 },
      { turno: 'integral', total_horarios: 5 },
    ],
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DashboardComponent, ShellComponent],
      providers: [
        DashboardService,
        AuthService,
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  function flushDashboardData(
    resumo: DashboardResumoRead = mockResumo,
    ocupacao: DashboardOcupacaoRead = mockOcupacao,
    incluirCampi = true,
  ): void {
    if (incluirCampi) {
      httpMock.expectOne((r) => r.url === '/api/v1/campi').flush(mockCampi);
    }
    httpMock.expectOne((r) => r.url === '/api/v1/dashboard/resumo').flush(resumo);
    httpMock.expectOne((r) => r.url === '/api/v1/dashboard/ocupacao').flush(ocupacao);
    httpMock
      .expectOne((r) => r.url === '/api/v1/relatorios/ocupacao-salas')
      .flush(mockOcupacaoSalas);
    httpMock.expectOne((r) => r.url === '/api/v1/usuarios').flush(mockUsuarios);
    fixture.detectChanges();
  }

  it('deve renderizar indicadores consolidados, badges e nomes resolvidos sem #id', () => {
    seedAuthViaLogin(authService, httpMock, 'coordenador');
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    flushDashboardData();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('14');
    expect(text).toContain('28');
    expect(text).toContain('56');
    expect(text).toContain('95');
    expect(text).toContain('Ana Coordenadora');
    expect(text).toContain('Campus Central');
    expect(text).not.toContain('Usuario #4');
    expect(text).toContain('Ver histórico completo');
    expect(fixture.nativeElement.querySelectorAll('th[scope="col"]').length).toBe(5);
  });

  it('deve mapear ISO 8601 com escala real via ocupacao-salas nos graficos SVG', () => {
    seedAuthViaLogin(authService, httpMock, 'secretaria');
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    flushDashboardData();

    const labelsDia = component.obterItensGraficoDia();
    expect(labelsDia.length).toBe(7);
    expect(labelsDia[0].rotulo).toBe('Segunda-feira');
    expect(labelsDia[0].total).toBe(12);
    expect(labelsDia[0].percentual).toBe(52);
    expect(labelsDia[1].rotulo).toBe('Terça-feira');
    expect(labelsDia[5].rotulo).toBe('Sábado');
    expect(labelsDia[6].rotulo).toBe('Domingo');
    expect(labelsDia[6].percentual).toBe(0);

    const svgs = fixture.nativeElement.querySelectorAll('svg.bar-svg');
    expect(svgs.length).toBeGreaterThanOrEqual(11);
  });

  it('deve exibir sigaas-select de campus apenas para admin, recarregar e atualizar manualmente', () => {
    seedAuthViaLogin(authService, httpMock, 'coordenador');
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    flushDashboardData();
    expect(fixture.nativeElement.querySelector('#filtro-campus')).toBeNull();

    seedAuthViaLogin(authService, httpMock, 'admin');
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    flushDashboardData();

    expect(fixture.nativeElement.querySelector('#filtro-campus')).not.toBeNull();
    expect(component.opcoesCampus().length).toBe(3);

    component.selecionarCampus(2);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.skeleton-kpi-card')).not.toBeNull();

    httpMock
      .expectOne((r) => r.url === '/api/v1/dashboard/resumo' && r.params.get('campus_id') === '2')
      .flush(mockResumo);
    httpMock
      .expectOne((r) => r.url === '/api/v1/dashboard/ocupacao' && r.params.get('campus_id') === '2')
      .flush(mockOcupacao);
    httpMock
      .expectOne(
        (r) => r.url === '/api/v1/relatorios/ocupacao-salas' && r.params.get('campus_id') === '2',
      )
      .flush(mockOcupacaoSalas);
    httpMock
      .expectOne((r) => r.url === '/api/v1/usuarios' && r.params.get('campus_id') === '2')
      .flush(mockUsuarios);
    fixture.detectChanges();

    component.atualizar();
    flushDashboardData(mockResumo, mockOcupacao, false);
  });

  it('deve exibir sigaas-empty-state quando nao houver horarios alocados ou eventos recentes', () => {
    seedAuthViaLogin(authService, httpMock, 'admin');
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    flushDashboardData(
      { ...mockResumo, horarios: 0, eventos_recentes: [] },
      {
        por_dia_semana: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ dia_semana: d, total_horarios: 0 })),
        por_turno: ['matutino', 'vespertino', 'noturno', 'integral'].map((t) => ({
          turno: t,
          total_horarios: 0,
        })),
      },
    );

    const emptyStates = fixture.nativeElement.querySelectorAll('sigaas-empty-state');
    expect(emptyStates.length).toBe(2);
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Nenhum evento de auditoria registrado no escopo selecionado.');
  });

  it('deve exibir alerta de erro quando a API retornar falha HTTP', () => {
    seedAuthViaLogin(authService, httpMock, 'admin');
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    httpMock.expectOne((r) => r.url === '/api/v1/campi').flush(mockCampi);
    httpMock
      .expectOne('/api/v1/dashboard/resumo')
      .flush({ detail: 'Falha ao consultar indicadores' }, { status: 500, statusText: 'Error' });
    httpMock.expectOne('/api/v1/dashboard/ocupacao').flush(mockOcupacao);
    httpMock
      .expectOne((r) => r.url === '/api/v1/relatorios/ocupacao-salas')
      .flush(mockOcupacaoSalas);
    httpMock.expectOne((r) => r.url === '/api/v1/usuarios').flush(mockUsuarios);
    fixture.detectChanges();

    const alertEl = fixture.nativeElement.querySelector('.alert-error');
    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent).toContain('Falha ao consultar indicadores');
  });

  it('deve permitir acesso a rota /dashboard para admin, coordenador e secretaria e bloquear professor e aluno', () => {
    const dashboardRoute = routes
      .find((r) => r.path === '')
      ?.children?.find((c) => c.path === 'dashboard');
    const routeSnap = { data: dashboardRoute?.data ?? {} } as unknown as ActivatedRouteSnapshot;
    const stateSnap = { url: '/dashboard' } as RouterStateSnapshot;

    for (const allowedRole of ['admin', 'coordenador', 'secretaria'] as const) {
      seedAuthViaLogin(authService, httpMock, allowedRole);
      expect(TestBed.runInInjectionContext(() => roleGuard(routeSnap, stateSnap))).toBeTrue();
    }

    seedAuthViaLogin(authService, httpMock, 'professor');
    expect(TestBed.runInInjectionContext(() => roleGuard(routeSnap, stateSnap))).toEqual(
      router.createUrlTree(['/professor']),
    );

    seedAuthViaLogin(authService, httpMock, 'aluno');
    expect(TestBed.runInInjectionContext(() => roleGuard(routeSnap, stateSnap))).toEqual(
      router.createUrlTree(['/aluno']),
    );
  });

  it('deve exibir link Dashboard no ShellComponent apenas para admin, coordenador e secretaria', () => {
    const shellFixture = TestBed.createComponent(ShellComponent);

    for (const role of ['admin', 'coordenador', 'secretaria'] as const) {
      seedAuthViaLogin(authService, httpMock, role);
      shellFixture.detectChanges();
      expect(shellFixture.nativeElement.querySelector('.header-nav')?.textContent).toContain(
        'Dashboard',
      );
    }

    for (const role of ['professor', 'aluno'] as const) {
      seedAuthViaLogin(authService, httpMock, role);
      shellFixture.detectChanges();
      expect(shellFixture.nativeElement.querySelector('.header-nav')?.textContent).not.toContain(
        'Dashboard',
      );
    }
  });
});
