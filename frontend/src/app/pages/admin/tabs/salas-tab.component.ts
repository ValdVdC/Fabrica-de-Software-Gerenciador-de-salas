import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Pencil, Plus, Trash2 } from 'lucide-angular';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { AdminService, Sala, TipoSalaType } from '../../../services/admin.service';
import { ConfirmDialogComponent } from '../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import {
  PaginationComponent,
  paginarLimitPlusOne,
} from '../../../shared/ui/pagination/pagination.component';
import { SelectComponent, SelectOption } from '../../../shared/ui/select/select.component';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToggleComponent } from '../../../shared/ui/toggle/toggle.component';

// prettier-ignore
const TURNOS_OPCOES = [{ valor: 'matutino', rotulo: 'Matutino' }, { valor: 'vespertino', rotulo: 'Vespertino' }, { valor: 'noturno', rotulo: 'Noturno' }, { valor: 'integral', rotulo: 'Integral' }] as const;
// prettier-ignore
const TIPOS_SALA: SelectOption<TipoSalaType>[] = [{ valor: 'regular', rotulo: 'Regular' }, { valor: 'laboratorio', rotulo: 'Laboratório' }, { valor: 'auditorio', rotulo: 'Auditório' }, { valor: 'reuniao', rotulo: 'Reunião' }];
// prettier-ignore
const TURNO_LABELS: Record<string, string> = { matutino: 'Matutino', vespertino: 'Vespertino', noturno: 'Noturno', integral: 'Integral' };

