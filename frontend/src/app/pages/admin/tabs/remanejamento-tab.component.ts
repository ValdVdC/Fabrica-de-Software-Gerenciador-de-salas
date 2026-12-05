import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ArrowUp, Check, LucideAngularModule, RefreshCw, Sparkles, X } from 'lucide-angular';
import { IaService, SugestaoRemanejamento } from '../../../services/ia.service';
import { ConfirmDialogComponent } from '../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import {
  PaginationComponent,
  paginarLimitPlusOne,
} from '../../../shared/ui/pagination/pagination.component';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge.component';
import { TextareaComponent } from '../../../shared/ui/textarea/textarea.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';

// prettier-ignore
const DIAS_SEMANA = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];

@Component({
  selector: 'app-remanejamento-tab',
  standalone: true,
  // prettier-ignore
  imports: [FormsModule, LucideAngularModule, ConfirmDialogComponent, EmptyStateComponent, PaginationComponent, StatusBadgeComponent, TextareaComponent],
  // prettier-ignore
  template: `
    <div class="panel-card remanejamento-hero">
      <div class="remanejamento-toolbar">
        <div class="toolbar-title-group"><h3>Remanejamento Inteligente de Salas</h3><p class="section-desc">Identificação automática de ociosidade por absenteísmo discente com proposta de realocação para salas menores.</p></div>
        <div class="toolbar-actions">
          <label class="sr-only" for="filtro-status-remanejamento">Filtrar por status</label>
          <select id="filtro-status-remanejamento" [(ngModel)]="filtroStatusRemanejamento" (change)="aoAlterarFiltro()" class="form-input form-select remanejamento-status-select"><option value="pendente">Pendentes</option><option value="aprovado">Aprovadas</option><option value="rejeitado">Rejeitadas</option><option value="">Todas</option></select>
          @if (podeGerenciar()) { <button type="button" data-testid="btn-analise-ia" (click)="executarAnaliseIA()" [disabled]="iaService.isLoading() || campusId() <= 0" class="btn-secondary"><lucide-angular [img]="icons.sparkles" [size]="16" aria-hidden="true" /> {{ iaService.isLoading() ? 'Processando…' : 'Executar Análise IA' }}</button> }
          <button type="button" (click)="carregar()" [disabled]="iaService.isLoading()" class="btn-secondary"><lucide-angular [img]="icons.refresh" [size]="16" aria-hidden="true" /> Atualizar Lista</button>
        </div>
      </div>

      @if (paginado().itens.length > 0) {
        <div class="remanejamento-kpis">
          <div class="kpi-card"><span class="kpi-val tabular-nums">{{ sugestoesPendentesCount() }}</span><span class="kpi-label">Sugestões Pendentes</span></div>
          <div class="kpi-card"><span class="kpi-val tabular-nums">{{ riscoMedioAbsenteismo() }}%</span><span class="kpi-label">Risco Médio de Ausência</span></div>
          <div class="kpi-card"><span class="kpi-val kpi-val-green tabular-nums">+{{ totalVagasOtimizadas() }} vagas</span><span class="kpi-label">Potencial de Vagas Liberadas</span></div>
        </div>
      }
    </div>

    <div class="sugestoes-grid">
      @for (sug of paginado().itens; track sug.id) {
        <div class="sugestao-card" [class.card-pendente]="sug.status === 'pendente'" [class.card-aprovado]="sug.status === 'aprovado'" [class.card-rejeitado]="sug.status === 'rejeitado'">
          <div class="sugestao-header">
            <div class="header-main"><span class="code-badge">{{ sug.disciplina_codigo }}</span><strong class="discipline-title">{{ sug.disciplina_nome || 'Turma Sem Nome' }}</strong><span class="meta-pill">Turma {{ sug.turma_id }}</span></div>
            <div class="badges-row"><sigaas-status-badge variante="warning" icone="sparkles" [texto]="((sug.prob_ausencia || 0) * 100).toFixed(0) + '% risco absenteísmo'" /><sigaas-status-badge [variante]="sug.status === 'aprovado' ? 'success' : sug.status === 'rejeitado' ? 'danger' : 'warning'" [icone]="sug.status === 'aprovado' ? 'check' : sug.status === 'rejeitado' ? 'alert' : 'clock'" [texto]="sug.status" /></div>
          </div>

          <div class="sugestao-schedule-bar"><div class="schedule-item"><span class="schedule-label">Horário:</span><span class="schedule-val font-semibold">{{ formatarDiaSemana(sug.dia_semana) }}, {{ sug.hora_inicio || '--:--' }} - {{ sug.hora_fim || '--:--' }}</span></div><div class="schedule-item"><span class="schedule-label">Motivo IA:</span><span class="schedule-val">{{ sug.motivo }}</span></div></div>

          <div class="comparativo-grid">
            <div class="comparativo-box current-box"><div class="comp-header"><span class="comp-label">Sala Atual (Alocada)</span></div><strong class="comp-title">{{ sug.sala_atual_bloco }} - Sala {{ sug.sala_atual_numero }}</strong><small class="tabular-nums comp-detail">Capacidade Instalada: <strong>{{ sug.sala_atual_capacidade }}</strong> postos</small></div>
            <div class="comparativo-box destaque-box"><div class="comp-header"><span class="comp-label label-destaque">Sala Recomendada (IA)</span></div><strong class="comp-title title-destaque">{{ sug.sala_sugerida_bloco }} - Sala {{ sug.sala_sugerida_numero }}</strong><small class="tabular-nums comp-detail">Capacidade Adequada: <strong>{{ sug.sala_sugerida_capacidade }}</strong> postos</small></div>
            <div class="comparativo-box economia-box"><div class="comp-header"><span class="comp-label label-economia">Otimização de Espaço</span><lucide-angular [img]="icons.arrowUp" [size]="14" aria-hidden="true" /></div><strong class="comp-title title-economia tabular-nums">+{{ calcularEconomiaVagas(sug) }} vagas</strong><small class="comp-detail detail-sub">Liberadas para alocação no campus</small></div>
          </div>

          @if (sug.status === 'pendente' && podeGerenciar()) {
            <div class="sugestao-decisao">
              <div class="input-container"><sigaas-textarea [id]="'justificativa-' + sug.id" rotulo="Parecer da Gestão Acadêmica" placeholder="Justificativa da decisão (obrigatória em caso de rejeição)…" [linhas]="2" [maxLength]="500" [(ngModel)]="justificativas[sug.id]" [name]="'justificativa-' + sug.id" [disabled]="iaService.isLoading()" /></div>
              <div class="sugestao-actions"><button type="button" class="btn-primary" data-testid="btn-aprovar-sugestao" (click)="solicitarAprovacao(sug)" [disabled]="iaService.isLoading()"><lucide-angular [img]="icons.check" [size]="14" aria-hidden="true" /> Aprovar Troca</button><button type="button" class="btn-outline-danger" data-testid="btn-rejeitar-sugestao" (click)="solicitarRejeicao(sug)" [disabled]="iaService.isLoading() || !justificativas[sug.id]?.trim()"><lucide-angular [img]="icons.close" [size]="14" aria-hidden="true" /> Rejeitar</button></div>
            </div>
          } @else if (sug.status !== 'pendente') { <div class="sugestao-finalizada"><span class="finalized-label">Decisão homologada por gestor acadêmico:</span><span class="finalized-text">Justificativa: {{ sug.justificativa || 'Nenhuma informada.' }}</span></div> }
        </div>
      } @empty { <sigaas-empty-state icone="file" titulo="Nenhuma sugestão encontrada" descricao="Utilize o botão 'Executar Análise IA' acima ou altere o filtro de status." /> }
    </div>

    @if (paginado().itens.length > 0 || paginaAtual() > 0) {
      <sigaas-pagination [paginaAtual]="paginaAtual()" [pageSize]="pageSize" [temProxima]="paginado().temProxima" [carregando]="iaService.isLoading()" [totalExibido]="paginado().itens.length" (paginaAlterada)="irParaPagina($event)" />
    }

    <sigaas-confirm-dialog [aberto]="!!decisaoPendente()" [titulo]="decisaoPendente()?.tipo === 'rejeitar' ? 'Rejeitar sugestão de remanejamento' : 'Aprovar remanejamento de sala'" [mensagem]="decisaoPendente()?.tipo === 'rejeitar' ? 'A sugestão será marcada como rejeitada com a justificativa informada.' : 'A troca de sala será aplicada ao horário da turma imediatamente.'" [detalheObjeto]="detalheDecisao()" [rotuloConfirmar]="decisaoPendente()?.tipo === 'rejeitar' ? 'Rejeitar sugestão' : 'Aprovar troca'" [variante]="decisaoPendente()?.tipo === 'rejeitar' ? 'danger' : 'primary'" [ocupado]="iaService.isLoading()" (confirmado)="confirmarDecisao()" (cancelado)="decisaoPendente.set(null)" />
  `,
})
export class RemanejamentoTabComponent {
  readonly iaService = inject(IaService);
  private readonly toast = inject(ToastService);

