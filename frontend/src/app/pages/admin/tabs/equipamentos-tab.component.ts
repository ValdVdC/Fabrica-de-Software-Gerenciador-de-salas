import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Link2, LucideAngularModule, Plus } from 'lucide-angular';
import { AdminService } from '../../../services/admin.service';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import {
  PaginationComponent,
  paginarLimitPlusOne,
} from '../../../shared/ui/pagination/pagination.component';
import { SelectComponent, SelectOption } from '../../../shared/ui/select/select.component';
import { TextareaComponent } from '../../../shared/ui/textarea/textarea.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';

@Component({
  selector: 'app-equipamentos-tab',
  standalone: true,
  // prettier-ignore
  imports: [FormsModule, DatePipe, LucideAngularModule, ModalComponent, PaginationComponent, SelectComponent, TextareaComponent, EmptyStateComponent],
  // prettier-ignore
  template: `
    @if (podeGerenciar()) {
      <div class="panel-card"><div class="admin-toolbar">
        <div class="toolbar-title-group"><h3>Catálogo de Equipamentos</h3><p class="section-desc">Gerencie os recursos físicos disponíveis e vincule-os às salas.</p></div>
        <div class="admin-toolbar-actions">
          <button type="button" class="btn-secondary" data-testid="btn-vincular-equip" [disabled]="adminService.isLoading()" (click)="abrirVinculo()"><lucide-angular [img]="icons.link" [size]="16" [strokeWidth]="2" aria-hidden="true" /> Vincular a Sala</button>
          <button type="button" class="btn-primary" data-testid="btn-novo-equip" [disabled]="adminService.isLoading()" (click)="abrirNovoEquip()"><lucide-angular [img]="icons.plus" [size]="16" [strokeWidth]="2" aria-hidden="true" /> Novo Equipamento</button>
        </div>
      </div></div>
    }
    <div class="table-card">
      @if (paginado().itens.length > 0) {
        <table class="data-table"><thead><tr><th scope="col">Equipamento</th><th scope="col">Descrição</th><th scope="col">Cadastro</th></tr></thead><tbody>
          @for (eq of paginado().itens; track eq.id) { <tr><td class="font-bold">{{ eq.nome }}</td><td>{{ eq.descricao || 'Sem descrição' }}</td><td class="tabular-nums">{{ eq.created_at | date: 'shortDate' }}</td></tr> }
        </tbody></table>
        <sigaas-pagination [paginaAtual]="paginaAtual()" [pageSize]="pageSize" [temProxima]="paginado().temProxima" [carregando]="adminService.isLoading()" [totalExibido]="paginado().itens.length" (paginaAlterada)="irParaPagina($event)" />
      } @else { <sigaas-empty-state icone="file" titulo="Nenhum equipamento cadastrado" descricao="Cadastre equipamentos para associá-los às salas do campus." [rotuloAcao]="podeGerenciar() ? 'Novo Equipamento' : undefined" (acaoAcionada)="abrirNovoEquip()" /> }
    </div>
    <sigaas-modal [aberto]="modalEquipAberto()" titulo="Novo Equipamento" largura="sm" [ocupado]="adminService.isLoading()" [temAlteracoes]="equipAlterado()" (fechado)="modalEquipAberto.set(false)">
      <form (ngSubmit)="cadastrarEquipamento()" class="modal-form">
        <div class="sigaas-field"><label class="sigaas-field-label" for="equip-nome">Nome do equipamento *</label><input id="equip-nome" type="text" [(ngModel)]="formEquipNome" (ngModelChange)="equipAlterado.set(true)" name="equipNome" required minlength="2" maxlength="100" placeholder="Ex: Projetor Multimídia" class="form-input" /></div>
        <sigaas-textarea id="equip-desc" rotulo="Descrição" placeholder="Especificações ou observações (opcional)…" [maxLength]="255" [(ngModel)]="formEquipDesc" (ngModelChange)="equipAlterado.set(true)" name="equipDesc" />
        <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="adminService.isLoading()" (click)="modalEquipAberto.set(false)">Cancelar</button><button type="submit" class="btn-primary" [disabled]="adminService.isLoading()">Cadastrar equipamento</button></footer>
      </form>
    </sigaas-modal>
    <sigaas-modal [aberto]="modalVincAberto()" titulo="Vincular Equipamento à Sala" largura="sm" [ocupado]="adminService.isLoading()" [temAlteracoes]="vincAlterado()" (fechado)="modalVincAberto.set(false)">
      <form (ngSubmit)="vincularEquipamento()" class="modal-form">
        <sigaas-select id="assoc-sala" rotulo="Sala" placeholder="Selecione a sala…" [opcoes]="salasOpcoes()" [pesquisavel]="true" [obrigatorio]="true" [(ngModel)]="formAssocSalaId" (ngModelChange)="vincAlterado.set(true)" name="assocSala" />
        <sigaas-select id="assoc-equip" rotulo="Equipamento" placeholder="Selecione o equipamento…" [opcoes]="equipamentosOpcoes()" [pesquisavel]="true" [obrigatorio]="true" [(ngModel)]="formAssocEquipId" (ngModelChange)="vincAlterado.set(true)" name="assocEquip" />
        <div class="sigaas-field"><label class="sigaas-field-label" for="assoc-qtd">Quantidade *</label><input id="assoc-qtd" type="number" [(ngModel)]="formAssocQtd" (ngModelChange)="vincAlterado.set(true)" name="assocQtd" required min="1" max="1000" class="form-input tabular-nums" /></div>
        <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="adminService.isLoading()" (click)="modalVincAberto.set(false)">Cancelar</button><button type="submit" class="btn-primary" [disabled]="adminService.isLoading() || !formAssocSalaId || !formAssocEquipId">Vincular equipamento</button></footer>
      </form>
    </sigaas-modal>
  `,
})
export class EquipamentosTabComponent implements OnInit {
  readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);
  readonly podeGerenciar = input<boolean>(false);
  readonly icons = { plus: Plus, link: Link2 };
  readonly pageSize = 20;
  readonly paginaAtual = signal(0);
  // prettier-ignore
  readonly paginado = computed(() => paginarLimitPlusOne(this.adminService.equipamentos(), this.pageSize));
  // prettier-ignore
  readonly salasOpcoes = computed<SelectOption<number>[]>(() => this.adminService.salas().map((s) => ({ valor: s.id, rotulo: `${s.bloco} - Sala ${s.numero}` })));
  // prettier-ignore
  readonly equipamentosOpcoes = computed<SelectOption<number>[]>(() => this.adminService.equipamentos().map((e) => ({ valor: e.id, rotulo: e.nome })));
  readonly modalEquipAberto = signal(false);
  readonly modalVincAberto = signal(false);
  readonly equipAlterado = signal(false);
  readonly vincAlterado = signal(false);
  formEquipNome = '';
  formEquipDesc = '';
  formAssocSalaId: number | null = null;
  formAssocEquipId: number | null = null;
  formAssocQtd = 1;

  ngOnInit(): void {
    this.carregar();
  }
  // prettier-ignore
  carregar(): void { this.adminService.listarEquipamentos(this.paginaAtual() * this.pageSize, this.pageSize + 1).subscribe({ error: () => {} }); }
  // prettier-ignore
  irParaPagina(pagina: number): void { this.paginaAtual.set(Math.max(0, pagina)); this.carregar(); }
  // prettier-ignore
  abrirNovoEquip(): void { if (!this.podeGerenciar()) return; this.formEquipNome = ''; this.formEquipDesc = ''; this.equipAlterado.set(false); this.modalEquipAberto.set(true); }
  // prettier-ignore
  abrirVinculo(): void { if (!this.podeGerenciar()) return; this.formAssocSalaId = null; this.formAssocEquipId = null; this.formAssocQtd = 1; this.vincAlterado.set(false); this.modalVincAberto.set(true); }

  // prettier-ignore
  cadastrarEquipamento(): void {
    if (!this.podeGerenciar() || this.adminService.isLoading()) return;
    const nome = this.formEquipNome.trim();
    if (!nome) return;
    this.adminService.criarEquipamento({ nome, descricao: this.formEquipDesc.trim() || undefined }).subscribe({
      next: (novo) => { this.toast.sucesso(`Equipamento '${novo.nome}' cadastrado com sucesso.`); this.modalEquipAberto.set(false); this.carregar(); },
      error: () => this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao cadastrar equipamento.'),
    });
  }

  // prettier-ignore
  vincularEquipamento(): void {
    if (!this.podeGerenciar() || this.adminService.isLoading() || !this.formAssocSalaId || !this.formAssocEquipId) return;
    const qtd = Math.floor(Number(this.formAssocQtd));
    if (isNaN(qtd) || qtd < 1 || qtd > 1000) return;
    this.adminService.associarEquipamento(this.formAssocSalaId, { equipamento_id: this.formAssocEquipId, quantidade: qtd }).subscribe({
      next: () => { this.toast.sucesso('Equipamento vinculado à sala com sucesso.'); this.modalVincAberto.set(false); },
      error: () => this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao vincular equipamento.'),
    });
  }
}
