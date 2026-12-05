import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { AlocacaoService, MetricasAlocacao } from '../../services/alocacao.service';
import { CampusService } from '../../services/campus.service';
import { IaService, SugestaoRemanejamento } from '../../services/ia.service';
import { SelectComponent, SelectOption } from '../../shared/ui/select/select.component';
import { EquipamentosTabComponent } from './tabs/equipamentos-tab.component';
import { SalasTabComponent } from './tabs/salas-tab.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, SelectComponent, SalasTabComponent, EquipamentosTabComponent],
  // prettier-ignore
  template: `
    <div class="admin-container">
      <header class="admin-header admin-header-row">
        <div><h2>Gestão de Infraestrutura e Espaços</h2><p>Painel operacional de salas acadêmicas, recursos materiais e alocação com IA.</p></div>
        @if (isAdmin() && campiOpcoes().length > 0) {
          <div class="admin-campus-picker"><sigaas-select id="admin-campus-select" rotulo="Campus ativo" placeholder="Selecione o campus…" [opcoes]="campiOpcoes()" [pesquisavel]="true" [ngModel]="campusId()" (ngModelChange)="aoTrocarCampus($event)" name="adminCampus" /></div>
        }
      </header>

      <nav class="tabs-nav" aria-label="Abas">
        <button type="button" [class.active]="abaAtiva() === 'salas'" (click)="selecionarAba('salas')">Salas &amp; Espaços</button>
        <button type="button" [class.active]="abaAtiva() === 'equipamentos'" (click)="selecionarAba('equipamentos')">Equipamentos</button>
        <button type="button" [class.active]="abaAtiva() === 'alocacao'" (click)="selecionarAba('alocacao')">Alocação Inteligente</button>
        <button type="button" [class.active]="abaAtiva() === 'remanejamento'" (click)="selecionarAba('remanejamento')">
          Remanejamento IA
          @if (sugestoesPendentesCount() > 0) {
            <span class="tab-badge" data-testid="remanejamento-badge">{{ sugestoesPendentesCount() }}</span>
          }
        </button>
        <button type="button" [class.active]="abaAtiva() === 'resumo'" (click)="selecionarAba('resumo')">Resumo &amp; Métricas</button>
      </nav>

      @if (campusId() <= 0) { <div class="alert alert-error">Campus não identificado para o usuário autenticado.</div> }
      @if (adminService.errorMessage()) { <div class="alert alert-error">{{ adminService.errorMessage() }}</div> }
      @if (alocacaoService.errorMessage()) { <div class="alert alert-error">{{ alocacaoService.errorMessage() }}</div> }
      @if (iaService.errorMessage()) { <div class="alert alert-error">{{ iaService.errorMessage() }}</div> }
      @if (alocacaoService.sucessoMessage()) { <div class="alert alert-success">{{ alocacaoService.sucessoMessage() }}</div> }
      @if (iaService.sucessoMessage()) { <div class="alert alert-success">{{ iaService.sucessoMessage() }}</div> }

      @if (abaAtiva() === 'salas') {
        <app-salas-tab [campusId]="campusId()" [podeGerenciar]="podeGerenciar()" [isAdmin]="isAdmin()" />
      }

      @if (abaAtiva() === 'equipamentos') {
        <app-equipamentos-tab [podeGerenciar]="podeGerenciar()" />
      }

      @if (abaAtiva() === 'alocacao') {
        @if (podeGerenciar()) {
        <div class="panel-card">
          <h3>Motor de Alocacao Paralelo OpenMP (Sprint 05)</h3>
          <p class="section-desc">Otimizacao combinatoria de salas com heuristica Best-Fit, medicao cientifica de Speedup e persistencia de horarios.</p>
          <div class="form-row" style="margin-top: 0.85rem; align-items: flex-end;">
            <div class="form-group">
              <label class="input-label" for="periodoLetivoInput">Periodo Letivo</label>
              <input id="periodoLetivoInput" type="text" [(ngModel)]="formPeriodoLetivo" name="periodoLetivo" required placeholder="Ex: 2026.1" class="form-input" style="max-width: 130px;" />
            </div>
            <div class="form-group">
              <label class="input-label" for="maxThreadsSelect">Threads OpenMP</label>
              <select id="maxThreadsSelect" [(ngModel)]="formMaxThreads" name="maxThreads" class="form-input form-select" style="max-width: 140px;">
                <option [ngValue]="1">1 Thread (Seq)</option>
                <option [ngValue]="2">2 Threads</option>
                <option [ngValue]="4">4 Threads</option>
                <option [ngValue]="8">8 Threads</option>
              </select>
            </div>
            <div class="form-group form-check">
              <label class="check-label">
                <input type="checkbox" [(ngModel)]="formSalvarNoBanco" name="salvarNoBanco" />
                Persistir no PostgreSQL
              </label>
            </div>
            <button type="button" (click)="executarAlocacao()" [disabled]="alocacaoService.isLoading() || campusId() <= 0" class="btn-primary">
              {{ alocacaoService.isLoading() ? 'Processando...' : 'Executar Alocacao Inteligente' }}
            </button>
            @if (isAdmin()) {
            <button type="button" (click)="executarBenchmark('medio')" [disabled]="alocacaoService.isLoading()" class="btn-secondary">
              Benchmark Cientifico
            </button>
            }
          </div>
        </div>
        }

        @if (alocacaoService.isLoading()) {
          <div class="panel-card loading-state" role="status">Processando alocacao inteligente em C/OpenMP...</div>
        } @else if (!alocacaoService.metricas() && alocacaoService.alocacoes().length === 0) {
          <div class="panel-card empty-msg">Nenhuma execucao de alocacao ou benchmark registrada nesta sessao.</div>
        }

        @if (alocacaoService.metricas(); as m) {
          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-label">Speedup OpenMP</span>
              <span class="stat-value tabular-nums">{{ (m.speedup || 0).toFixed(2) }}x</span>
              <small>{{ m.threads }} threads utilizadas</small>
            </div>
            <div class="stat-card">
              <span class="stat-label">Eficiencia Computacional</span>
              <span class="stat-value tabular-nums">{{ (m.eficiencia_pct || 0).toFixed(1) }}%</span>
              <small>Speedup / {{ m.threads }} threads</small>
            </div>
            <div class="stat-card">
              <span class="stat-label">Fracao Amdahl (f)</span>
              <span class="stat-value tabular-nums">{{ (m.fracao_amdahl || 0).toFixed(4) }}</span>
              <small>Parametro f teorico</small>
            </div>
            <div class="stat-card">
              <span class="stat-label">Tempos de Execucao</span>
              <span class="stat-value tabular-nums" style="font-size: 1.25rem;">{{ (m.tempo_paralelo_ms || 0).toFixed(2) }} ms</span>
              <small>Sequencial: {{ (m.tempo_sequencial_ms || 0).toFixed(2) }} ms</small>
            </div>
            <div class="stat-card">
              <span class="stat-label">Alocacoes Concluidas</span>
              <span class="stat-value tabular-nums">{{ m.alocadas }}/{{ m.total_turmas }}</span>
              <small>{{ m.conflitos }} turmas sem vaga</small>
            </div>
            @if (m.backend_usado) {
              <div class="stat-card" data-testid="alocacao-backend-card">
                <span class="stat-label">Backend de Execucao</span>
                <span class="stat-value" style="font-size: 1rem;" data-testid="alocacao-backend-label">Backend: {{ formatarBackendExecucao(m) }}</span>
                @if ((m.tempo_kernel_ms ?? 0) > 0 || (m.tempo_transferencia_ms ?? 0) > 0) {
                  <small class="tabular-nums" data-testid="alocacao-backend-tempos">Kernel: {{ (m.tempo_kernel_ms || 0).toFixed(2) }} ms | Transf.: {{ (m.tempo_transferencia_ms || 0).toFixed(2) }} ms</small>
                }
              </div>
            }
          </div>
        }

        @if (alocacaoService.alocacoes().length > 0) {
        <div class="table-card">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Turma</th>
                  <th>Disciplina</th>
                  <th>Sala Alocada</th>
                  <th>Dia da Semana</th>
                  <th>Horario</th>
                  <th>Ociosidade</th>
                </tr>
              </thead>
              <tbody>
                @for (item of alocacaoService.alocacoes(); track item.turma_id) {
                  <tr>
                    <td class="tabular-nums font-bold">#{{ item.turma_id }}</td>
                    <td>{{ item.disciplina_codigo }} - {{ item.disciplina_nome }}</td>
                    <td>
                      <span class="badge" [class.badge-success]="item.sala_id > 0" [class.badge-danger]="item.sala_id <= 0">
                        {{ item.sala_id > 0 ? (item.sala_bloco + ' - Sala ' + item.sala_numero) : 'Sem Sala Disponivel' }}
                      </span>
                    </td>
                    <td>{{ formatarDiaSemana(item.dia_semana) }}</td>
                    <td class="tabular-nums">{{ item.hora_inicio }} - {{ item.hora_fim }}</td>
                    <td class="tabular-nums">{{ item.score_desperdicio !== undefined && item.score_desperdicio >= 0 ? (item.score_desperdicio + ' vagas') : '-' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }

      @if (abaAtiva() === 'remanejamento') {
        <div class="panel-card remanejamento-hero">
          <div class="remanejamento-toolbar">
            <div class="toolbar-title-group">
              <h3>Remanejamento Inteligente de Salas</h3>
              <p class="section-desc">Identificacao automatica de ociosidade por absenteismo discente com proposta de realocacao para salas menores com liberacao de espaco fisico (Human-in-the-Loop).</p>
            </div>
            <div class="toolbar-actions">
              <select [(ngModel)]="filtroStatusRemanejamento" (change)="carregarSugestoes()" class="form-input form-select" style="max-width: 140px;">
                <option value="pendente">Pendentes</option>
                <option value="aprovado">Aprovadas</option>
                <option value="rejeitado">Rejeitadas</option>
                <option value="">Todas</option>
              </select>
              @if (podeGerenciar()) {
              <button type="button" (click)="executarAnaliseIA()" [disabled]="iaService.isLoading() || campusId() <= 0" class="btn-secondary">
                {{ iaService.isLoading() ? 'Processando...' : 'Executar Analise IA' }}
              </button>
              }
              <button type="button" (click)="carregarSugestoes()" [disabled]="iaService.isLoading()" class="btn-secondary">
                Atualizar Lista
              </button>
            </div>
          </div>

          @if (iaService.sugestoes().length > 0) {
            <div class="remanejamento-kpis">
              <div class="kpi-card">
                <span class="kpi-val tabular-nums">{{ sugestoesPendentesCount() }}</span>
                <span class="kpi-label">Sugestoes Pendentes</span>
              </div>
              <div class="kpi-card">
                <span class="kpi-val tabular-nums">{{ riscoMedioAbsenteismo() }}%</span>
                <span class="kpi-label">Risco Medio de Ausencia</span>
              </div>
              <div class="kpi-card">
                <span class="kpi-val kpi-val-green tabular-nums">+{{ totalVagasOtimizadas() }} vagas</span>
                <span class="kpi-label">Potencial de Vagas Liberadas</span>
              </div>
            </div>
          }
        </div>

        <div class="sugestoes-grid">
          @for (sug of iaService.sugestoes(); track sug.id) {
            <div class="sugestao-card" [class.card-pendente]="sug.status === 'pendente'" [class.card-aprovado]="sug.status === 'aprovado'" [class.card-rejeitado]="sug.status === 'rejeitado'">
              <div class="sugestao-header">
                <div class="header-main">
                  <span class="code-badge">{{ sug.disciplina_codigo }}</span>
                  <strong class="discipline-title">{{ sug.disciplina_nome || 'Turma Sem Nome' }}</strong>
                  <span class="meta-pill">Turma #{{ sug.turma_id }}</span>
                </div>
                <div class="badges-row">
                  <span class="badge badge-pending">
                    {{ ((sug.prob_ausencia || 0) * 100).toFixed(0) }}% risco absenteismo
                  </span>
                  <span class="badge" [class.badge-pending]="sug.status === 'pendente'" [class.badge-success]="sug.status === 'aprovado'" [class.badge-danger]="sug.status === 'rejeitado'">
                    {{ sug.status }}
                  </span>
                </div>
              </div>

              <div class="sugestao-schedule-bar">
                <div class="schedule-item">
                  <span class="schedule-label">Horario:</span>
                  <span class="schedule-val font-semibold">
                    {{ formatarDiaSemana(sug.dia_semana) }}, {{ sug.hora_inicio || '--:--' }} - {{ sug.hora_fim || '--:--' }}
                  </span>
                </div>
                <div class="schedule-item">
                  <span class="schedule-label">Motivo IA:</span>
                  <span class="schedule-val">
                    {{ sug.motivo }}
                  </span>
                </div>
              </div>

              <div class="comparativo-grid">
                <div class="comparativo-box current-box">
                  <div class="comp-header">
                    <span class="comp-label">Sala Atual (Alocada)</span>
                  </div>
                  <strong class="comp-title">{{ sug.sala_atual_bloco }} - Sala {{ sug.sala_atual_numero }}</strong>
                  <small class="tabular-nums comp-detail">Capacidade Instalada: <strong>{{ sug.sala_atual_capacidade }}</strong> postos</small>
                </div>
                <div class="comparativo-box destaque-box">
                  <div class="comp-header">
                    <span class="comp-label label-destaque">Sala Recomendada (IA)</span>
                  </div>
                  <strong class="comp-title title-destaque">{{ sug.sala_sugerida_bloco }} - Sala {{ sug.sala_sugerida_numero }}</strong>
                  <small class="tabular-nums comp-detail">Capacidade Adequada: <strong>{{ sug.sala_sugerida_capacidade }}</strong> postos</small>
                </div>
                <div class="comparativo-box economia-box">
                  <div class="comp-header">
                    <span class="comp-label label-economia">Otimizacao de Espaco</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
                  </div>
                  <strong class="comp-title title-economia tabular-nums">+{{ calcularEconomiaVagas(sug) }} vagas</strong>
                  <small class="comp-detail detail-sub">Liberadas para alocacao no campus</small>
                </div>
              </div>

              @if (sug.status === 'pendente' && podeGerenciar()) {
                <div class="sugestao-decisao">
                  <div class="input-container">
                    <label class="decision-label" [for]="'justificativa-' + sug.id">Parecer da Gestao Academica (Aprovacao Humana):</label>
                    <input [id]="'justificativa-' + sug.id" type="text" [(ngModel)]="justificativas[sug.id]" placeholder="Justificativa da decisao (obrigatoria em caso de rejeicao)..." class="form-input decision-input" maxlength="500" [disabled]="iaService.isLoading()" />
                  </div>
                  <div class="sugestao-actions">
                    <button type="button" class="btn-primary" (click)="aprovarSugestao(sug)" [disabled]="iaService.isLoading()">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      Aprovar Troca
                    </button>
                    <button type="button" class="btn-outline-danger" (click)="rejeitarSugestao(sug)" [disabled]="iaService.isLoading() || !justificativas[sug.id]?.trim()">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      Rejeitar
                    </button>
                  </div>
                </div>
              } @else if (sug.status !== 'pendente') {
                <div class="sugestao-finalizada">
                  <span class="finalized-label">Decisao homologada por gestor academico:</span>
                  <span class="finalized-text">Justificativa: {{ sug.justificativa || 'Nenhuma informada.' }}</span>
                </div>
              }
            </div>
          } @empty {
            <div class="panel-card empty-msg">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              <p class="empty-title">Nenhuma sugestao de remanejamento encontrada com o filtro selecionado.</p>
              <p class="empty-desc">Utilize o botao 'Executar Analise IA' acima para rodar a predicao sobre as turmas do periodo letivo ativo ou altere o filtro de status.</p>
            </div>
          }
        </div>
      }

      @if (abaAtiva() === 'resumo') {
        <div class="stats-grid">
          <div class="stat-card"><span class="stat-label">Total de Salas</span><span class="stat-value tabular-nums">{{ totalSalas() }}</span><small>Espacos fisicos ativos</small></div>
          <div class="stat-card"><span class="stat-label">Capacidade Instalada</span><span class="stat-value tabular-nums">{{ capacidadeTotal() }}</span><small>Postos academicos</small></div>
          <div class="stat-card"><span class="stat-label">Itens no Catalogo</span><span class="stat-value tabular-nums">{{ totalEquipamentos() }}</span><small>Equipamentos cadastrados</small></div>
          <div class="stat-card"><span class="stat-label">Speedup Motor C</span><span class="stat-value tabular-nums">{{ (alocacaoService.metricas()?.speedup || 0).toFixed(2) }}x</span><small>{{ alocacaoService.metricas()?.alocadas ?? 0 }}/{{ alocacaoService.metricas()?.total_turmas ?? 0 }} turmas alocadas</small></div>
          <div class="stat-card"><span class="stat-label">Sugestoes Pendentes IA</span><span class="stat-value tabular-nums">{{ sugestoesPendentesCount() }}</span><small>Risco medio: {{ riscoMedioAbsenteismo() }}%</small></div>
          <div class="stat-card"><span class="stat-label">Vagas Otimizadas IA</span><span class="stat-value tabular-nums">+{{ totalVagasOtimizadas() }}</span><small>Potencial de liberacao</small></div>
        </div>
      }
    </div>
  `,
  styles: [],
})
export class AdminComponent implements OnInit {
  readonly adminService = inject(AdminService);
  readonly authService = inject(AuthService);
  readonly alocacaoService = inject(AlocacaoService);
  readonly campusService = inject(CampusService);
  readonly iaService = inject(IaService);

