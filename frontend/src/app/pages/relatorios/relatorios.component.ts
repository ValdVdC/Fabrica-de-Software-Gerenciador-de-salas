import { Component, OnInit, inject, signal, computed, DestroyRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription } from 'rxjs';
import { LucideAngularModule, Download } from 'lucide-angular';
import { RelatorioService } from '../../services/relatorio.service';
import { AuthService } from '../../services/auth.service';
import { CampusService } from '../../services/campus.service';
import { SelectComponent, SelectOption } from '../../shared/ui/select/select.component';
import { DateInputComponent } from '../../shared/ui/date-input/date-input.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import {
  PaginationComponent,
  paginarLimitPlusOne,
} from '../../shared/ui/pagination/pagination.component';

// prettier-ignore
const TIPOS_SALA_OPCOES: SelectOption<string>[] = [{ valor: '', rotulo: 'Todos os tipos' }, { valor: 'regular', rotulo: 'Regular' }, { valor: 'laboratorio', rotulo: 'Laboratório' }, { valor: 'auditorio', rotulo: 'Auditório' }, { valor: 'reuniao', rotulo: 'Reunião' }];
// prettier-ignore
const STATUS_REM_OPCOES: SelectOption<string>[] = [{ valor: '', rotulo: 'Todos' }, { valor: 'pendente', rotulo: 'Pendente' }, { valor: 'aprovado', rotulo: 'Aprovado' }, { valor: 'rejeitado', rotulo: 'Rejeitado' }];