  readonly campusId = input.required<number>();
  readonly podeGerenciar = input<boolean>(false);
  readonly periodoLetivo = input<string>('2026.1');
  // prettier-ignore
  readonly icons = { arrowUp: ArrowUp, check: Check, close: X, refresh: RefreshCw, sparkles: Sparkles };

  readonly pageSize = 20;
  readonly paginaAtual = signal(0);
  // prettier-ignore
  readonly decisaoPendente = signal<{ tipo: 'aprovar' | 'rejeitar'; sugestao: SugestaoRemanejamento } | null>(null);
  filtroStatusRemanejamento = 'pendente';
  justificativas: Record<number, string> = {};

  // prettier-ignore
  readonly paginado = computed(() => paginarLimitPlusOne(this.iaService.sugestoes(), this.pageSize));
  // prettier-ignore
  readonly sugestoesPendentesCount = computed(() => this.paginado().itens.filter((s) => s.status === 'pendente').length);
  // prettier-ignore
  readonly riscoMedioAbsenteismo = computed(() => { const l = this.paginado().itens; return l.length ? Math.round((l.reduce((a, s) => a + (s.prob_ausencia || 0), 0) / l.length) * 100) : 0; });
  // prettier-ignore
  readonly totalVagasOtimizadas = computed(() => this.paginado().itens.filter((s) => s.status !== 'rejeitado').reduce((acc, s) => acc + this.calcularEconomiaVagas(s), 0));
  // prettier-ignore
  readonly detalheDecisao = computed(() => { const d = this.decisaoPendente()?.sugestao; return d ? `${d.disciplina_codigo} • ${d.sala_atual_bloco} ${d.sala_atual_numero} → ${d.sala_sugerida_bloco} ${d.sala_sugerida_numero}` : undefined; });