  readonly abaAtiva = signal<'salas' | 'equipamentos' | 'alocacao' | 'remanejamento' | 'resumo'>(
    'salas',
  );
  readonly podeGerenciar = computed(() => this.authService.canManageCampus());
  readonly isAdmin = computed(() => this.authService.isAdminOnly());
  readonly campusId = signal(0);
  readonly campiOpcoes = computed<SelectOption<number>[]>(() =>
    this.campusService.campi().map((c) => ({ valor: c.id, rotulo: `${c.nome} (${c.cidade})` })),
  );

  // Formulario da aba de Alocacao Inteligente
  formPeriodoLetivo = '2026.1';
  formMaxThreads = 4;
  formSalvarNoBanco = true;

  // Formulario e estado da aba de Remanejamento IA
  filtroStatusRemanejamento = 'pendente';
  justificativas: Record<number, string> = {};

  readonly totalSalas = computed(() => this.adminService.salas().length);
  readonly capacidadeTotal = computed(() =>
    this.adminService.salas().reduce((acc, s) => acc + s.capacidade, 0),
  );
  readonly totalEquipamentos = computed(() => this.adminService.equipamentos().length);

  readonly sugestoesPendentesCount = computed(
    () => this.iaService.sugestoes().filter((s) => s.status === 'pendente').length,
  );
  readonly riscoMedioAbsenteismo = computed(() => {
    const list = this.iaService.sugestoes();
    if (list.length === 0) return 0;
    const soma = list.reduce((acc, s) => acc + (s.prob_ausencia || 0), 0);
    return Math.round((soma / list.length) * 100);
  });
  readonly totalVagasOtimizadas = computed(() => {
    return this.iaService
      .sugestoes()
      .filter((s) => s.status !== 'rejeitado')
      .reduce((acc, s) => acc + this.calcularEconomiaVagas(s), 0);
  });

