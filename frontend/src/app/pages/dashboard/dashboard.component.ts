import { Component, DestroyRef, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import {
  ArrowRight,
  Building2,
  Calendar,
  Layers,
  LucideAngularModule,
  RefreshCw,
  TrendingUp,
} from 'lucide-angular';
import { DashboardService, TipoEventoLogType } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';
import { CampusService } from '../../services/campus.service';
import { RelatorioService } from '../../services/relatorio.service';
import { AdminService } from '../../services/admin.service';
import { SelectComponent, SelectOption } from '../../shared/ui/select/select.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';

export interface ItemGraficoBarra {
  chave: string | number;
  rotulo: string;
  total: number;
  percentual: number;
}

// prettier-ignore
const DIAS_ISO_8601 = [
  { chave: 0, rotulo: 'Segunda-feira' }, { chave: 1, rotulo: 'Terça-feira' }, { chave: 2, rotulo: 'Quarta-feira' },
  { chave: 3, rotulo: 'Quinta-feira' }, { chave: 4, rotulo: 'Sexta-feira' }, { chave: 5, rotulo: 'Sábado' }, { chave: 6, rotulo: 'Domingo' },
];

// prettier-ignore
const TURNOS_PADRAO = [
  { chave: 'matutino', rotulo: 'Matutino' }, { chave: 'vespertino', rotulo: 'Vespertino' },
  { chave: 'noturno', rotulo: 'Noturno' }, { chave: 'integral', rotulo: 'Integral' },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    RouterLink,
    LucideAngularModule,
    SelectComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  // prettier-ignore
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <div>
          <h1>Painel Consolidado de Indicadores</h1>
          <p class="section-desc">Monitoramento institucional de salas, ocupação semanal, remanejamentos e auditoria.</p>
        </div>
        <div class="dashboard-actions">
          @if (isAdmin()) {
            <div class="dashboard-campus-select">
              <sigaas-select id="filtro-campus" rotulo="Escopo de campus" placeholder="Todos os campi" [opcoes]="opcoesCampus()" [pesquisavel]="true" [ngModel]="campusFiltro()" (ngModelChange)="selecionarCampus($event)" />
            </div>
          }
          <button type="button" class="btn-secondary dashboard-refresh-btn" (click)="atualizar()" [disabled]="carregando()">
            <lucide-angular [img]="icons.refresh" [size]="16" [strokeWidth]="2" [class.is-spinning]="carregando()" aria-hidden="true" />
            <span>{{ carregando() ? 'Atualizando…' : 'Atualizar' }}</span>
          </button>
        </div>
      </header>

      @if (erroGeral(); as erro) {
        <div class="alert alert-error" role="alert" aria-live="polite">{{ erro }}</div>
      }

      @if (carregando()) {
        <section class="kpi-grid" aria-label="Carregando indicadores" aria-busy="true">
          @for (item of [1, 2, 3, 4]; track item) {
            <div class="panel-card skeleton-kpi-card"><span class="skeleton-line skeleton-sm"></span><span class="skeleton-line skeleton-lg"></span><span class="skeleton-line skeleton-md"></span></div>
          }
        </section>
      } @else if (dashboardService.resumo(); as dados) {
        <section class="kpi-grid" aria-label="Indicadores Principais">
          @for (card of kpiCards(); track card.rotulo) {
            <article class="panel-card kpi-card">
              <div class="kpi-card-top"><span class="kpi-label">{{ card.rotulo }}</span><lucide-angular [img]="card.icone" [size]="18" aria-hidden="true" /></div>
              <strong class="kpi-value tabular-nums" [class.kpi-val-green]="card.destaque">{{ card.valor }}</strong>
              <div class="kpi-card-meta">
                @if (card.subtitulo) { <span class="kpi-sublabel tabular-nums">{{ card.subtitulo }}</span> }
                <a [routerLink]="card.rota" class="dashboard-link"><span>{{ card.linkTexto }}</span><lucide-angular [img]="icons.arrowRight" [size]="14" aria-hidden="true" /></a>
              </div>
            </article>
          }
        </section>

        <section class="panel-card sugestoes-summary" aria-label="Resumo de Sugestões">
          <div class="sugestoes-summary-header">
            <h2>Sugestões de Remanejamento</h2>
            <a routerLink="/admin" class="dashboard-link"><span>Revisar sugestões</span><lucide-angular [img]="icons.arrowRight" [size]="14" aria-hidden="true" /></a>
          </div>
          <div class="status-badges-row tabular-nums">
            <sigaas-status-badge variante="warning" icone="clock" [texto]="'Pendentes: ' + dados.sugestoes.pendente" />
            <sigaas-status-badge variante="success" icone="check" [texto]="'Aprovadas: ' + dados.sugestoes.aprovado" />
            <sigaas-status-badge variante="danger" icone="alert" [texto]="'Rejeitadas: ' + dados.sugestoes.rejeitado" />
            <sigaas-status-badge variante="neutral" icone="sparkles" [texto]="'Total: ' + dados.sugestoes.total" />
          </div>
        </section>
      }

      @if (!carregando()) {
        @if (semHorariosAlocados()) {
          <section class="panel-card" aria-label="Gráficos de Ocupação">
            <sigaas-empty-state icone="calendar" titulo="Nenhum horário alocado" descricao="Execute o motor de alocação ou altere o escopo de campus para visualizar a ocupação real." rotuloAcao="Ir para alocação" (acaoAcionada)="navegarPara('/admin')" />
          </section>
        } @else {
          <section class="charts-grid" aria-label="Gráficos de Ocupação">
            @for (grafico of graficosOcupacao(); track grafico.titulo) {
              <article class="panel-card chart-card">
                <h2>{{ grafico.titulo }}</h2>
                <div class="bar-list">
                  @for (item of grafico.itens; track item.chave) {
                    <div class="bar-row" [title]="item.rotulo + ': ' + item.total + ' horários (' + item.percentual + '%)'">
                      <span class="bar-label">{{ item.rotulo }}</span>
                      <svg class="bar-svg" viewBox="0 0 200 14" preserveAspectRatio="none" role="img" [attr.aria-label]="item.rotulo + ': ' + item.total + ' horários (' + item.percentual + '%)'">
                        <rect x="0" y="0" width="200" height="14" rx="3" class="bar-track"></rect>
                        <rect x="0" y="0" [attr.width]="item.percentual * 2" height="14" rx="3" class="bar-fill"></rect>
                      </svg>
                      <span class="bar-count tabular-nums">{{ item.total }} ({{ item.percentual }}%)</span>
                    </div>
                  }
                </div>
              </article>
            }
          </section>
        }
      }

      <section class="table-card" aria-label="Eventos Recentes de Auditoria">
        <div class="table-card-header">
          <h2>Últimos Eventos de Auditoria</h2>
          <a routerLink="/historico" class="dashboard-link"><span>Ver histórico completo</span><lucide-angular [img]="icons.arrowRight" [size]="14" aria-hidden="true" /></a>
        </div>
        @if (eventosRecentes().length === 0) {
          <sigaas-empty-state icone="file" titulo="Sem eventos recentes" descricao="Nenhum evento de auditoria registrado no escopo selecionado." />
        } @else {
          <table class="data-table">
            <thead><tr><th scope="col">Evento</th><th scope="col">Responsável</th><th scope="col">Campus</th><th scope="col">Detalhes</th><th scope="col">Data/Hora</th></tr></thead>
            <tbody>
              @for (ev of eventosRecentes(); track ev.id) {
                <tr>
                  <td><sigaas-status-badge [variante]="varianteEvento(ev.tipo_evento)" [texto]="ev.tipo_evento" /></td>
                  <td>{{ resolverUsuario(ev.usuario_responsavel) }}</td>
                  <td>{{ resolverCampus(ev.campus_id) }}</td>
                  <td>{{ ev.detalhes || 'Sem detalhes adicionais' }}</td>
                  <td class="tabular-nums">{{ ev.timestamp | date: 'dd/MM/yyyy HH:mm' }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </section>
    </div>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly dashboardService = inject(DashboardService);
  readonly authService = inject(AuthService);
  readonly campusService = inject(CampusService);
  readonly relatorioService = inject(RelatorioService);
  readonly adminService = inject(AdminService);
  private readonly router = inject(Router);

  readonly icons = {
    building: Building2,
    layers: Layers,
    calendar: Calendar,
    trending: TrendingUp,
    refresh: RefreshCw,
    arrowRight: ArrowRight,
  };
  private requisicoesAtivas = new Subscription();
  private readonly destroyRef = inject(DestroyRef);

  readonly campusFiltro = signal<number | null>(null);
  readonly isAdmin = computed(() => this.authService.isAdminOnly());
  readonly carregando = computed(() => this.dashboardService.isLoading());
  readonly erroGeral = computed(
    // prettier-ignore
    () => this.dashboardService.errorMessage() ?? this.relatorioService.errorMessage() ?? this.adminService.errorMessage() ?? this.campusService.errorMessage(),
  );

  readonly opcoesCampus = computed<SelectOption<number | null>[]>(() => [
    { valor: null, rotulo: 'Todos os campi' },
    ...this.campusService.campi().map((c) => ({ valor: c.id, rotulo: `${c.nome} — ${c.cidade}` })),
  ]);

  readonly usuariosMap = computed(
    () => new Map(this.adminService.usuarios().map((u) => [u.id, u.nome])),
  );
  readonly eventosRecentes = computed(
    () => this.dashboardService.resumo()?.eventos_recentes?.slice(0, 10) ?? [],
  );

  // prettier-ignore
  readonly taxaMediaOcupacao = computed(() => {
    const s = this.relatorioService.ocupacaoSalas();
    return s.length ? Math.round(s.reduce((a, x) => a + x.taxa_ocupacao_semanal, 0) / s.length) : 0;
  });

  // prettier-ignore
  readonly semHorariosAlocados = computed(() => {
    const r = this.dashboardService.resumo()?.horarios ?? 0;
    const d = (this.dashboardService.ocupacao()?.por_dia_semana ?? []).reduce((a, x) => a + x.total_horarios, 0);
    return r === 0 && d === 0;
  });

  readonly graficosOcupacao = computed(() => [
    { titulo: 'Ocupação por Dia da Semana (ISO 8601)', itens: this.obterItensGraficoDia() },
    { titulo: 'Ocupação por Turno Acadêmico', itens: this.obterItensGraficoTurno() },
  ]);

  // prettier-ignore
  readonly kpiCards = computed(() => {
    const d = this.dashboardService.resumo();
    if (!d) return [];
    return [
      { rotulo: 'Salas ativas', valor: d.salas_ativas, icone: this.icons.building, rota: '/admin', linkTexto: 'Gerenciar salas', subtitulo: '', destaque: false },
      { rotulo: 'Turmas ofertadas', valor: d.turmas, icone: this.icons.layers, rota: '/secretaria', linkTexto: 'Ver turmas', subtitulo: '', destaque: false },
      { rotulo: 'Horários alocados', valor: d.horarios, icone: this.icons.calendar, rota: '/admin', linkTexto: 'Alocação', subtitulo: `Média: ${this.taxaMediaOcupacao()}%`, destaque: false },
      { rotulo: 'Vagas recuperadas', valor: d.vagas_recuperadas, icone: this.icons.trending, rota: '/relatorios', linkTexto: 'Ver relatórios', subtitulo: '', destaque: true },
    ];
  });

  // prettier-ignore
  private readonly capacidadeSemanalTotal = computed(() => {
    const salas = this.relatorioService.ocupacaoSalas();
    if (salas.length > 0) return salas.reduce((acc, s) => acc + (s.taxa_ocupacao_semanal > 0 ? Math.round((s.quantidade_horarios * 100) / s.taxa_ocupacao_semanal) : 70), 0);
    return (this.dashboardService.resumo()?.salas_ativas ?? 0) * 70;
  });

  // prettier-ignore
  ngOnInit(): void {
    this.campusService.listarCampi().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
    this.carregarDados(this.campusFiltro());
  }

  ngOnDestroy(): void {
    this.requisicoesAtivas.unsubscribe();
  }

  // prettier-ignore
  selecionarCampus(novoCampus: number | string | null): void {
    const p = novoCampus === null || novoCampus === '' || novoCampus === 'null' ? null : Number(novoCampus);
    const idValido = p !== null && Number.isInteger(p) && p > 0 ? p : null;
    this.campusFiltro.set(idValido);
    this.carregarDados(idValido);
  }

  atualizar(): void {
    this.carregarDados(this.campusFiltro());
  }

  navegarPara(rota: string): void {
    this.router.navigate([rota]);
  }

  carregarDados(campusId: number | null): void {
    this.requisicoesAtivas.unsubscribe();
    this.requisicoesAtivas = new Subscription();
    // prettier-ignore
    const reqs: Observable<unknown>[] = [
      this.dashboardService.obterResumo(campusId),
      this.dashboardService.obterOcupacao(campusId),
      this.relatorioService.obterOcupacaoSalas({ campus_id: campusId, limit: 100 }),
      this.adminService.listarUsuarios(campusId ?? undefined),
    ];
    for (const r$ of reqs) this.requisicoesAtivas.add(r$.subscribe({ error: () => {} }));
  }

  // prettier-ignore
  obterItensGraficoDia(): ItemGraficoBarra[] {
    const mapa = new Map((this.dashboardService.ocupacao()?.por_dia_semana ?? []).map((d) => [d.dia_semana, d.total_horarios]));
    return this.montarBarras(DIAS_ISO_8601, mapa, 6);
  }

  // prettier-ignore
  obterItensGraficoTurno(): ItemGraficoBarra[] {
    const mapa = new Map((this.dashboardService.ocupacao()?.por_turno ?? []).map((t) => [t.turno.toLowerCase(), t.total_horarios]));
    return this.montarBarras(TURNOS_PADRAO, mapa, 3);
  }

  // prettier-ignore
  private montarBarras<K extends string | number>(itens: Array<{ chave: K; rotulo: string }>, mapa: Map<K, number>, div: number): ItemGraficoBarra[] {
    const cap = Math.round(this.capacidadeSemanalTotal() / div);
    const base = cap > 0 ? cap : Math.max(0, ...itens.map((i) => mapa.get(i.chave) ?? 0));
    return itens.map(({ chave, rotulo }) => {
      const total = mapa.get(chave) ?? 0;
      return { chave, rotulo, total, percentual: base > 0 ? Math.min(100, Math.round((total / base) * 100)) : 0 };
    });
  }

  resolverUsuario(id: number): string {
    return this.usuariosMap().get(id) ?? `Usuário ${id}`;
  }

  resolverCampus(id?: number | null): string {
    return !id ? 'Global' : (this.campusService.campiMap().get(id) ?? `Campus ${id}`);
  }

  varianteEvento(tipo: TipoEventoLogType): 'success' | 'warning' | 'danger' | 'info' {
    const mapa: Record<TipoEventoLogType, 'success' | 'warning' | 'danger' | 'info'> = {
      criacao: 'success',
      remanejamento: 'info',
      alteracao: 'warning',
      cancelamento: 'danger',
    };
    return mapa[tipo] ?? 'info';
  }
}
