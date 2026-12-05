import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { IaService, SugestaoRemanejamento } from '../../../services/ia.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { RemanejamentoTabComponent } from './remanejamento-tab.component';

describe('RemanejamentoTabComponent', () => {
  let fixture: ComponentFixture<RemanejamentoTabComponent>;
  let component: RemanejamentoTabComponent;
  let iaServiceSpy: jasmine.SpyObj<IaService>;
  let toastSpy: jasmine.SpyObj<ToastService>;
  const mockSugestoes = signal<SugestaoRemanejamento[]>([]);
  const mockLoading = signal(false);

  const sugestaoBase: SugestaoRemanejamento = {
    id: 1,
    horario_id: 10,
    sala_atual_id: 101,
    sala_sugerida_id: 204,
    motivo: 'Alto absenteísmo previsto',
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

  beforeEach(async () => {
    mockSugestoes.set([sugestaoBase]);
    mockLoading.set(false);
    iaServiceSpy = jasmine.createSpyObj(
      'IaService',
      ['obterSugestoes', 'aprovarSugestao', 'rejeitarSugestao', 'dispararAnalise', 'definirErro'],
      {
        sugestoes: mockSugestoes.asReadonly(),
        isLoading: mockLoading.asReadonly(),
        errorMessage: signal<string | null>(null).asReadonly(),
        sucessoMessage: signal<string | null>(null).asReadonly(),
      },
    );
    iaServiceSpy.obterSugestoes.and.returnValue(of([sugestaoBase]));
    iaServiceSpy.aprovarSugestao.and.returnValue(of({ ...sugestaoBase, status: 'aprovado' }));
    iaServiceSpy.rejeitarSugestao.and.returnValue(of({ ...sugestaoBase, status: 'rejeitado' }));
    iaServiceSpy.dispararAnalise.and.returnValue(
      of({
        total_turmas_analisadas: 10,
        total_sugestoes_geradas: 1,
        sugestoes: [sugestaoBase],
        tempo_processamento_ms: 40,
      }),
    );
    toastSpy = jasmine.createSpyObj('ToastService', ['sucesso', 'erro']);

    await TestBed.configureTestingModule({
      imports: [RemanejamentoTabComponent],
      providers: [
        { provide: IaService, useValue: iaServiceSpy },
        { provide: ToastService, useValue: toastSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RemanejamentoTabComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('campusId', 2);
    fixture.componentRef.setInput('podeGerenciar', true);
    fixture.detectChanges();
  });

  it('deve carregar sugestoes com limit+1 (21), usar sigaas-textarea e remover jargoes internos', () => {
    expect(iaServiceSpy.obterSugestoes).toHaveBeenCalledWith('pendente', 2, 0, 21);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('sigaas-textarea')).not.toBeNull();
    expect(el.textContent).not.toContain('Human-in-the-Loop');
    expect(el.textContent).not.toContain('Sprint 05');
    expect(/[\u{1F300}-\u{1FAFF}]/u.test(el.textContent ?? '')).toBeFalse();
  });

  it('deve exigir confirm-dialog antes de aprovar ou rejeitar sugestao', () => {
    const el: HTMLElement = fixture.nativeElement;
    component.justificativas[1] = 'Aprovada pela coordenação';
    component.solicitarAprovacao(sugestaoBase);
    fixture.detectChanges();

    expect(iaServiceSpy.aprovarSugestao).not.toHaveBeenCalled();
    el.querySelector<HTMLButtonElement>('[data-testid="confirm-dialog-submit"]')?.click();
    fixture.detectChanges();
    expect(iaServiceSpy.aprovarSugestao).toHaveBeenCalledWith(1, 'Aprovada pela coordenação');

    iaServiceSpy.rejeitarSugestao.calls.reset();
    component.justificativas[1] = '   ';
    component.solicitarRejeicao(sugestaoBase);
    expect(iaServiceSpy.definirErro).toHaveBeenCalled();
    expect(component.decisaoPendente()).toBeNull();

    component.justificativas[1] = 'Requer laboratório';
    component.solicitarRejeicao(sugestaoBase);
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('[data-testid="confirm-dialog-submit"]')?.click();
    expect(iaServiceSpy.rejeitarSugestao).toHaveBeenCalledWith(1, 'Requer laboratório');
  });

  it('deve aplicar paginacao limit+1 habilitando Proxima apenas com 21 registros', () => {
    const vinte = Array.from({ length: 20 }, (_, i) => ({ ...sugestaoBase, id: i + 1 }));
    mockSugestoes.set(vinte);
    fixture.detectChanges();
    expect(component.paginado().itens.length).toBe(20);
    expect(component.paginado().temProxima).toBeFalse();

    mockSugestoes.set([...vinte, { ...sugestaoBase, id: 21 }]);
    fixture.detectChanges();
    expect(component.paginado().itens.length).toBe(20);
    expect(component.paginado().temProxima).toBeTrue();

    component.irParaPagina(1);
    expect(iaServiceSpy.obterSugestoes).toHaveBeenCalledWith('pendente', 2, 20, 21);
  });
});