  // prettier-ignore
  ngOnInit(): void {
    const user = this.authService.currentUser();
    const initialCampus = user?.campus_id && user.campus_id > 0 ? user.campus_id : 0;
    this.campusId.set(initialCampus);
    if (this.isAdmin()) this.campusService.listarCampi().subscribe({ next: (c) => { if (this.campusId() <= 0 && c.length > 0) this.aoTrocarCampus(c[0].id); }, error: () => {} });
    if (initialCampus > 0) this.iaService.obterSugestoes('pendente', initialCampus).subscribe({ error: () => {} });
  }

  aoTrocarCampus(novoCampusId: number | null): void {
    if (!novoCampusId || novoCampusId <= 0) return;
    this.campusId.set(novoCampusId);
    this.carregarSugestoes();
  }

  selecionarAba(aba: 'salas' | 'equipamentos' | 'alocacao' | 'remanejamento' | 'resumo'): void {
    this.abaAtiva.set(aba);
    this.iaService.limparMensagens();
    this.alocacaoService.limparMensagens();
    if (aba === 'remanejamento' && this.campusId() > 0 && this.iaService.sugestoes().length === 0) {
      this.carregarSugestoes();
    }
  }

  carregarSugestoes(): void {
    const statusFiltro = this.filtroStatusRemanejamento || undefined;
    const campus = this.campusId() > 0 ? this.campusId() : undefined;
    this.iaService.obterSugestoes(statusFiltro, campus).subscribe({ error: () => {} });
  }