  // prettier-ignore
  constructor() { effect(() => { const cid = this.campusId(); untracked(() => { this.paginaAtual.set(0); if (cid > 0) this.carregar(); }); }); }

  // prettier-ignore
  carregar(): void {
    const statusFiltro = this.filtroStatusRemanejamento || undefined;
    const campus = this.campusId() > 0 ? this.campusId() : undefined;
    this.iaService.obterSugestoes(statusFiltro, campus, this.paginaAtual() * this.pageSize, this.pageSize + 1).subscribe({ error: () => {} });
  }

  // prettier-ignore
  aoAlterarFiltro(): void { this.paginaAtual.set(0); this.carregar(); }
  // prettier-ignore
  irParaPagina(pagina: number): void { this.paginaAtual.set(Math.max(0, pagina)); this.carregar(); }
  // prettier-ignore
  solicitarAprovacao(sug: SugestaoRemanejamento): void { if (this.podeGerenciar() && !this.iaService.isLoading()) this.decisaoPendente.set({ tipo: 'aprovar', sugestao: sug }); }
  // prettier-ignore
  calcularEconomiaVagas(sug: SugestaoRemanejamento): number { return Math.max(0, (sug.sala_atual_capacidade || 0) - (sug.sala_sugerida_capacidade || 0)); }
  // prettier-ignore
  formatarDiaSemana(dia: number | null | undefined): string { return dia === null || dia === undefined ? 'Dia a definir' : (DIAS_SEMANA[dia] ?? `Dia ${dia}`); }

  // prettier-ignore
  executarAnaliseIA(): void {
    if (!this.podeGerenciar() || this.campusId() <= 0 || this.iaService.isLoading()) return;
    this.iaService.dispararAnalise(this.campusId(), this.periodoLetivo(), 0.4).subscribe({
      next: () => { this.filtroStatusRemanejamento = 'pendente'; this.paginaAtual.set(0); this.carregar(); this.toast.sucesso('Análise preditiva concluída.'); },
      error: () => this.toast.erro(this.iaService.errorMessage() || 'Erro ao executar análise de IA.'),
    });
  }

  // prettier-ignore
  solicitarRejeicao(sug: SugestaoRemanejamento): void {
    if (!this.podeGerenciar() || this.iaService.isLoading()) return;
    if (!this.justificativas[sug.id]?.trim()) { this.iaService.definirErro('Justificativa é obrigatória para rejeitar a sugestão.'); return; }
    this.decisaoPendente.set({ tipo: 'rejeitar', sugestao: sug });
  }

  // prettier-ignore
  confirmarDecisao(): void {
    const pendente = this.decisaoPendente();
    if (!pendente || !this.podeGerenciar() || this.iaService.isLoading()) return;
    const { tipo, sugestao } = pendente;
    const just = this.justificativas[sugestao.id];
    const req$ = tipo === 'aprovar' ? this.iaService.aprovarSugestao(sugestao.id, just) : this.iaService.rejeitarSugestao(sugestao.id, just);
    this.decisaoPendente.set(null);
    req$.subscribe({
      next: () => { delete this.justificativas[sugestao.id]; this.toast.sucesso(tipo === 'aprovar' ? 'Remanejamento aprovado com sucesso.' : 'Sugestão rejeitada com sucesso.'); },
      error: () => this.toast.erro(this.iaService.errorMessage() || 'Erro ao processar decisão.'),
    });
  }
}