@Component({
  selector: 'app-relatorios',
  standalone: true,
  // prettier-ignore
  imports: [FormsModule, DatePipe, LucideAngularModule, SelectComponent, DateInputComponent, StatusBadgeComponent, EmptyStateComponent, PaginationComponent],
  // prettier-ignore
  template: `
    <div class="admin-container">
      <header class="admin-header"><div class="admin-header-title-row">
        <div><h2>Relatórios Consolidados</h2><p>Acompanhamento de ocupação semanal de espaços físicos, histórico de remanejamentos e exportação tabular.</p></div>
        <div class="toolbar-actions"><button type="button" data-testid="btn-exportar-csv" class="btn-secondary" (click)="exportarCsv()" [disabled]="relatorioService.isExporting() || relatorioService.isLoading()"><lucide-angular [img]="downloadIcon" [size]="15" aria-hidden="true" />{{ relatorioService.isExporting() ? 'Exportando CSV…' : 'Exportar CSV' }}</button></div>
      </div></header>
      <nav class="tabs-nav" aria-label="Abas de Relatórios">
        <button type="button" [class.active]="abaAtiva() === 'ocupacao'" (click)="selecionarAba('ocupacao')">Ocupação de Salas</button>
        <button type="button" [class.active]="abaAtiva() === 'remanejamentos'" (click)="selecionarAba('remanejamentos')">Remanejamentos</button>
      </nav>
      @if (erroValidacao(); as erroVal) { <div class="alert alert-error" role="alert">{{ erroVal }}</div> }
      @if (relatorioService.errorMessage(); as erroApi) { <div class="alert alert-error" role="alert">{{ erroApi }}</div> }
      @if (abaAtiva() === 'ocupacao') {
        <div class="panel-card"><div class="form-row filter-row-end">
          @if (isAdmin()) { <div class="form-group filter-select-sm"><sigaas-select rotulo="Campus" [opcoes]="campusOpcoes()" [pesquisavel]="true" [(ngModel)]="filtroCampusId" /></div> }
          <div class="form-group filter-input-sm"><label class="input-label" for="fBloco">Bloco</label><input id="fBloco" type="text" [(ngModel)]="filtroBloco" maxlength="50" placeholder="Ex: A" class="form-input" /></div>
          <div class="form-group filter-select-sm"><sigaas-select rotulo="Tipo de Espaço" [opcoes]="tiposSalaOpcoes" [(ngModel)]="filtroTipoSala" /></div>
          <button type="button" class="btn-primary" (click)="aplicarFiltros()" [disabled]="relatorioService.isLoading()">Filtrar</button>
          <button type="button" class="btn-secondary" (click)="limparFiltros()" [disabled]="relatorioService.isLoading()">Limpar</button>
        </div></div>
        @if (!relatorioService.isLoading() && ocupacaoPaginada().itens.length === 0) { <sigaas-empty-state icone="search" titulo="Nenhum registro de ocupação" descricao="Nenhum registro encontrado para os filtros informados." rotuloAcao="Limpar filtros" (acaoAcionada)="limparFiltros()" /> }
        @else { <div class="table-card"><table class="data-table"><thead><tr><th scope="col">Sala</th><th scope="col">Bloco</th><th scope="col">Tipo</th><th scope="col">Capacidade</th><th scope="col">Horários Alocados</th><th scope="col">Taxa de Ocupação Semanal</th></tr></thead><tbody>
          @for (item of ocupacaoPaginada().itens; track item.sala_id) { <tr><td class="font-bold">{{ item.sala }}</td><td>Bloco {{ item.bloco }}</td><td><sigaas-status-badge variante="neutral" [texto]="item.tipo" /></td><td class="tabular-nums">{{ item.capacidade }} postos</td><td class="tabular-nums font-semibold">{{ item.quantidade_horarios }}</td><td class="tabular-nums"><div class="ocupacao-bar-wrap"><div class="ocupacao-bar-track"><div class="ocupacao-bar-fill" [style.width.%]="item.taxa_ocupacao_semanal > 100 ? 100 : item.taxa_ocupacao_semanal"></div></div><span class="font-bold">{{ item.taxa_ocupacao_semanal }}%</span></div></td></tr> }
        </tbody></table></div> }
      }
      @if (abaAtiva() === 'remanejamentos') {
        <div class="panel-card"><div class="form-row filter-row-end">
          @if (isAdmin()) { <div class="form-group filter-select-sm"><sigaas-select rotulo="Campus" [opcoes]="campusOpcoes()" [pesquisavel]="true" [(ngModel)]="filtroCampusId" /></div> }
          <div class="form-group filter-select-sm"><sigaas-select rotulo="Status" [opcoes]="statusRemOpcoes" [(ngModel)]="filtroStatus" /></div>
          <div class="form-group"><sigaas-date-input rotulo="Data Inicial" [(ngModel)]="filtroDataInicio" /></div>
          <div class="form-group"><sigaas-date-input rotulo="Data Final" [(ngModel)]="filtroDataFim" /></div>
          <button type="button" class="btn-primary" (click)="aplicarFiltros()" [disabled]="relatorioService.isLoading()">Filtrar</button>
          <button type="button" class="btn-secondary" (click)="limparFiltros()" [disabled]="relatorioService.isLoading()">Limpar</button>
        </div></div>
        @if (!relatorioService.isLoading() && remanejamentosPaginados().itens.length === 0) { <sigaas-empty-state icone="search" titulo="Nenhum remanejamento encontrado" descricao="Nenhum remanejamento encontrado no período informado." rotuloAcao="Limpar filtros" (acaoAcionada)="limparFiltros()" /> }
        @else { <div class="table-card"><table class="data-table"><thead><tr><th scope="col">ID</th><th scope="col">Sala Origem</th><th scope="col">Sala Destino</th><th scope="col">Status</th><th scope="col">Decisor</th><th scope="col">Motivo / Justificativa</th><th scope="col">Data</th></tr></thead><tbody>
          @for (rem of remanejamentosPaginados().itens; track rem.id) { <tr><td class="tabular-nums font-bold">#{{ rem.id }}</td><td class="tabular-nums">{{ rem.sala_origem }} ({{ rem.sala_origem_capacidade }}p)</td><td class="tabular-nums font-semibold">{{ rem.sala_destino }} ({{ rem.sala_destino_capacidade }}p)</td><td><sigaas-status-badge [variante]="rem.status === 'aprovado' ? 'success' : rem.status === 'rejeitado' ? 'danger' : 'warning'" [icone]="rem.status === 'aprovado' ? 'check' : rem.status === 'rejeitado' ? 'alert' : 'clock'" [texto]="rem.status" /></td><td>{{ rem.decisor || 'Pendente' }}</td><td>{{ rem.justificativa || rem.motivo }}</td><td class="tabular-nums">{{ rem.atualizado_em | date:'shortDate' }}</td></tr> }
        </tbody></table></div> }
      }
      <sigaas-pagination [paginaAtual]="pagina()" [pageSize]="limit" [temProxima]="temProximaPagina()" [carregando]="relatorioService.isLoading()" [totalExibido]="totalExibido()" (paginaAlterada)="irParaPagina($event)" />
    </div>
  `,
})
export class RelatoriosComponent implements OnInit {
  // prettier-ignore
  readonly relatorioService = inject(RelatorioService);
  private readonly authService = inject(AuthService);
  private readonly campusService = inject(CampusService);
  private readonly destroyRef = inject(DestroyRef);
  private reqSub?: Subscription;
  // prettier-ignore
  readonly downloadIcon = Download;
  readonly tiposSalaOpcoes = TIPOS_SALA_OPCOES;
  readonly statusRemOpcoes = STATUS_REM_OPCOES;
  // prettier-ignore
  readonly abaAtiva = signal<'ocupacao' | 'remanejamentos'>('ocupacao');
  readonly erroValidacao = signal<string | null>(null);
  // prettier-ignore
  readonly limit = 50;
  readonly pagina = signal<number>(0);
  readonly skip = computed(() => this.pagina() * this.limit);
  // prettier-ignore
  filtroCampusId: number | null = null;
  filtroBloco = '';
  filtroTipoSala = '';
  filtroStatus = '';
  filtroDataInicio = '';
  filtroDataFim = '';