  executarAnaliseIA(): void {
    if (!this.podeGerenciar() || this.campusId() <= 0 || this.iaService.isLoading()) return;
    this.iaService.dispararAnalise(this.campusId(), this.formPeriodoLetivo, 0.4).subscribe({
      next: () => {
        this.filtroStatusRemanejamento = 'pendente';
        this.carregarSugestoes();
      },
      error: () => {},
    });
  }

  aprovarSugestao(sug: SugestaoRemanejamento): void {
    if (!this.podeGerenciar() || this.iaService.isLoading()) return;
    const just = this.justificativas[sug.id];
    this.iaService.aprovarSugestao(sug.id, just).subscribe({
      next: () => {
        delete this.justificativas[sug.id];
      },
      error: () => {},
    });
  }

  rejeitarSugestao(sug: SugestaoRemanejamento): void {
    if (!this.podeGerenciar() || this.iaService.isLoading()) return;
    const just = this.justificativas[sug.id]?.trim();
    if (!just) {
      this.iaService.definirErro('Justificativa e obrigatoria para rejeitar a sugestao.');
      return;
    }
    this.iaService.rejeitarSugestao(sug.id, just).subscribe({
      next: () => {
        delete this.justificativas[sug.id];
      },
      error: () => {},
    });
  }

  calcularEconomiaVagas(sug: SugestaoRemanejamento): number {
    const atual = sug.sala_atual_capacidade || 0;
    const sugerida = sug.sala_sugerida_capacidade || 0;
    return Math.max(0, atual - sugerida);
  }