@Component({
  selector: 'app-salas-tab',
  standalone: true,
  // prettier-ignore
  imports: [FormsModule, LucideAngularModule, ModalComponent, ConfirmDialogComponent, PaginationComponent, SelectComponent, ToggleComponent, StatusBadgeComponent, EmptyStateComponent],
  // prettier-ignore
  template: `
    <div class="panel-card"><div class="admin-toolbar">
      <div class="admin-toolbar-search"><label class="sigaas-field-label" for="busca-salas-input">Buscar salas</label><input id="busca-salas-input" type="search" data-testid="busca-salas-input" [(ngModel)]="busca" (ngModelChange)="busca$.next($event)" name="buscaSalas" maxlength="100" placeholder="Pesquisar por bloco ou número…" class="form-input" /></div>
      @if (podeGerenciar()) { <div class="admin-toolbar-actions"><button type="button" class="btn-primary" data-testid="btn-nova-sala" [disabled]="campusId() <= 0 || adminService.isLoading()" (click)="abrirCriacao()"><lucide-angular [img]="icons.plus" [size]="16" [strokeWidth]="2" aria-hidden="true" /> Nova Sala</button></div> }
    </div></div>

    <div class="table-card">
      @if (paginado().itens.length > 0) {
        <table class="data-table">
          <thead><tr><th scope="col">Bloco / Sala</th><th scope="col">Tipo</th><th scope="col">Capacidade</th><th scope="col">Turnos</th><th scope="col">Status</th><th scope="col">Ações</th></tr></thead>
          <tbody>
            @for (sala of paginado().itens; track sala.id) {
              <tr>
                <td class="font-bold">{{ sala.bloco }} - Sala {{ sala.numero }}</td><td><span class="badge">{{ sala.tipo }}</span></td><td class="tabular-nums">{{ sala.capacidade }} alunos</td><td>{{ formatarTurnos(sala.turnos_disponiveis) }}</td>
                <td><sigaas-status-badge [variante]="sala.ativo ? 'success' : 'neutral'" [texto]="sala.ativo ? 'Ativa' : 'Inativa'" [icone]="sala.ativo ? 'check' : 'info'" /></td>
                <td>@if (podeGerenciar()) { <div class="actions-cell">
                  <button type="button" class="btn-action btn-edit" (click)="abrirEdicao(sala)" [disabled]="adminService.isLoading()"><lucide-angular [img]="icons.edit" [size]="14" aria-hidden="true" /> Editar</button>
                  @if (isAdmin()) { <button type="button" class="btn-action btn-delete" (click)="salaParaExcluir.set(sala)" [disabled]="adminService.isLoading()"><lucide-angular [img]="icons.trash" [size]="14" aria-hidden="true" /> Excluir</button> }
                </div> } @else { <span>-</span> }</td>
              </tr>
            }
          </tbody>
        </table>
        <sigaas-pagination [paginaAtual]="paginaAtual()" [pageSize]="pageSize" [temProxima]="paginado().temProxima" [carregando]="adminService.isLoading()" [totalExibido]="paginado().itens.length" (paginaAlterada)="irParaPagina($event)" />
      } @else { <sigaas-empty-state icone="building" titulo="Nenhuma sala cadastrada" descricao="Não há salas correspondentes ao campus ou filtro informado." [rotuloAcao]="podeGerenciar() && campusId() > 0 ? 'Nova Sala' : undefined" (acaoAcionada)="abrirCriacao()" /> }
    </div>

    <sigaas-modal [aberto]="modalAberto()" [titulo]="salaEmEdicao() ? 'Editar Sala' : 'Nova Sala'" [ocupado]="adminService.isLoading()" [temAlteracoes]="formAlterado()" (fechado)="fecharModal()">
      <form (ngSubmit)="salvarSala()" class="modal-form">
        <div class="modal-form-grid">
          <div class="sigaas-field"><label class="sigaas-field-label" for="sala-bloco">Bloco *</label><input id="sala-bloco" type="text" [(ngModel)]="form.bloco" (ngModelChange)="formAlterado.set(true)" name="bloco" required maxlength="50" placeholder="Ex: A" class="form-input" /></div>
          <div class="sigaas-field"><label class="sigaas-field-label" for="sala-numero">Número *</label><input id="sala-numero" type="text" [(ngModel)]="form.numero" (ngModelChange)="formAlterado.set(true)" name="numero" required maxlength="50" placeholder="Ex: 101" class="form-input" /></div>
          <sigaas-select id="sala-tipo" rotulo="Tipo de sala" [opcoes]="tiposSala" [(ngModel)]="form.tipo" (ngModelChange)="formAlterado.set(true)" name="tipo" [obrigatorio]="true" />
          <div class="sigaas-field"><label class="sigaas-field-label" for="sala-capacidade">Capacidade *</label><input id="sala-capacidade" type="number" [(ngModel)]="form.capacidade" (ngModelChange)="formAlterado.set(true)" name="capacidade" required min="1" max="5000" class="form-input tabular-nums" /></div>
        </div>
        <fieldset class="turnos-fieldset"><legend>Turnos disponíveis *</legend>
          @for (t of turnosOpcoes; track t.valor) { <label class="turno-check" [for]="'turno-' + t.valor"><input [id]="'turno-' + t.valor" type="checkbox" [checked]="formTurnos().includes(t.valor)" (change)="alternarTurno(t.valor, $any($event.target).checked)" /><span>{{ t.rotulo }}</span></label> }
        </fieldset>
        @if (salaEmEdicao()) { <sigaas-toggle id="sala-ativo" rotulo="Sala ativa" descricao="Salas inativas não recebem novas alocações." [(ngModel)]="form.ativo" (ngModelChange)="formAlterado.set(true)" name="ativo" /> }
        <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="adminService.isLoading()" (click)="fecharModal()">Cancelar</button><button type="submit" class="btn-primary" [disabled]="adminService.isLoading() || formTurnos().length === 0">{{ salaEmEdicao() ? 'Salvar alterações' : 'Cadastrar sala' }}</button></footer>
      </form>
    </sigaas-modal>

    <sigaas-confirm-dialog [aberto]="!!salaParaExcluir()" titulo="Excluir sala" mensagem="Esta ação removerá permanentemente a sala e seus vínculos de equipamentos." [detalheObjeto]="salaParaExcluir() ? 'Sala ' + salaParaExcluir()!.bloco + ' - ' + salaParaExcluir()!.numero : undefined" rotuloConfirmar="Excluir sala" variante="danger" [ocupado]="adminService.isLoading()" (confirmado)="confirmarExclusao()" (cancelado)="salaParaExcluir.set(null)" />
  `,
})
export class SalasTabComponent {
  readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  readonly campusId = input.required<number>();
  readonly podeGerenciar = input<boolean>(false);
  readonly isAdmin = input<boolean>(false);
  readonly icons = { plus: Plus, edit: Pencil, trash: Trash2 };
  readonly turnosOpcoes = TURNOS_OPCOES;
  readonly tiposSala = TIPOS_SALA;
  readonly pageSize = 20;
  readonly paginaAtual = signal(0);
  // prettier-ignore
  readonly paginado = computed(() => paginarLimitPlusOne(this.adminService.salas(), this.pageSize));
  readonly busca$ = new Subject<string>();
  busca = '';
  readonly modalAberto = signal(false);
  readonly salaEmEdicao = signal<Sala | null>(null);
  readonly salaParaExcluir = signal<Sala | null>(null);
  readonly formAlterado = signal(false);
  readonly formTurnos = signal<string[]>(['matutino', 'vespertino', 'noturno']);
  // prettier-ignore
  form = { bloco: '', numero: '', tipo: 'regular' as TipoSalaType, capacidade: 40, ativo: true };

