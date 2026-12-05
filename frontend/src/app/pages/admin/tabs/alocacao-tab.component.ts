import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { AlocacaoService, MetricasAlocacao } from '../../../services/alocacao.service';
import { ConfirmDialogComponent } from '../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/ui/pagination/pagination.component';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToggleComponent } from '../../../shared/ui/toggle/toggle.component';

// prettier-ignore
const DIAS_SEMANA = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];

@Component({
  selector: 'app-alocacao-tab',
  standalone: true,
  // prettier-ignore
  imports: [FormsModule, ConfirmDialogComponent, EmptyStateComponent, PaginationComponent, StatusBadgeComponent, ToggleComponent],
  // prettier-ignore
  template: `
    @if (podeGerenciar()) {
      <div class="panel-card">
        <h3>Motor de Alocação Paralelo OpenMP / OpenCL</h3>
        <p class="section-desc">Otimização combinatória de salas com heurística Best-Fit, medição científica de Speedup e persistência de horários.</p>
        <div class="form-row alocacao-form-row">
          <div class="form-group"><label class="input-label" for="periodoLetivoInput">Período Letivo</label><input id="periodoLetivoInput" type="text" [(ngModel)]="formPeriodoLetivo" name="periodoLetivo" required placeholder="Ex: 2026.1" class="form-input alocacao-input-periodo" /></div>
          <div class="form-group"><label class="input-label" for="maxThreadsSelect">Threads OpenMP</label><select id="maxThreadsSelect" [(ngModel)]="formMaxThreads" name="maxThreads" class="form-input form-select alocacao-input-threads"><option [ngValue]="1">1 Thread (Seq)</option><option [ngValue]="2">2 Threads</option><option [ngValue]="4">4 Threads</option><option [ngValue]="8">8 Threads</option></select></div>
          <div class="form-group form-check"><sigaas-toggle id="salvarNoBancoToggle" rotulo="Persistir no PostgreSQL" [(ngModel)]="formSalvarNoBanco" name="salvarNoBanco" /></div>
          <button type="button" data-testid="btn-executar-alocacao" (click)="solicitarAlocacao()" [disabled]="alocacaoService.isLoading() || campusId() <= 0" class="btn-primary">{{ alocacaoService.isLoading() ? 'Processando…' : 'Executar Alocação Inteligente' }}</button>
          @if (isAdmin()) { <button type="button" data-testid="btn-benchmark" (click)="executarBenchmark('medio')" [disabled]="alocacaoService.isLoading()" class="btn-secondary">Benchmark Científico</button> }
        </div>
      </div>
    }

    @if (alocacaoService.isLoading()) {
      <div class="panel-card loading-state" role="status">Processando alocação inteligente em C/OpenMP…</div>
    } @else if (!alocacaoService.metricas() && alocacaoService.alocacoes().length === 0) {
      <sigaas-empty-state icone="calendar" titulo="Nenhuma execução registrada" descricao="Configure o período letivo e execute o motor para visualizar métricas de desempenho e alocações." />
    }

    @if (alocacaoService.metricas(); as m) {
      <div class="stats-grid">
        <div class="stat-card"><span class="stat-label">Speedup OpenMP</span><span class="stat-value tabular-nums">{{ (m.speedup || 0).toFixed(2) }}x</span><small>{{ m.threads }} threads utilizadas</small></div>
        <div class="stat-card"><span class="stat-label">Eficiência Computacional</span><span class="stat-value tabular-nums">{{ (m.eficiencia_pct || 0).toFixed(1) }}%</span><small>Speedup / {{ m.threads }} threads</small></div>
        <div class="stat-card"><span class="stat-label">Fração Amdahl (f)</span><span class="stat-value tabular-nums">{{ (m.fracao_amdahl || 0).toFixed(4) }}</span><small>Parâmetro f teórico</small></div>
        <div class="stat-card"><span class="stat-label">Tempos de Execução</span><span class="stat-value stat-value--compact tabular-nums">{{ (m.tempo_paralelo_ms || 0).toFixed(2) }} ms</span><small>Sequencial: {{ (m.tempo_sequencial_ms || 0).toFixed(2) }} ms</small></div>
        <div class="stat-card"><span class="stat-label">Alocações Concluídas</span><span class="stat-value tabular-nums">{{ m.alocadas }}/{{ m.total_turmas }}</span><small>{{ m.conflitos }} turmas sem vaga</small></div>
        @if (m.backend_usado) {
          <div class="stat-card" data-testid="alocacao-backend-card"><span class="stat-label">Backend de Execução</span><span class="stat-value stat-value--backend" data-testid="alocacao-backend-label">Backend: {{ formatarBackendExecucao(m) }}</span>@if ((m.tempo_kernel_ms ?? 0) > 0 || (m.tempo_transferencia_ms ?? 0) > 0) {<small class="tabular-nums" data-testid="alocacao-backend-tempos">Kernel: {{ (m.tempo_kernel_ms || 0).toFixed(2) }} ms | Transf.: {{ (m.tempo_transferencia_ms || 0).toFixed(2) }} ms</small>}</div>
        }
      </div>
    }

    @if (alocacaoService.alocacoes().length > 0) {
      <div class="table-card">
        <div class="admin-toolbar alocacao-table-toolbar"><sigaas-toggle id="filtro-conflitos-alocacao" rotulo="Somente conflitos / sem sala" [ngModel]="somenteConflitos()" (ngModelChange)="aoAlternarFiltroConflitos($event)" name="filtroConflitos" /></div>
        @if (itensPagina().length > 0) {
          <table class="data-table">
            <thead><tr><th scope="col">Turma</th><th scope="col">Disciplina</th><th scope="col">Sala Alocada</th><th scope="col">Dia da Semana</th><th scope="col">Horário</th><th scope="col">Ociosidade</th></tr></thead>
            <tbody>
              @for (item of itensPagina(); track item.turma_id) {
                <tr><td class="tabular-nums font-bold">#{{ item.turma_id }}</td><td>{{ item.disciplina_codigo }} - {{ item.disciplina_nome }}</td><td><sigaas-status-badge [variante]="item.sala_id > 0 ? 'success' : 'danger'" [icone]="item.sala_id > 0 ? 'check' : 'alert'" [texto]="item.sala_id > 0 ? item.sala_bloco + ' - Sala ' + item.sala_numero : 'Sem Sala Disponível'" /></td><td>{{ formatarDiaSemana(item.dia_semana) }}</td><td class="tabular-nums">{{ item.hora_inicio }} - {{ item.hora_fim }}</td><td class="tabular-nums">{{ item.score_desperdicio != null && item.score_desperdicio >= 0 ? item.score_desperdicio + ' vagas' : '-' }}</td></tr>
              }
            </tbody>
          </table>
          <sigaas-pagination [paginaAtual]="paginaAtual()" [pageSize]="pageSize" [temProxima]="temProxima()" [carregando]="alocacaoService.isLoading()" [totalExibido]="itensPagina().length" (paginaAlterada)="irParaPagina($event)" />
        } @else { <sigaas-empty-state icone="search" titulo="Nenhum conflito encontrado" descricao="Todas as turmas filtradas possuem sala alocada nesta execução." /> }
      </div>
    }

    <sigaas-confirm-dialog [aberto]="confirmacaoAberta()" titulo="Confirmar gravação de horários" mensagem="Os horários existentes do período e campus selecionados serão substituídos pela nova alocação." [detalheObjeto]="'Período ' + (formPeriodoLetivo.trim() || '2026.1') + ' • ' + formMaxThreads + ' threads'" rotuloConfirmar="Executar e salvar" variante="warning" [ocupado]="alocacaoService.isLoading()" (confirmado)="confirmarAlocacao()" (cancelado)="confirmacaoAberta.set(false)" />
  `,
})
export class AlocacaoTabComponent {
  readonly alocacaoService = inject(AlocacaoService);
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);

  readonly campusId = input.required<number>();
  readonly podeGerenciar = input<boolean>(false);
  readonly isAdmin = input<boolean>(false);

  readonly pageSize = 25;
  readonly paginaAtual = signal(0);
  readonly somenteConflitos = signal(false);
  readonly confirmacaoAberta = signal(false);

  formPeriodoLetivo = '2026.1';
  formMaxThreads = 4;
  formSalvarNoBanco = true;

  // prettier-ignore
  readonly itensFiltrados = computed(() => this.somenteConflitos() ? this.alocacaoService.alocacoes().filter((a) => a.sala_id <= 0) : this.alocacaoService.alocacoes());
  // prettier-ignore
  readonly itensPagina = computed(() => this.itensFiltrados().slice(this.paginaAtual() * this.pageSize, (this.paginaAtual() + 1) * this.pageSize));
  // prettier-ignore
  readonly temProxima = computed(() => (this.paginaAtual() + 1) * this.pageSize < this.itensFiltrados().length);

  // prettier-ignore
  constructor() { effect(() => { this.alocacaoService.alocacoes(); untracked(() => this.paginaAtual.set(0)); }); }
  // prettier-ignore
  aoAlternarFiltroConflitos(ativo: boolean): void { this.somenteConflitos.set(!!ativo); this.paginaAtual.set(0); }
  // prettier-ignore
  irParaPagina(pagina: number): void { this.paginaAtual.set(Math.max(0, pagina)); }
  // prettier-ignore
  confirmarAlocacao(): void { this.confirmacaoAberta.set(false); this.executarAlocacao(); }

  // prettier-ignore
  solicitarAlocacao(): void {
    if (!this.podeGerenciar() || this.campusId() <= 0 || this.alocacaoService.isLoading()) return;
    if (this.formSalvarNoBanco) { this.confirmacaoAberta.set(true); return; }
    this.executarAlocacao();
  }

  // prettier-ignore
  executarAlocacao(): void {
    const cid = this.campusId();
    if (!this.podeGerenciar() || cid <= 0 || this.alocacaoService.isLoading()) return;
    const salvar = this.formSalvarNoBanco;
    this.alocacaoService.otimizarAlocacao({ periodo_letivo: this.formPeriodoLetivo.trim() || '2026.1', campus_id: cid, max_threads: Number(this.formMaxThreads) || 4, salvar_no_banco: salvar }).subscribe({
      next: (res) => { this.toast.sucesso(res.mensagem || 'Alocação executada com sucesso.'); if (salvar) this.adminService.listarSalas(cid, '', 0, 21).subscribe({ error: () => {} }); },
      error: () => this.toast.erro(this.alocacaoService.errorMessage() || 'Erro ao executar alocação.'),
    });
  }

  // prettier-ignore
  executarBenchmark(cenario: 'pequeno' | 'medio' | 'stress' = 'medio'): void {
    if (!this.isAdmin() || this.alocacaoService.isLoading()) return;
    this.alocacaoService.executarBenchmark({ cenario, threads: Number(this.formMaxThreads) || 4 }).subscribe({
      next: () => this.toast.sucesso(`Benchmark '${cenario}' concluído com sucesso.`),
      error: () => this.toast.erro(this.alocacaoService.errorMessage() || 'Erro ao executar benchmark.'),
    });
  }

  // prettier-ignore
  formatarBackendExecucao(m: MetricasAlocacao): string {
    const backend = (m.backend_usado || '').trim().toLowerCase();
    if (backend === 'opencl') { const d = m.dispositivo_opencl?.trim(); return d ? `OpenCL (${d})` : 'OpenCL (GPU)'; }
    if (backend === 'openmp') return 'OpenMP (CPU)';
    if (backend === 'cpu_sequencial') return 'CPU Sequencial';
    return m.backend_usado?.trim() || 'OpenMP (CPU)';
  }

  // prettier-ignore
  formatarDiaSemana(dia: number | null | undefined): string { return dia === null || dia === undefined ? 'Dia a definir' : (DIAS_SEMANA[dia] ?? `Dia ${dia}`); }
}
