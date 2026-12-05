import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Building2, LucideAngularModule, Pencil, Plus, UserX } from 'lucide-angular';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { AdminService, UsuarioRead } from '../../../services/admin.service';
import { AuthService, UserRole } from '../../../services/auth.service';
import { CampusService } from '../../../services/campus.service';
import { ConfirmDialogComponent } from '../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
// prettier-ignore
import { PaginationComponent, paginarLimitPlusOne } from '../../../shared/ui/pagination/pagination.component';
import { SelectComponent, SelectOption } from '../../../shared/ui/select/select.component';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToggleComponent } from '../../../shared/ui/toggle/toggle.component';

// prettier-ignore
const PERFIS_OPCOES: SelectOption<UserRole>[] = [{ valor: 'admin', rotulo: 'Administrador' }, { valor: 'coordenador', rotulo: 'Coordenador' }, { valor: 'secretaria', rotulo: 'Secretaria' }, { valor: 'professor', rotulo: 'Professor' }, { valor: 'aluno', rotulo: 'Aluno' }];
// prettier-ignore
const PERFIL_LABELS: Record<string, string> = { admin: 'Administrador', coordenador: 'Coordenador', secretaria: 'Secretaria', professor: 'Professor', aluno: 'Aluno' };

@Component({
  selector: 'app-usuarios-campi-tab',
  standalone: true,
  // prettier-ignore
  imports: [FormsModule, LucideAngularModule, ModalComponent, ConfirmDialogComponent, PaginationComponent, SelectComponent, ToggleComponent, StatusBadgeComponent, EmptyStateComponent],
  // prettier-ignore
  template: `
    <div class="panel-card"><div class="admin-toolbar">
      <div class="admin-toolbar-search"><label class="sigaas-field-label" for="busca-usuarios-input">Buscar usuários</label><input id="busca-usuarios-input" type="search" data-testid="busca-usuarios-input" [(ngModel)]="busca" (ngModelChange)="busca$.next($event)" name="buscaUsuarios" maxlength="100" placeholder="Pesquisar por nome ou e-mail…" class="form-input" /></div>
      @if (isAdmin()) { <div class="usuarios-campus-filter"><sigaas-select id="filtro-campus-usuarios" rotulo="Filtrar por campus" [opcoes]="filtroCampiOpcoes()" [pesquisavel]="true" [ngModel]="filtroCampusId()" (ngModelChange)="aoFiltrarCampus($event)" name="filtroCampus" /></div> }
      <div class="admin-toolbar-actions">
        @if (isAdmin()) { <button type="button" class="btn-secondary" data-testid="btn-novo-campus" [disabled]="campusService.isLoading()" (click)="abrirModalCampus()"><lucide-angular [img]="icons.building" [size]="16" [strokeWidth]="2" aria-hidden="true" /> Novo Campus</button> }
        <button type="button" class="btn-primary" data-testid="btn-novo-usuario" [disabled]="adminService.isLoading() || perfisPermitidos().length === 0" (click)="abrirCriacaoUsuario()"><lucide-angular [img]="icons.plus" [size]="16" [strokeWidth]="2" aria-hidden="true" /> Novo Usuário</button>
      </div>
    </div></div>

    <div class="table-card">
      @if (paginado().itens.length > 0) {
        <table class="data-table">
          <thead><tr><th scope="col">Nome</th><th scope="col">E-mail</th><th scope="col">Perfil</th><th scope="col">Campus</th><th scope="col">Status</th><th scope="col">Ações</th></tr></thead>
          <tbody>
            @for (u of paginado().itens; track u.id) {
              <tr>
                <td class="font-bold">{{ u.nome }}</td><td>{{ u.email }}</td><td><span class="badge">{{ rotuloPerfil(u.perfil) }}</span></td><td>{{ nomeCampus(u.campus_id) }}</td>
                <td><sigaas-status-badge [variante]="u.ativo ? 'success' : 'neutral'" [texto]="u.ativo ? 'Ativo' : 'Inativo'" [icone]="u.ativo ? 'check' : 'info'" /></td>
                <td>@if (podeEditarUsuario(u)) { <div class="actions-cell">
                  <button type="button" class="btn-action btn-edit" (click)="abrirEdicaoUsuario(u)" [disabled]="adminService.isLoading()"><lucide-angular [img]="icons.edit" [size]="14" aria-hidden="true" /> Editar</button>
                  @if (podeDesativarUsuario(u)) { <button type="button" class="btn-action btn-delete" data-testid="btn-desativar-usuario" (click)="usuarioParaDesativar.set(u)" [disabled]="adminService.isLoading()"><lucide-angular [img]="icons.deactivate" [size]="14" aria-hidden="true" /> Desativar</button> }
                </div> } @else { <span>-</span> }</td>
              </tr>
            }
          </tbody>
        </table>
        <sigaas-pagination [paginaAtual]="paginaAtual()" [pageSize]="pageSize" [temProxima]="paginado().temProxima" [carregando]="adminService.isLoading()" [totalExibido]="paginado().itens.length" (paginaAlterada)="irParaPagina($event)" />
      } @else { <sigaas-empty-state icone="search" titulo="Nenhum usuário encontrado" descricao="Não há usuários correspondentes aos filtros informados." [rotuloAcao]="perfisPermitidos().length > 0 ? 'Novo Usuário' : undefined" (acaoAcionada)="abrirCriacaoUsuario()" /> }
    </div>

    @if (isAdmin()) {
      <section class="campi-section" aria-label="Gestão de Campi">
        <div class="campi-section-header"><h3>Campi Cadastrados</h3></div>
        <div class="table-card">
          @if (campusService.campi().length > 0) {
            <table class="data-table">
              <thead><tr><th scope="col">Nome</th><th scope="col">Cidade</th><th scope="col">Endereço</th><th scope="col">Status</th></tr></thead>
              <tbody>
                @for (c of campusService.campi(); track c.id) {
                  <tr><td class="font-bold">{{ c.nome }}</td><td>{{ c.cidade }}</td><td>{{ c.endereco }}</td><td><sigaas-status-badge [variante]="c.ativo ? 'success' : 'neutral'" [texto]="c.ativo ? 'Ativo' : 'Inativo'" [icone]="c.ativo ? 'check' : 'info'" /></td></tr>
                }
              </tbody>
            </table>
          } @else { <sigaas-empty-state icone="building" titulo="Nenhum campus cadastrado" descricao="Cadastre o primeiro campus institucional para habilitar alocações." rotuloAcao="Novo Campus" (acaoAcionada)="abrirModalCampus()" /> }
        </div>
      </section>
    }

    <sigaas-modal [aberto]="modalUsuarioAberto()" [titulo]="usuarioEmEdicao() ? 'Editar Usuário' : 'Novo Usuário'" [ocupado]="adminService.isLoading()" [temAlteracoes]="formUsuarioAlterado()" (fechado)="fecharModalUsuario()">
      <form (ngSubmit)="salvarUsuario()" class="modal-form">
        <div class="modal-form-grid">
          <div class="sigaas-field"><label class="sigaas-field-label" for="usuario-nome">Nome completo *</label><input id="usuario-nome" type="text" [(ngModel)]="formUsuario.nome" (ngModelChange)="formUsuarioAlterado.set(true)" name="nome" required minlength="2" maxlength="150" autocomplete="name" class="form-input" /></div>
          <div class="sigaas-field"><label class="sigaas-field-label" for="usuario-email">E-mail institucional *</label><input id="usuario-email" type="email" [(ngModel)]="formUsuario.email" (ngModelChange)="formUsuarioAlterado.set(true)" name="email" required maxlength="255" autocomplete="email" spellcheck="false" class="form-input" /></div>
          @if (!usuarioEmEdicao()) { <div class="sigaas-field"><label class="sigaas-field-label" for="usuario-senha">Senha inicial *</label><input id="usuario-senha" type="password" [(ngModel)]="formUsuario.senha" (ngModelChange)="formUsuarioAlterado.set(true)" name="senha" required minlength="6" autocomplete="new-password" class="form-input" /></div> }
          <sigaas-select id="usuario-perfil" rotulo="Perfil de acesso" [opcoes]="perfisPermitidos()" [(ngModel)]="formUsuario.perfil" (ngModelChange)="formUsuarioAlterado.set(true)" name="perfil" [obrigatorio]="true" [desabilitado]="editandoProprioUsuario()" />
          @if (!usuarioEmEdicao() && isAdmin()) { <sigaas-select id="usuario-campus" rotulo="Campus" [opcoes]="campiOpcoes()" [pesquisavel]="true" [(ngModel)]="formUsuario.campus_id" (ngModelChange)="formUsuarioAlterado.set(true)" name="campusId" [obrigatorio]="true" /> }
        </div>
        @if (usuarioEmEdicao()) { <sigaas-toggle id="usuario-ativo" rotulo="Usuário ativo" descricao="Usuários inativos não podem autenticar no sistema." [(ngModel)]="formUsuario.ativo" (ngModelChange)="formUsuarioAlterado.set(true)" name="ativo" [desabilitado]="editandoProprioUsuario()" /> }
        <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="adminService.isLoading()" (click)="fecharModalUsuario()">Cancelar</button><button type="submit" class="btn-primary" [disabled]="adminService.isLoading()">{{ usuarioEmEdicao() ? 'Salvar alterações' : 'Cadastrar usuário' }}</button></footer>
      </form>
    </sigaas-modal>

    <sigaas-modal [aberto]="modalCampusAberto()" titulo="Novo Campus" [ocupado]="campusService.isLoading()" [temAlteracoes]="formCampusAlterado()" (fechado)="fecharModalCampus()">
      <form (ngSubmit)="salvarCampus()" class="modal-form">
        <div class="modal-form-grid">
          <div class="sigaas-field"><label class="sigaas-field-label" for="campus-nome">Nome do campus *</label><input id="campus-nome" type="text" [(ngModel)]="formCampus.nome" (ngModelChange)="formCampusAlterado.set(true)" name="campusNome" required minlength="2" maxlength="150" class="form-input" /></div>
          <div class="sigaas-field"><label class="sigaas-field-label" for="campus-cidade">Cidade *</label><input id="campus-cidade" type="text" [(ngModel)]="formCampus.cidade" (ngModelChange)="formCampusAlterado.set(true)" name="campusCidade" required minlength="2" maxlength="100" class="form-input" /></div>
        </div>
        <div class="sigaas-field"><label class="sigaas-field-label" for="campus-endereco">Endereço *</label><input id="campus-endereco" type="text" [(ngModel)]="formCampus.endereco" (ngModelChange)="formCampusAlterado.set(true)" name="campusEndereco" required minlength="2" maxlength="255" class="form-input" /></div>
        <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="campusService.isLoading()" (click)="fecharModalCampus()">Cancelar</button><button type="submit" class="btn-primary" [disabled]="campusService.isLoading()">Cadastrar campus</button></footer>
      </form>
    </sigaas-modal>

    <sigaas-confirm-dialog [aberto]="!!usuarioParaDesativar()" titulo="Desativar usuário" mensagem="O usuário perderá acesso ao sistema imediatamente até ser reativado." [detalheObjeto]="usuarioParaDesativar() ? usuarioParaDesativar()!.nome + ' (' + usuarioParaDesativar()!.email + ')' : undefined" rotuloConfirmar="Desativar usuário" variante="danger" [ocupado]="adminService.isLoading()" (confirmado)="confirmarDesativacao()" (cancelado)="usuarioParaDesativar.set(null)" />
  `,
})
export class UsuariosCampiTabComponent implements OnInit {
  readonly adminService = inject(AdminService);
  readonly authService = inject(AuthService);
  readonly campusService = inject(CampusService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly campusId = input<number>(0);
  readonly isAdmin = computed(() => this.authService.isAdminOnly());
  // prettier-ignore
  readonly effectiveCampusId = computed(() => this.campusId() > 0 ? this.campusId() : (this.authService.currentUser()?.campus_id ?? 0));
  readonly icons = { plus: Plus, edit: Pencil, deactivate: UserX, building: Building2 };
  readonly pageSize = 20;
  readonly paginaAtual = signal(0);
  readonly filtroCampusId = signal<number | null>(null);
  // prettier-ignore
  readonly paginado = computed(() => paginarLimitPlusOne(this.adminService.usuarios(), this.pageSize));
  readonly busca$ = new Subject<string>();
  private readonly carregar$ = new Subject<void>();
  busca = '';

  // prettier-ignore
  readonly perfisPermitidos = computed<SelectOption<UserRole>[]>(() => {
    const role = this.authService.currentRole();
    if (role === 'admin') return PERFIS_OPCOES;
    if (role === 'coordenador') return PERFIS_OPCOES.filter((p) => ['secretaria', 'professor', 'aluno'].includes(p.valor));
    if (role === 'secretaria') return PERFIS_OPCOES.filter((p) => ['professor', 'aluno'].includes(p.valor));
    return [];
  });
  // prettier-ignore
  readonly campiOpcoes = computed<SelectOption<number>[]>(() => this.campusService.campi().map((c) => ({ valor: c.id, rotulo: `${c.nome} (${c.cidade})` })));
  // prettier-ignore
  readonly filtroCampiOpcoes = computed<SelectOption<number | null>[]>(() => [{ valor: null, rotulo: 'Todos os campi' }, ...this.campiOpcoes()]);

  readonly modalUsuarioAberto = signal(false);
  readonly usuarioEmEdicao = signal<UsuarioRead | null>(null);
  readonly usuarioParaDesativar = signal<UsuarioRead | null>(null);
  readonly formUsuarioAlterado = signal(false);
  // prettier-ignore
  readonly editandoProprioUsuario = computed(() => this.usuarioEmEdicao()?.id === this.authService.currentUser()?.id);
  // prettier-ignore
  formUsuario = { nome: '', email: '', senha: '', perfil: 'aluno' as UserRole, campus_id: 0, ativo: true };

  readonly modalCampusAberto = signal(false);
  readonly formCampusAlterado = signal(false);
  formCampus = { nome: '', cidade: '', endereco: '' };

  // prettier-ignore
  constructor() {
    this.busca$.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe(() => { this.paginaAtual.set(0); this.carregarUsuarios(); });
    this.carregar$.pipe(
      switchMap(() => {
        const cid = this.isAdmin() ? (this.filtroCampusId() ?? undefined) : (this.effectiveCampusId() > 0 ? this.effectiveCampusId() : undefined);
        return this.adminService.listarUsuarios(cid, this.busca, this.paginaAtual() * this.pageSize, this.pageSize + 1).pipe(
          catchError(() => { this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao carregar usuários.'); return of([]); }),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe();
  }

  // prettier-ignore
  ngOnInit(): void {
    if (this.campusService.campi().length === 0) {
      this.campusService.listarCampi().subscribe({ error: () => this.toast.erro(this.campusService.errorMessage() ?? 'Erro ao carregar campi.') });
    }
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.carregar$.next();
  }

  // prettier-ignore
  aoFiltrarCampus(novoCampusId: number | null): void { this.filtroCampusId.set(novoCampusId); this.paginaAtual.set(0); this.carregarUsuarios(); }
  // prettier-ignore
  irParaPagina(pagina: number): void { this.paginaAtual.set(Math.max(0, pagina)); this.carregarUsuarios(); }
  rotuloPerfil(perfil: string): string {
    return PERFIL_LABELS[perfil] ?? perfil;
  }
  // prettier-ignore
  nomeCampus(cid: number | null): string { return !cid || cid <= 0 ? 'Sem campus' : (this.campusService.campiMap().get(cid) ?? `Campus #${cid}`); }

  podeEditarUsuario(u: UsuarioRead): boolean {
    const role = this.authService.currentRole();
    if (role === 'admin') return true;
    if (role === 'coordenador') return u.perfil !== 'admin' && u.perfil !== 'coordenador';
    if (role === 'secretaria') return u.perfil === 'professor' || u.perfil === 'aluno';
    return false;
  }

  podeDesativarUsuario(u: UsuarioRead): boolean {
    return u.ativo && u.id !== this.authService.currentUser()?.id && this.podeEditarUsuario(u);
  }

  // prettier-ignore
  abrirCriacaoUsuario(): void {
    const permitidos = this.perfisPermitidos();
    if (permitidos.length === 0) return;
    const defaultCampus = this.filtroCampusId() || this.effectiveCampusId() || this.campusService.campi()[0]?.id || 0;
    this.usuarioEmEdicao.set(null);
    this.formUsuario = { nome: '', email: '', senha: '', perfil: permitidos[permitidos.length - 1].valor, campus_id: defaultCampus, ativo: true };
    this.formUsuarioAlterado.set(false);
    this.modalUsuarioAberto.set(true);
  }

  // prettier-ignore
  abrirEdicaoUsuario(u: UsuarioRead): void {
    if (!this.podeEditarUsuario(u)) return;
    this.usuarioEmEdicao.set(u);
    this.formUsuario = { nome: u.nome, email: u.email, senha: '', perfil: u.perfil as UserRole, campus_id: u.campus_id ?? 0, ativo: u.ativo };
    this.formUsuarioAlterado.set(false);
    this.modalUsuarioAberto.set(true);
  }

  // prettier-ignore
  fecharModalUsuario(): void { this.modalUsuarioAberto.set(false); this.usuarioEmEdicao.set(null); this.formUsuarioAlterado.set(false); }

  // prettier-ignore
  salvarUsuario(): void {
    if (this.adminService.isLoading()) return;
    const nome = this.formUsuario.nome.trim();
    const email = this.formUsuario.email.trim().toLowerCase();
    if (nome.length < 2 || !email.includes('@')) { this.toast.erro('Informe nome (mín. 2 caracteres) e e-mail válido.'); return; }
    const editando = this.usuarioEmEdicao();
    if (editando) {
      const payload = this.editandoProprioUsuario() ? { nome, email } : { nome, email, perfil: this.formUsuario.perfil, ativo: this.formUsuario.ativo };
      this.adminService.atualizarUsuario(editando.id, payload).subscribe({ next: () => { this.toast.sucesso(`Usuário ${nome} atualizado com sucesso.`); this.fecharModalUsuario(); this.carregarUsuarios(); }, error: () => this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao atualizar usuário.') });
      return;
    }
    const cid = this.isAdmin() ? this.formUsuario.campus_id : this.effectiveCampusId();
    if (cid <= 0 || this.formUsuario.senha.length < 6) { this.toast.erro('Selecione um campus e informe senha com ao menos 6 caracteres.'); return; }
    this.adminService.criarUsuario({ campus_id: cid, nome, email, perfil: this.formUsuario.perfil, senha: this.formUsuario.senha }).subscribe({ next: () => { this.toast.sucesso(`Usuário ${nome} cadastrado com sucesso.`); this.fecharModalUsuario(); this.carregarUsuarios(); }, error: () => this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao cadastrar usuário.') });
  }

  // prettier-ignore
  confirmarDesativacao(): void {
    const u = this.usuarioParaDesativar();
    if (!u || this.adminService.isLoading()) return;
    this.adminService.atualizarUsuario(u.id, { ativo: false }).subscribe({ next: () => { this.toast.sucesso(`Usuário ${u.nome} desativado com sucesso.`); this.usuarioParaDesativar.set(null); this.carregarUsuarios(); }, error: () => { this.toast.erro(this.adminService.errorMessage() ?? 'Erro ao desativar usuário.'); this.usuarioParaDesativar.set(null); } });
  }

  // prettier-ignore
  abrirModalCampus(): void { if (!this.isAdmin()) return; this.formCampus = { nome: '', cidade: '', endereco: '' }; this.formCampusAlterado.set(false); this.modalCampusAberto.set(true); }
  // prettier-ignore
  fecharModalCampus(): void { this.modalCampusAberto.set(false); this.formCampusAlterado.set(false); }

  // prettier-ignore
  salvarCampus(): void {
    if (!this.isAdmin() || this.campusService.isLoading()) return;
    const nome = this.formCampus.nome.trim(); const cidade = this.formCampus.cidade.trim(); const endereco = this.formCampus.endereco.trim();
    if (nome.length < 2 || cidade.length < 2 || endereco.length < 2) { this.toast.erro('Preencha nome, cidade e endereço com ao menos 2 caracteres.'); return; }
    this.campusService.criarCampus({ nome, cidade, endereco }).subscribe({ next: () => { this.toast.sucesso(`Campus ${nome} cadastrado com sucesso.`); this.fecharModalCampus(); }, error: () => this.toast.erro(this.campusService.errorMessage() ?? 'Erro ao cadastrar campus.') });
  }
}
