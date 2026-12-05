import { Component, OnInit, inject, signal, computed, DestroyRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { LucideAngularModule, Download } from 'lucide-angular';
import { LogService } from '../../services/log.service';
import { AuthService } from '../../services/auth.service';
import { AdminService } from '../../services/admin.service';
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
const EVENTOS_OPCOES: SelectOption<string>[] = [{ valor: '', rotulo: 'Todos os eventos' }, { valor: 'criacao', rotulo: 'Criação' }, { valor: 'alteracao', rotulo: 'Alteração' }, { valor: 'remanejamento', rotulo: 'Remanejamento' }, { valor: 'cancelamento', rotulo: 'Cancelamento' }];

@Component({
  selector: 'app-historico',
  standalone: true,
  // prettier-ignore
  imports: [FormsModule, DatePipe, LucideAngularModule, SelectComponent, DateInputComponent, StatusBadgeComponent, EmptyStateComponent, PaginationComponent],
  // prettier-ignore
  template: `
    <div class="admin-container">
      <header class="admin-header"><div class="admin-header-title-row">
        <div><h2>Histórico de Operações e Auditoria</h2><p>Consulta somente leitura da trilha de auditoria com filtros por tipo de evento, responsável e período.</p></div>
        <div class="toolbar-actions"><button type="button" data-testid="btn-exportar-logs-csv" class="btn-secondary" (click)="exportarCsv()" [disabled]="logService.isExporting() || logService.isLoading()"><lucide-angular [img]="downloadIcon" [size]="15" aria-hidden="true" />{{ logService.isExporting() ? 'Exportando CSV…' : 'Exportar CSV' }}</button></div>
      </div></header>
      @if (erroValidacao(); as erroVal) { <div class="alert alert-error" role="alert">{{ erroVal }}</div> }
      @if (logService.errorMessage(); as erroApi) { <div class="alert alert-error" role="alert">{{ erroApi }}</div> }
      <div class="panel-card"><div class="form-row filter-row-end">
        @if (isAdmin()) { <div class="form-group filter-select-sm"><sigaas-select rotulo="Campus" [opcoes]="campusOpcoes()" [pesquisavel]="true" [(ngModel)]="filtroCampusId" /></div> }
        <div class="form-group filter-select-sm"><sigaas-select rotulo="Tipo de Evento" [opcoes]="eventosOpcoes" [(ngModel)]="filtroTipoEvento" /></div>
        <div class="form-group filter-select-sm"><sigaas-select rotulo="Responsável" [opcoes]="usuariosOpcoes()" [pesquisavel]="true" [(ngModel)]="filtroUsuarioId" /></div>
        <div class="form-group filter-input-sm"><label class="input-label" for="fHorarioLog">Horário ID</label><input id="fHorarioLog" type="number" min="1" [(ngModel)]="filtroHorarioId" placeholder="Ex: 10" class="form-input tabular-nums" /></div>
        <div class="form-group"><sigaas-date-input rotulo="Data Inicial" [(ngModel)]="filtroDataInicio" /></div>
        <div class="form-group"><sigaas-date-input rotulo="Data Final" [(ngModel)]="filtroDataFim" /></div>
        <button type="button" class="btn-primary" (click)="aplicarFiltros()" [disabled]="logService.isLoading()">Filtrar</button>
        <button type="button" class="btn-secondary" (click)="limparFiltros()" [disabled]="logService.isLoading()">Limpar</button>
      </div></div>
      @if (!logService.isLoading() && logsPaginados().itens.length === 0) {
        <sigaas-empty-state icone="search" titulo="Nenhum evento registrado" descricao="Nenhum evento registrado para os filtros informados." rotuloAcao="Limpar filtros" (acaoAcionada)="limparFiltros()" />
      } @else {
        <div class="table-card"><table class="data-table"><thead><tr><th scope="col">ID</th><th scope="col">Data / Hora</th><th scope="col">Tipo de Evento</th><th scope="col">Responsável</th><th scope="col">Horário</th><th scope="col">Detalhes da Operação</th></tr></thead><tbody>
          @for (item of logsPaginados().itens; track item.id) {
            <tr><td class="tabular-nums font-bold">#{{ item.id }}</td><td class="tabular-nums">{{ item.timestamp | date:'short' }}</td><td><sigaas-status-badge [variante]="item.tipo_evento === 'criacao' ? 'success' : item.tipo_evento === 'cancelamento' ? 'danger' : 'warning'" [icone]="item.tipo_evento === 'criacao' ? 'check' : item.tipo_evento === 'cancelamento' ? 'alert' : 'clock'" [texto]="item.tipo_evento" /></td><td>{{ nomeUsuario(item.usuario_responsavel) }}</td><td class="tabular-nums">{{ item.horario_id ? ('#' + item.horario_id) : '—' }}</td><td>{{ item.detalhes || '—' }}</td></tr>
          }
        </tbody></table></div>
      }
      <sigaas-pagination [paginaAtual]="pagina()" [pageSize]="limit" [temProxima]="temProximaPagina()" [carregando]="logService.isLoading()" [totalExibido]="logsPaginados().itens.length" (paginaAlterada)="irParaPagina($event)" />
    </div>
  `,
})
export class HistoricoComponent implements OnInit {
  // prettier-ignore
  readonly logService = inject(LogService);
  private readonly authService = inject(AuthService);
  private readonly adminService = inject(AdminService);
  private readonly campusService = inject(CampusService);
  private readonly destroyRef = inject(DestroyRef);
  private reqSub?: Subscription;
  // prettier-ignore
  readonly downloadIcon = Download;
  readonly eventosOpcoes = EVENTOS_OPCOES;
  readonly erroValidacao = signal<string | null>(null);
  // prettier-ignore
  readonly limit = 50;
  readonly pagina = signal<number>(0);
  readonly skip = computed(() => this.pagina() * this.limit);
  // prettier-ignore
  filtroCampusId: number | null = null;
  filtroTipoEvento = '';
  filtroUsuarioId: number | null = null;
  filtroHorarioId: number | null = null;
  filtroDataInicio = '';
  filtroDataFim = '';

  readonly isAdmin = computed(() => this.authService.currentRole() === 'admin');
  // prettier-ignore
  readonly usuariosMap = computed(() => new Map((this.adminService.usuarios?.() ?? []).map((u) => [u.id, u.nome])));
  // prettier-ignore
  readonly usuariosOpcoes = computed<SelectOption<number | null>[]>(() => [{ valor: null, rotulo: 'Todos os responsáveis' }, ...(this.adminService.usuarios?.() ?? []).map((u) => ({ valor: u.id, rotulo: u.nome }))]);
  // prettier-ignore
  readonly campusOpcoes = computed<SelectOption<number | null>[]>(() => [{ valor: null, rotulo: 'Todos os campi' }, ...(this.campusService.campi?.() ?? []).map((c) => ({ valor: c.id, rotulo: c.nome }))]);
  // prettier-ignore
  readonly logsPaginados = computed(() => paginarLimitPlusOne(this.logService.logs(), this.limit));
  readonly temProximaPagina = computed(() => this.logsPaginados().temProxima);

  // prettier-ignore
  ngOnInit(): void {
    this.adminService.listarUsuarios?.(undefined, undefined, 0, 100).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
    if (this.isAdmin()) this.campusService.listarCampi?.(0, 100).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
    this.carregarDados();
  }
  // prettier-ignore
  nomeUsuario(id: number): string { return this.usuariosMap().get(id) ?? `Usuário #${id}`; }
  // prettier-ignore
  aplicarFiltros(): void { if (!this.validarPeriodo()) return; this.pagina.set(0); this.carregarDados(); }
  // prettier-ignore
  limparFiltros(): void { this.filtroCampusId = null; this.filtroTipoEvento = ''; this.filtroUsuarioId = null; this.filtroHorarioId = null; this.filtroDataInicio = ''; this.filtroDataFim = ''; this.erroValidacao.set(null); this.pagina.set(0); this.carregarDados(); }
  // prettier-ignore
  irParaPagina(p: number): void { this.pagina.set(Math.max(0, p)); this.carregarDados(); }
  // prettier-ignore
  paginaAnterior(): void { if (this.pagina() > 0) this.irParaPagina(this.pagina() - 1); }
  // prettier-ignore
  proximaPagina(): void { this.irParaPagina(this.pagina() + 1); }
  // prettier-ignore
  exportarCsv(): void { if (this.validarPeriodo()) this.logService.exportarLogsCsv(this.montarFiltro(false)).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} }); }
  // prettier-ignore
  private validarPeriodo(): boolean {
    if (this.filtroDataInicio && this.filtroDataFim && this.filtroDataFim < this.filtroDataInicio) { this.erroValidacao.set('A data final deve ser maior ou igual à data inicial.'); return false; }
    this.erroValidacao.set(null); return true;
  }
  // prettier-ignore
  private montarFiltro(incluirPaginacao: boolean) {
    const campus_id = this.isAdmin() && this.filtroCampusId && this.filtroCampusId > 0 ? Number(this.filtroCampusId) : undefined;
    const usuario_id = this.filtroUsuarioId && this.filtroUsuarioId > 0 ? Number(this.filtroUsuarioId) : undefined;
    const horario_id = this.filtroHorarioId && this.filtroHorarioId > 0 ? Number(this.filtroHorarioId) : undefined;
    return { campus_id, tipo_evento: this.filtroTipoEvento, usuario_id, horario_id, data_inicio: this.filtroDataInicio, data_fim: this.filtroDataFim, ...(incluirPaginacao ? { skip: this.skip(), limit: this.limit + 1 } : {}) };
  }
  // prettier-ignore
  private carregarDados(): void { this.reqSub?.unsubscribe(); this.reqSub = this.logService.listarLogs(this.montarFiltro(true)).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} }); }
}
