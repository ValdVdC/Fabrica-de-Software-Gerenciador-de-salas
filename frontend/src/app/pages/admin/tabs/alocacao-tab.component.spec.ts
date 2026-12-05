import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AdminService } from '../../../services/admin.service';
import {
  AlocacaoItem,
  AlocacaoService,
  MetricasAlocacao,
} from '../../../services/alocacao.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { AlocacaoTabComponent } from './alocacao-tab.component';

describe('AlocacaoTabComponent', () => {
  let fixture: ComponentFixture<AlocacaoTabComponent>;
  let component: AlocacaoTabComponent;
  let alocacaoServiceSpy: jasmine.SpyObj<AlocacaoService>;
  let adminServiceSpy: jasmine.SpyObj<AdminService>;
  let toastSpy: jasmine.SpyObj<ToastService>;

  const mockLoading = signal(false);
  const mockMetricas = signal<MetricasAlocacao | null>(null);
  const mockAlocacoes = signal<AlocacaoItem[]>([]);

  const itemBase: AlocacaoItem = {
    turma_id: 1,
    disciplina_codigo: 'CC101',
    disciplina_nome: 'Algoritmos I',
    sala_id: 10,
    sala_bloco: 'A',
    sala_numero: '101',
    dia_semana: 0,
    hora_inicio: '08:00',
    hora_fim: '10:00',
    score_desperdicio: 5,
  };

  beforeEach(async () => {
    mockLoading.set(false);
    mockMetricas.set(null);
    mockAlocacoes.set([]);

    alocacaoServiceSpy = jasmine.createSpyObj(
      'AlocacaoService',
      ['otimizarAlocacao', 'executarBenchmark', 'limparMensagens'],
      {
        isLoading: mockLoading.asReadonly(),
        errorMessage: signal<string | null>(null).asReadonly(),
        sucessoMessage: signal<string | null>(null).asReadonly(),
        metricas: mockMetricas.asReadonly(),
        alocacoes: mockAlocacoes.asReadonly(),
      },
    );
    adminServiceSpy = jasmine.createSpyObj('AdminService', ['listarSalas']);
    adminServiceSpy.listarSalas.and.returnValue(of([]));
    toastSpy = jasmine.createSpyObj('ToastService', ['sucesso', 'erro']);

    alocacaoServiceSpy.otimizarAlocacao.and.returnValue(
      of({
        sucesso: true,
        mensagem: 'Alocacao concluida.',
        metricas: {
          tempo_sequencial_ms: 18,
          tempo_paralelo_ms: 4.5,
          speedup: 4,
          eficiencia_pct: 100,
          fracao_amdahl: 1,
          threads: 4,
          total_turmas: 10,
          alocadas: 10,
          conflitos: 0,
        },
        alocacoes: [],
      }),
    );

    await TestBed.configureTestingModule({
      imports: [AlocacaoTabComponent],
      providers: [
        { provide: AlocacaoService, useValue: alocacaoServiceSpy },
        { provide: AdminService, useValue: adminServiceSpy },
        { provide: ToastService, useValue: toastSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AlocacaoTabComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('campusId', 2);
    fixture.componentRef.setInput('podeGerenciar', true);
    fixture.componentRef.setInput('isAdmin', true);
    fixture.detectChanges();
  });

  it('deve exibir confirm-dialog quando salvar_no_banco=true e executar direto quando false', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).not.toContain('Sprint 05');
    expect(/[\u{1F300}-\u{1FAFF}]/u.test(el.textContent ?? '')).toBeFalse();

    component.formSalvarNoBanco = true;
    component.solicitarAlocacao();
    fixture.detectChanges();
    expect(component.confirmacaoAberta()).toBeTrue();
    expect(alocacaoServiceSpy.otimizarAlocacao).not.toHaveBeenCalled();

    el.querySelector<HTMLButtonElement>('[data-testid="confirm-dialog-submit"]')?.click();
    fixture.detectChanges();
    expect(alocacaoServiceSpy.otimizarAlocacao).toHaveBeenCalledWith({
      periodo_letivo: '2026.1',
      campus_id: 2,
      max_threads: 4,
      salvar_no_banco: true,
    });
    expect(adminServiceSpy.listarSalas).toHaveBeenCalledWith(2, '', 0, 21);

    alocacaoServiceSpy.otimizarAlocacao.calls.reset();
    component.formSalvarNoBanco = false;
    component.solicitarAlocacao();
    expect(alocacaoServiceSpy.otimizarAlocacao).toHaveBeenCalled();
  });

  it('deve exibir indicador de backend OpenCL com dispositivo e tempos de kernel e transferencia', () => {
    mockMetricas.set({
      tempo_sequencial_ms: 18.5,
      tempo_paralelo_ms: 4.2,
      speedup: 4.4,
      eficiencia_pct: 110,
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
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="alocacao-backend-label"]')?.textContent?.trim()).toBe(
      'Backend: OpenCL (AMD Radeon(TM) Graphics)',
    );
    expect(el.querySelector('[data-testid="alocacao-backend-tempos"]')?.textContent?.trim()).toBe(
      'Kernel: 1.45 ms | Transf.: 0.32 ms',
    );
  });

  it('deve exibir OpenMP (CPU) sem tempos quando ausentes e omitir card sem backend_usado', () => {
    mockMetricas.set({
      tempo_sequencial_ms: 12,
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
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="alocacao-backend-label"]')?.textContent?.trim()).toBe(
      'Backend: OpenMP (CPU)',
    );
    expect(el.querySelector('[data-testid="alocacao-backend-tempos"]')).toBeNull();

    mockMetricas.set({
      tempo_sequencial_ms: 12,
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

  it('deve restringir Benchmark Cientifico a isAdminOnly', () => {
    fixture.componentRef.setInput('isAdmin', false);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="btn-benchmark"]')).toBeNull();
    component.executarBenchmark('medio');
    expect(alocacaoServiceSpy.executarBenchmark).not.toHaveBeenCalled();
  });

  it('deve paginar localmente a cada 25 itens e filtrar somente conflitos', () => {
    const lista: AlocacaoItem[] = Array.from({ length: 30 }, (_, i) => ({
      ...itemBase,
      turma_id: i + 1,
      sala_id: i === 28 ? 0 : 10,
    }));
    mockAlocacoes.set(lista);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('th[scope="col"]').length).toBe(6);
    expect(component.itensPagina().length).toBe(25);
    expect(component.temProxima()).toBeTrue();

    component.irParaPagina(1);
    fixture.detectChanges();
    expect(component.itensPagina().length).toBe(5);
    expect(component.temProxima()).toBeFalse();

    component.aoAlternarFiltroConflitos(true);
    fixture.detectChanges();
    expect(component.itensPagina().length).toBe(1);
    expect(component.itensPagina()[0].turma_id).toBe(29);
  });
});
