import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { AlocacaoService } from '../../services/alocacao.service';
import { CampusService } from '../../services/campus.service';
import { IaService } from '../../services/ia.service';
import { SelectComponent, SelectOption } from '../../shared/ui/select/select.component';
import { AlocacaoTabComponent } from './tabs/alocacao-tab.component';
import { EquipamentosTabComponent } from './tabs/equipamentos-tab.component';
import { RemanejamentoTabComponent } from './tabs/remanejamento-tab.component';
import { SalasTabComponent } from './tabs/salas-tab.component';
import { UsuariosCampiTabComponent } from './tabs/usuarios-campi-tab.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    FormsModule,
    SelectComponent,
    SalasTabComponent,
    EquipamentosTabComponent,
    AlocacaoTabComponent,
    RemanejamentoTabComponent,
    UsuariosCampiTabComponent,
  ],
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
        <button type="button" [class.active]="abaAtiva() === 'usuarios'" (click)="selecionarAba('usuarios')">{{ isAdmin() ? 'Usuários & Campi' : 'Usuários' }}</button>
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
        <app-alocacao-tab [campusId]="campusId()" [podeGerenciar]="podeGerenciar()" [isAdmin]="isAdmin()" />
      }

      @if (abaAtiva() === 'remanejamento') {
        <app-remanejamento-tab [campusId]="campusId()" [podeGerenciar]="podeGerenciar()" />
      }

      @if (abaAtiva() === 'usuarios') {
        <app-usuarios-campi-tab [campusId]="campusId()" />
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

  readonly abaAtiva = signal<
    'salas' | 'equipamentos' | 'alocacao' | 'remanejamento' | 'usuarios' | 'resumo'
  >('salas');
  readonly podeGerenciar = computed(() => this.authService.canManageCampus());
  readonly isAdmin = computed(() => this.authService.isAdminOnly());
  readonly campusId = signal(0);
  readonly campiOpcoes = computed<SelectOption<number>[]>(() =>
    this.campusService.campi().map((c) => ({ valor: c.id, rotulo: `${c.nome} (${c.cidade})` })),
  );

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
  readonly totalVagasOtimizadas = computed(() =>
    this.iaService
      .sugestoes()
      .filter((s) => s.status !== 'rejeitado')
      .reduce(
        (acc, s) =>
          acc + Math.max(0, (s.sala_atual_capacidade || 0) - (s.sala_sugerida_capacidade || 0)),
        0,
      ),
  );

  // prettier-ignore
  ngOnInit(): void {
    const user = this.authService.currentUser();
    const initialCampus = user?.campus_id && user.campus_id > 0 ? user.campus_id : 0;
    this.campusId.set(initialCampus);
    if (this.isAdmin()) this.campusService.listarCampi().subscribe({ next: (c) => { if (this.campusId() <= 0 && c.length > 0) this.aoTrocarCampus(c[0].id); }, error: () => {} });
    if (initialCampus > 0) this.iaService.obterSugestoes('pendente', initialCampus, 0, 21).subscribe({ error: () => {} });
  }

  aoTrocarCampus(novoCampusId: number | null): void {
    if (!novoCampusId || novoCampusId <= 0) return;
    this.campusId.set(novoCampusId);
    if (this.abaAtiva() !== 'remanejamento') {
      this.iaService.obterSugestoes('pendente', novoCampusId, 0, 21).subscribe({ error: () => {} });
    }
  }

  selecionarAba(
    aba: 'salas' | 'equipamentos' | 'alocacao' | 'remanejamento' | 'usuarios' | 'resumo',
  ): void {
    this.abaAtiva.set(aba);
    this.iaService.limparMensagens();
    this.alocacaoService.limparMensagens();
  }
}