  formatarBackendExecucao(m: MetricasAlocacao): string {
    const backend = (m.backend_usado || '').trim().toLowerCase();
    if (backend === 'opencl') {
      const dispositivo = m.dispositivo_opencl?.trim();
      return dispositivo ? `OpenCL (${dispositivo})` : 'OpenCL (GPU)';
    }
    if (backend === 'openmp') {
      return 'OpenMP (CPU)';
    }
    if (backend === 'cpu_sequencial') {
      return 'CPU Sequencial';
    }
    return m.backend_usado?.trim() || 'OpenMP (CPU)';
  }

  formatarDiaSemana(dia: number | null | undefined): string {
    if (dia === null || dia === undefined) {
      return 'Dia a definir';
    }
    const dias = [
      'Segunda-feira',
      'Terca-feira',
      'Quarta-feira',
      'Quinta-feira',
      'Sexta-feira',
      'Sabado',
      'Domingo',
    ];
    return dias[dia] ?? `Dia ${dia}`;
  }

  executarAlocacao(): void {
    const cid = this.campusId();
    if (!this.podeGerenciar() || cid <= 0 || this.alocacaoService.isLoading()) return;
    this.alocacaoService
      .otimizarAlocacao({
        periodo_letivo: this.formPeriodoLetivo.trim() || '2026.1',
        campus_id: cid,
        max_threads: Number(this.formMaxThreads) || 4,
        salvar_no_banco: this.formSalvarNoBanco,
      })
      .subscribe({
        next: () => {
          if (this.formSalvarNoBanco) {
            this.adminService.listarSalas(cid, '', 0, 21).subscribe({ error: () => {} });
          }
        },
        error: () => {},
      });
  }

  executarBenchmark(cenario: string = 'medio'): void {
    if (!this.isAdmin() || this.alocacaoService.isLoading()) return;
    this.alocacaoService
      .executarBenchmark({
        cenario,
        threads: Number(this.formMaxThreads) || 4,
      })
      .subscribe({ error: () => {} });
  }
}