  // prettier-ignore
  constructor() {
    this.busca$.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe(() => { this.paginaAtual.set(0); if (this.campusId() > 0) this.carregar(); });
    effect(() => { const cid = this.campusId(); untracked(() => { this.paginaAtual.set(0); if (cid > 0) this.carregar(); }); });
  }

  // prettier-ignore
  carregar(): void { const cid = this.campusId(); if (cid > 0) this.adminService.listarSalas(cid, this.busca, this.paginaAtual() * this.pageSize, this.pageSize + 1).subscribe({ error: () => {} }); }
  // prettier-ignore
  irParaPagina(pagina: number): void { this.paginaAtual.set(Math.max(0, pagina)); this.carregar(); }
  // prettier-ignore
  fecharModal(): void { this.modalAberto.set(false); this.salaEmEdicao.set(null); this.formAlterado.set(false); }

  // prettier-ignore
  abrirCriacao(): void {
    if (!this.podeGerenciar() || this.campusId() <= 0) return;
    this.salaEmEdicao.set(null); this.form = { bloco: '', numero: '', tipo: 'regular', capacidade: 40, ativo: true };
    this.formTurnos.set(['matutino', 'vespertino', 'noturno']); this.formAlterado.set(false); this.modalAberto.set(true);
  }

  // prettier-ignore
  abrirEdicao(sala: Sala): void {
    if (!this.podeGerenciar()) return;
    this.salaEmEdicao.set(sala); this.form = { bloco: sala.bloco, numero: sala.numero, tipo: sala.tipo, capacidade: sala.capacidade, ativo: sala.ativo };
    this.formTurnos.set([...(sala.turnos_disponiveis || [])]); this.formAlterado.set(false); this.modalAberto.set(true);
  }

  // prettier-ignore
  alternarTurno(turno: string, marcado: boolean): void {
    this.formAlterado.set(true);
    this.formTurnos.update((atual) => (marcado ? (atual.includes(turno) ? atual : [...atual, turno]) : atual.filter((t) => t !== turno)));
  }

  // prettier-ignore
  salvarSala(): void {
    if (!this.podeGerenciar() || this.adminService.isLoading()) return;
    const bloco = this.form.bloco.trim(); const numero = this.form.numero.trim();
    const cap = Math.floor(Number(this.form.capacidade)); const turnos = this.formTurnos();
    if (!bloco || !numero || isNaN(cap) || cap < 1 || cap > 5000 || turnos.length === 0) return;
    const editando = this.salaEmEdicao();
    if (editando) {
      this.adminService.atualizarSala(editando.id, { bloco, numero, tipo: this.form.tipo, capacidade: cap, turnos_disponiveis: turnos, ativo: this.form.ativo }).subscribe({ next: () => { this.toast.sucesso(`Sala ${bloco} - ${numero} atualizada com sucesso.`); this.fecharModal(); this.carregar(); }, error: () => this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao atualizar sala.') });
      return;
    }
    if (this.campusId() <= 0) return;
    this.adminService.criarSala({ campus_id: this.campusId(), bloco, numero, tipo: this.form.tipo, capacidade: cap, turnos_disponiveis: turnos }).subscribe({ next: (nova) => { this.toast.sucesso(`Sala ${nova.bloco} - ${nova.numero} cadastrada com sucesso.`); this.fecharModal(); this.carregar(); }, error: () => this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao cadastrar sala.') });
  }
  // prettier-ignore
  confirmarExclusao(): void {
    const sala = this.salaParaExcluir();
    if (!this.isAdmin() || !sala || this.adminService.isLoading()) return;
    this.adminService.excluirSala(sala.id).subscribe({ next: () => { this.toast.sucesso(`Sala ${sala.bloco} - ${sala.numero} excluída com sucesso.`); this.salaParaExcluir.set(null); if (this.paginado().itens.length === 0 && this.paginaAtual() > 0) this.paginaAtual.update((p) => p - 1); this.carregar(); }, error: () => { this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao excluir sala.'); this.salaParaExcluir.set(null); } });
  }

  // prettier-ignore
  formatarTurnos = (turnos?: string[]): string => (turnos?.length ? turnos.map((t) => TURNO_LABELS[t] ?? t).join(', ') : 'Nenhum');
}