  readonly isAdmin = computed(() => this.authService.currentRole() === 'admin');
  // prettier-ignore
  readonly campusOpcoes = computed<SelectOption<number | null>[]>(() => [{ valor: null, rotulo: 'Todos os campi' }, ...(this.campusService.campi?.() ?? []).map((c) => ({ valor: c.id, rotulo: c.nome }))]);
  // prettier-ignore
  readonly ocupacaoPaginada = computed(() => paginarLimitPlusOne(this.relatorioService.ocupacaoSalas(), this.limit));
  // prettier-ignore
  readonly remanejamentosPaginados = computed(() => paginarLimitPlusOne(this.relatorioService.remanejamentos(), this.limit));
  // prettier-ignore
  readonly temProximaPagina = computed(() => (this.abaAtiva() === 'ocupacao' ? this.ocupacaoPaginada().temProxima : this.remanejamentosPaginados().temProxima));
  // prettier-ignore
  readonly totalExibido = computed(() => (this.abaAtiva() === 'ocupacao' ? this.ocupacaoPaginada().itens.length : this.remanejamentosPaginados().itens.length));

  // prettier-ignore
  ngOnInit(): void {
    if (this.isAdmin()) this.campusService.listarCampi?.(0, 100).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
    this.carregarDados();
  }
  // prettier-ignore
  selecionarAba(aba: 'ocupacao' | 'remanejamentos'): void { if (this.abaAtiva() === aba) return; this.abaAtiva.set(aba); this.pagina.set(0); this.erroValidacao.set(null); this.relatorioService.limparErro(); this.carregarDados(); }
  // prettier-ignore
  aplicarFiltros(): void { if (!this.validarPeriodo()) return; this.pagina.set(0); this.carregarDados(); }
  // prettier-ignore
  limparFiltros(): void { this.filtroCampusId = null; this.filtroBloco = ''; this.filtroTipoSala = ''; this.filtroStatus = ''; this.filtroDataInicio = ''; this.filtroDataFim = ''; this.erroValidacao.set(null); this.pagina.set(0); this.carregarDados(); }
  // prettier-ignore
  irParaPagina(p: number): void { this.pagina.set(Math.max(0, p)); this.carregarDados(); }
  // prettier-ignore
  paginaAnterior(): void { if (this.pagina() > 0) this.irParaPagina(this.pagina() - 1); }
  // prettier-ignore
  proximaPagina(): void { this.irParaPagina(this.pagina() + 1); }
  // prettier-ignore
  exportarCsv(): void {
    if (!this.validarPeriodo()) return;
    const campus_id = this.obterCampusFiltro();
    const obs$: Observable<Blob> = this.abaAtiva() === 'ocupacao' ? this.relatorioService.exportarOcupacaoCsv({ campus_id, bloco: this.filtroBloco, tipo: this.filtroTipoSala }) : this.relatorioService.exportarRemanejamentosCsv({ campus_id, status: this.filtroStatus, data_inicio: this.filtroDataInicio, data_fim: this.filtroDataFim });
    obs$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
  }
  // prettier-ignore
  private validarPeriodo(): boolean {
    if (this.abaAtiva() === 'remanejamentos' && this.filtroDataInicio && this.filtroDataFim && this.filtroDataFim < this.filtroDataInicio) { this.erroValidacao.set('A data final deve ser maior ou igual à data inicial.'); return false; }
    this.erroValidacao.set(null); return true;
  }
  // prettier-ignore
  private obterCampusFiltro(): number | undefined { return this.isAdmin() && this.filtroCampusId && this.filtroCampusId > 0 ? Number(this.filtroCampusId) : undefined; }
  // prettier-ignore
  private carregarDados(): void {
    this.reqSub?.unsubscribe();
    const campus_id = this.obterCampusFiltro();
    const obs$: Observable<unknown> = this.abaAtiva() === 'ocupacao'
      ? this.relatorioService.obterOcupacaoSalas({ campus_id, bloco: this.filtroBloco, tipo: this.filtroTipoSala, skip: this.skip(), limit: this.limit + 1 })
      : this.relatorioService.obterRemanejamentos({ campus_id, status: this.filtroStatus, data_inicio: this.filtroDataInicio, data_fim: this.filtroDataFim, skip: this.skip(), limit: this.limit + 1 });
    this.reqSub = obs$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
  }
}
