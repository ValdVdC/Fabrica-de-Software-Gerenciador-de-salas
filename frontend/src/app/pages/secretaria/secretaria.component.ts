import { Component, OnInit, inject, signal, computed, effect, DestroyRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Observable,
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  of,
  switchMap,
} from 'rxjs';
import { LucideAngularModule, Pencil, Plus, XCircle } from 'lucide-angular';
// prettier-ignore
import { SecretariaService, Curso, CursoCreate, Disciplina, DisciplinaCreate, Turma, TurmaCreate, TurmaUpdate, Matricula, MatriculaCreate, TurnoType } from '../../services/secretaria.service';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { ConfirmDialogComponent } from '../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { ModalComponent } from '../../shared/ui/modal/modal.component';
// prettier-ignore
import { PaginationComponent, paginarLimitPlusOne } from '../../shared/ui/pagination/pagination.component';
import { SelectComponent, SelectOption } from '../../shared/ui/select/select.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';
import { ToastService } from '../../shared/ui/toast/toast.service';

// prettier-ignore
const TURNOS_OPCOES: SelectOption<TurnoType>[] = [
  { valor: 'matutino', rotulo: 'Matutino' }, { valor: 'vespertino', rotulo: 'Vespertino' },
  { valor: 'noturno', rotulo: 'Noturno' }, { valor: 'integral', rotulo: 'Integral' },
];
type AbaSec = 'cursos' | 'disciplinas' | 'turmas' | 'matriculas' | 'resumo';
type AbaPaginada = Exclude<AbaSec, 'resumo'>;

@Component({
  selector: 'app-secretaria',
  standalone: true,
  // prettier-ignore
  imports: [FormsModule, DatePipe, LucideAngularModule, ModalComponent, ConfirmDialogComponent, PaginationComponent, SelectComponent, StatusBadgeComponent, EmptyStateComponent],
  // prettier-ignore
  template: `
    <div class="admin-container">
      <header class="admin-header"><h2>Gestão Acadêmica e Secretaria</h2><p>Administração de cursos, catálogo de disciplinas, turmas e matrículas discentes.</p></header>
      <nav class="tabs-nav" aria-label="Abas">
        <button type="button" [class.active]="abaAtiva() === 'cursos'" (click)="selecionarAba('cursos')">Cursos</button>
        <button type="button" [class.active]="abaAtiva() === 'disciplinas'" (click)="selecionarAba('disciplinas')">Disciplinas</button>
        <button type="button" [class.active]="abaAtiva() === 'turmas'" (click)="selecionarAba('turmas')">Turmas</button>
        <button type="button" [class.active]="abaAtiva() === 'matriculas'" (click)="selecionarAba('matriculas')">Matrículas</button>
        <button type="button" [class.active]="abaAtiva() === 'resumo'" (click)="selecionarAba('resumo')">Métricas</button>
      </nav>
      @if (campusId <= 0) { <div class="alert alert-error">Campus não identificado para o usuário autenticado.</div> }
      @if (secretariaService.errorMessage()) { <div class="alert alert-error">{{ secretariaService.errorMessage() }}</div> }
      @if (mensagemSucesso()) { <div class="alert alert-success">{{ mensagemSucesso() }}</div> }

      @if (abaAtiva() === 'cursos') {
        @if (podeEditar()) { <div class="panel-card"><div class="admin-toolbar"><span class="stat-label">Catálogo de cursos do campus</span><div class="admin-toolbar-actions"><button type="button" class="btn-primary" data-testid="btn-novo-curso" [disabled]="campusId <= 0 || secretariaService.isLoading()" (click)="abrirModal('curso')"><lucide-angular [img]="icons.plus" [size]="16" aria-hidden="true" /> Novo Curso</button></div></div></div> }
        <div class="table-card">
          @if (cursosPaginados().itens.length > 0) {
            <table class="data-table">
              <thead><tr><th scope="col">ID</th><th scope="col">Nome do Curso</th><th scope="col">Código</th></tr></thead>
              <tbody>@for (c of cursosPaginados().itens; track c.id) { <tr><td class="tabular-nums">#{{ c.id }}</td><td class="font-bold">{{ c.nome }}</td><td><span class="badge">{{ c.codigo }}</span></td></tr> }</tbody>
            </table>
            <sigaas-pagination [paginaAtual]="paginas().cursos" [pageSize]="pageSize" [temProxima]="cursosPaginados().temProxima" [carregando]="secretariaService.isLoading()" [totalExibido]="cursosPaginados().itens.length" (paginaAlterada)="irParaPagina('cursos', $event)" />
          } @else { <sigaas-empty-state icone="file" titulo="Nenhum curso cadastrado" descricao="Não há cursos cadastrados neste campus." [rotuloAcao]="podeEditar() && campusId > 0 ? 'Novo Curso' : undefined" (acaoAcionada)="abrirModal('curso')" /> }
        </div>
      }

      @if (abaAtiva() === 'disciplinas') {
        @if (podeEditar()) { <div class="panel-card"><div class="admin-toolbar"><span class="stat-label">Componentes curriculares</span><div class="admin-toolbar-actions"><button type="button" class="btn-primary" data-testid="btn-nova-disciplina" [disabled]="campusId <= 0 || secretariaService.isLoading()" (click)="abrirModal('disciplina')"><lucide-angular [img]="icons.plus" [size]="16" aria-hidden="true" /> Nova Disciplina</button></div></div></div> }
        <div class="table-card">
          @if (disciplinasPaginadas().itens.length > 0) {
            <table class="data-table">
              <thead><tr><th scope="col">ID</th><th scope="col">Disciplina</th><th scope="col">Código</th><th scope="col">Carga Horária</th><th scope="col">Curso</th></tr></thead>
              <tbody>@for (d of disciplinasPaginadas().itens; track d.id) { <tr><td class="tabular-nums">#{{ d.id }}</td><td class="font-bold">{{ d.nome }}</td><td><span class="badge">{{ d.codigo }}</span></td><td class="tabular-nums">{{ d.carga_horaria }}h</td><td>{{ nomeCurso(d.curso_id) }}</td></tr> }</tbody>
            </table>
            <sigaas-pagination [paginaAtual]="paginas().disciplinas" [pageSize]="pageSize" [temProxima]="disciplinasPaginadas().temProxima" [carregando]="secretariaService.isLoading()" [totalExibido]="disciplinasPaginadas().itens.length" (paginaAlterada)="irParaPagina('disciplinas', $event)" />
          } @else { <sigaas-empty-state icone="file" titulo="Nenhuma disciplina cadastrada" descricao="Não há disciplinas registradas neste campus." [rotuloAcao]="podeEditar() && campusId > 0 ? 'Nova Disciplina' : undefined" (acaoAcionada)="abrirModal('disciplina')" /> }
        </div>
      }

      @if (abaAtiva() === 'turmas') {
        <div class="panel-card"><div class="admin-toolbar">
          <div class="admin-toolbar-search"><label class="sigaas-field-label" for="busca-turmas-input">Buscar turmas</label><input id="busca-turmas-input" type="search" data-testid="busca-turmas-input" [(ngModel)]="buscaTurmas" (ngModelChange)="aoDigitarBuscaTurmas($event)" name="buscaTurmas" maxlength="100" placeholder="Pesquisar por período ou disciplina…" class="form-input" /></div>
          <div class="sec-filter-select"><sigaas-select id="filtro-disc-turma" rotulo="Disciplina" [opcoes]="disciplinasFiltroOpcoes()" [pesquisavel]="true" [(ngModel)]="filtroDiscTurmaId" (ngModelChange)="filtrarTurmas(true)" name="filtroDiscTurma" /></div>
          @if (podeEditar()) { <div class="admin-toolbar-actions"><button type="button" class="btn-primary" data-testid="btn-nova-turma" [disabled]="campusId <= 0 || secretariaService.isLoading()" (click)="abrirModal('turma')"><lucide-angular [img]="icons.plus" [size]="16" aria-hidden="true" /> Nova Turma</button></div> }
        </div></div>
        <div class="table-card">
          @if (turmasPaginadas().itens.length > 0) {
            <table class="data-table">
              <thead><tr><th scope="col">ID</th><th scope="col">Disciplina</th><th scope="col">Período</th><th scope="col">Turno</th><th scope="col">Matriculados</th><th scope="col">Docente</th><th scope="col">Ações</th></tr></thead>
              <tbody>@for (t of turmasPaginadas().itens; track t.id) {
                <tr>
                  <td class="tabular-nums">#{{ t.id }}</td><td class="font-bold">{{ nomeDisciplina(t.disciplina_id) }}</td><td class="tabular-nums">{{ t.periodo_letivo }}</td><td><span class="badge">{{ t.turno_preferido }}</span></td><td class="tabular-nums font-bold">{{ t.num_matriculados }}</td><td>{{ nomeUsuario(t.professor_id, 'Prof.') }}</td>
                  <td>@if (podeEditar()) { <button type="button" class="btn-action btn-edit" [attr.data-testid]="'btn-editar-turma-' + t.id" [disabled]="secretariaService.isLoading()" (click)="abrirEdicaoTurma(t)"><lucide-angular [img]="icons.edit" [size]="14" aria-hidden="true" /> Editar</button> } @else { <span>-</span> }</td>
                </tr>
              }</tbody>
            </table>
            <sigaas-pagination [paginaAtual]="paginas().turmas" [pageSize]="pageSize" [temProxima]="turmasPaginadas().temProxima" [carregando]="secretariaService.isLoading()" [totalExibido]="turmasPaginadas().itens.length" (paginaAlterada)="irParaPagina('turmas', $event)" />
          } @else { <sigaas-empty-state icone="search" titulo="Nenhuma turma encontrada" descricao="Não há turmas cadastradas para os filtros aplicados." [rotuloAcao]="podeEditar() && campusId > 0 ? 'Nova Turma' : undefined" (acaoAcionada)="abrirModal('turma')" /> }
        </div>
      }

      @if (abaAtiva() === 'matriculas') {
        @if (podeEditar()) { <div class="panel-card"><div class="admin-toolbar"><span class="stat-label">Inscrições discentes em turmas</span><div class="admin-toolbar-actions"><button type="button" class="btn-primary" data-testid="btn-nova-matricula" [disabled]="campusId <= 0 || secretariaService.isLoading()" (click)="abrirModal('matricula')"><lucide-angular [img]="icons.plus" [size]="16" aria-hidden="true" /> Nova Matrícula</button></div></div></div> }
        <div class="table-card">
          @if (matriculasPaginadas().itens.length > 0) {
            <table class="data-table">
              <thead><tr><th scope="col">ID</th><th scope="col">Aluno</th><th scope="col">Turma</th><th scope="col">Status</th><th scope="col">Data</th><th scope="col">Ações</th></tr></thead>
              <tbody>@for (m of matriculasPaginadas().itens; track m.id) {
                <tr>
                  <td class="tabular-nums">#{{ m.id }}</td><td>{{ nomeUsuario(m.aluno_id, 'Aluno') }}</td><td>{{ rotuloTurma(m.turma_id) }}</td>
                  <td><sigaas-status-badge [variante]="m.status === 'ativa' ? 'success' : 'danger'" [texto]="m.status" [icone]="m.status === 'ativa' ? 'check' : 'alert'" /></td>
                  <td class="tabular-nums">{{ m.data_matricula | date:'shortDate' }}</td>
                  <td>@if (podeEditar() && m.status === 'ativa') { <button type="button" [attr.data-testid]="'btn-cancelar-matricula-' + m.id" class="btn-action btn-delete" [disabled]="secretariaService.isLoading()" (click)="matriculaParaCancelar.set(m)"><lucide-angular [img]="icons.cancel" [size]="14" aria-hidden="true" /> Cancelar</button> } @else { <span>-</span> }</td>
                </tr>
              }</tbody>
            </table>
            <sigaas-pagination [paginaAtual]="paginas().matriculas" [pageSize]="pageSize" [temProxima]="matriculasPaginadas().temProxima" [carregando]="secretariaService.isLoading()" [totalExibido]="matriculasPaginadas().itens.length" (paginaAlterada)="irParaPagina('matriculas', $event)" />
          } @else { <sigaas-empty-state icone="file" titulo="Nenhuma matrícula registrada" descricao="Não há matrículas registradas neste campus." [rotuloAcao]="podeEditar() && campusId > 0 ? 'Nova Matrícula' : undefined" (acaoAcionada)="abrirModal('matricula')" /> }
        </div>
      }

      @if (abaAtiva() === 'resumo') {
        <div class="stats-grid">
          <div class="stat-card"><span class="stat-label">Total de Cursos</span><span class="stat-value tabular-nums">{{ totalCursos() }}</span><small>Ofertas ativas no campus</small></div>
          <div class="stat-card"><span class="stat-label">Disciplinas Cadastradas</span><span class="stat-value tabular-nums">{{ totalDisciplinas() }}</span><small>Componentes curriculares</small></div>
          <div class="stat-card"><span class="stat-label">Turmas Abertas</span><span class="stat-value tabular-nums">{{ totalTurmas() }}</span><small>Turmas do período</small></div>
          <div class="stat-card"><span class="stat-label">Matrículas Efetivadas</span><span class="stat-value tabular-nums">{{ totalMatriculas() }}</span><small>Inscrições em turmas</small></div>
        </div>
      }

      <sigaas-modal [aberto]="modalAberto() === 'curso'" titulo="Cadastrar Novo Curso" [ocupado]="secretariaService.isLoading()" [temAlteracoes]="formAlterado()" (fechado)="fecharModal()">
        <form (ngSubmit)="cadastrarCurso()" class="modal-form">
          <div class="modal-form-grid">
            <div class="sigaas-field"><label class="sigaas-field-label" for="curso-nome">Nome do curso *</label><input id="curso-nome" type="text" [(ngModel)]="formCursoNome" (ngModelChange)="formAlterado.set(true)" name="cursoNome" required maxlength="100" placeholder="Ex: Engenharia" class="form-input" /></div>
            <div class="sigaas-field"><label class="sigaas-field-label" for="curso-codigo">Código *</label><input id="curso-codigo" type="text" [(ngModel)]="formCursoCodigo" (ngModelChange)="formAlterado.set(true)" name="cursoCodigo" required maxlength="20" placeholder="Ex: ENG" class="form-input" /></div>
          </div>
          <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="secretariaService.isLoading()" (click)="fecharModal()">Cancelar</button><button type="submit" class="btn-primary" [disabled]="secretariaService.isLoading() || campusId <= 0 || !formCursoNome.trim() || !formCursoCodigo.trim()">Salvar Curso</button></footer>
        </form>
      </sigaas-modal>

      <sigaas-modal [aberto]="modalAberto() === 'disciplina'" titulo="Nova Disciplina" [ocupado]="secretariaService.isLoading()" [temAlteracoes]="formAlterado()" (fechado)="fecharModal()">
        <form (ngSubmit)="cadastrarDisciplina()" class="modal-form">
          <sigaas-select id="disc-curso" rotulo="Curso" [opcoes]="cursosOpcoes()" [pesquisavel]="true" [(ngModel)]="formDiscCursoId" (ngModelChange)="formAlterado.set(true)" name="discCurso" [obrigatorio]="true" />
          <div class="modal-form-grid">
            <div class="sigaas-field"><label class="sigaas-field-label" for="disc-nome">Nome *</label><input id="disc-nome" type="text" [(ngModel)]="formDiscNome" (ngModelChange)="formAlterado.set(true)" name="discNome" required maxlength="100" placeholder="Ex: Algoritmos" class="form-input" /></div>
            <div class="sigaas-field"><label class="sigaas-field-label" for="disc-codigo">Código *</label><input id="disc-codigo" type="text" [(ngModel)]="formDiscCodigo" (ngModelChange)="formAlterado.set(true)" name="discCodigo" required maxlength="20" placeholder="Ex: ALG1" class="form-input" /></div>
            <div class="sigaas-field"><label class="sigaas-field-label" for="disc-carga">Carga Horária (h) *</label><input id="disc-carga" type="number" [(ngModel)]="formDiscCarga" (ngModelChange)="formAlterado.set(true)" name="discCarga" min="1" max="1000" class="form-input tabular-nums" /></div>
          </div>
          <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="secretariaService.isLoading()" (click)="fecharModal()">Cancelar</button><button type="submit" class="btn-primary" [disabled]="secretariaService.isLoading() || campusId <= 0 || !formDiscCursoId || !formDiscNome.trim() || !formDiscCodigo.trim()">Salvar Disciplina</button></footer>
        </form>
      </sigaas-modal>

      <sigaas-modal [aberto]="modalAberto() === 'turma'" [titulo]="turmaEmEdicao() ? 'Editar Turma #' + turmaEmEdicao()!.id : 'Nova Turma Semestral'" [ocupado]="secretariaService.isLoading()" [temAlteracoes]="formAlterado()" (fechado)="fecharModal()">
        <form (ngSubmit)="turmaEmEdicao() ? atualizarTurma() : cadastrarTurma()" class="modal-form">
          @if (!turmaEmEdicao()) { <sigaas-select id="turma-disc" rotulo="Disciplina" [opcoes]="disciplinasOpcoes()" [pesquisavel]="true" [(ngModel)]="formTurmaDiscId" (ngModelChange)="formAlterado.set(true)" name="turmaDisc" [obrigatorio]="true" /> }
          <div class="modal-form-grid">
            @if (!turmaEmEdicao()) { <div class="sigaas-field"><label class="sigaas-field-label" for="turma-periodo">Período letivo *</label><input id="turma-periodo" type="text" [(ngModel)]="formTurmaPeriodo" (ngModelChange)="formAlterado.set(true)" name="turmaPeriodo" required maxlength="10" placeholder="Ex: 2026.1" class="form-input" /></div> }
            <sigaas-select id="turma-turno" rotulo="Turno preferido" [opcoes]="turnosOpcoes" [(ngModel)]="formTurmaTurno" (ngModelChange)="formAlterado.set(true)" name="turmaTurno" [obrigatorio]="true" />
            <sigaas-select id="turma-prof" rotulo="Docente responsável" [opcoes]="professoresOpcoes()" [pesquisavel]="true" [(ngModel)]="formTurmaProfId" (ngModelChange)="formAlterado.set(true)" name="turmaProf" />
          </div>
          <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="secretariaService.isLoading()" (click)="fecharModal()">Cancelar</button><button type="submit" class="btn-primary" [disabled]="secretariaService.isLoading() || campusId <= 0 || (!turmaEmEdicao() && (!formTurmaDiscId || !formTurmaPeriodo.trim()))">{{ turmaEmEdicao() ? 'Salvar Alterações' : 'Criar Turma' }}</button></footer>
        </form>
      </sigaas-modal>

      <sigaas-modal [aberto]="modalAberto() === 'matricula'" titulo="Matricular Aluno em Turma" [ocupado]="secretariaService.isLoading()" [temAlteracoes]="formAlterado()" (fechado)="fecharModal()">
        <form (ngSubmit)="matricularAluno()" class="modal-form">
          <sigaas-select id="mat-turma" rotulo="Turma" [opcoes]="turmasOpcoes()" [pesquisavel]="true" [(ngModel)]="formMatTurmaId" (ngModelChange)="formAlterado.set(true)" name="matTurma" [obrigatorio]="true" />
          <sigaas-select id="mat-aluno" rotulo="Aluno" [opcoes]="alunosOpcoes()" [pesquisavel]="true" [(ngModel)]="formMatAlunoId" (ngModelChange)="formAlterado.set(true)" name="matAluno" [obrigatorio]="true" />
          <footer class="modal-form-footer"><button type="button" class="btn-secondary" [disabled]="secretariaService.isLoading()" (click)="fecharModal()">Cancelar</button><button type="submit" class="btn-primary" [disabled]="secretariaService.isLoading() || campusId <= 0 || !formMatTurmaId || !formMatAlunoId">Confirmar Matrícula</button></footer>
        </form>
      </sigaas-modal>

      <sigaas-confirm-dialog [aberto]="!!matriculaParaCancelar()" titulo="Cancelar matrícula" mensagem="Esta ação cancelará a matrícula ativa do aluno na turma selecionada." [detalheObjeto]="matriculaParaCancelar() ? nomeUsuario(matriculaParaCancelar()!.aluno_id, 'Aluno') + ' — ' + rotuloTurma(matriculaParaCancelar()!.turma_id) : undefined" rotuloConfirmar="Cancelar matrícula" variante="danger" [ocupado]="secretariaService.isLoading()" (confirmado)="confirmarCancelamentoMatricula()" (cancelado)="matriculaParaCancelar.set(null)" />
    </div>
  `,
  styles: [],
})
export class SecretariaComponent implements OnInit {
  readonly secretariaService = inject(SecretariaService);
  private readonly adminService = inject(AdminService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly buscaTurmas$ = new Subject<string>();

  readonly icons = { plus: Plus, edit: Pencil, cancel: XCircle };
  readonly turnosOpcoes = TURNOS_OPCOES;
  readonly pageSize = 20;
  campusId = 0;

  readonly abaAtiva = signal<AbaSec>('cursos');
  readonly mensagemSucesso = signal<string | null>(null);
  readonly modalAberto = signal<'curso' | 'disciplina' | 'turma' | 'matricula' | null>(null);
  readonly turmaEmEdicao = signal<Turma | null>(null);
  readonly matriculaParaCancelar = signal<Matricula | null>(null);
  readonly formAlterado = signal(false);
  // prettier-ignore
  readonly paginas = signal<Record<AbaPaginada, number>>({ cursos: 0, disciplinas: 0, turmas: 0, matriculas: 0 });
  private readonly cacheCursos = signal<Map<number, Curso>>(new Map());
  private readonly cacheDisciplinas = signal<Map<number, Disciplina>>(new Map());
  private readonly cacheTurmas = signal<Map<number, Turma>>(new Map());
  // prettier-ignore
  private readonly abaStreams: Record<AbaPaginada, Subject<number>> = { cursos: new Subject<number>(), disciplinas: new Subject<number>(), turmas: new Subject<number>(), matriculas: new Subject<number>() };

  // prettier-ignore
  readonly podeEditar = computed(() => ['admin', 'coordenador', 'secretaria'].includes(this.authService.currentRole() ?? ''));
  // prettier-ignore
  readonly cursosPaginados = computed(() => paginarLimitPlusOne(this.secretariaService.cursos(), this.pageSize));
  // prettier-ignore
  readonly disciplinasPaginadas = computed(() => paginarLimitPlusOne(this.secretariaService.disciplinas(), this.pageSize));
  // prettier-ignore
  readonly turmasPaginadas = computed(() => paginarLimitPlusOne(this.secretariaService.turmas(), this.pageSize));
  // prettier-ignore
  readonly matriculasPaginadas = computed(() => paginarLimitPlusOne(this.secretariaService.matriculas(), this.pageSize));

  // prettier-ignore
  readonly cursosOpcoes = computed<SelectOption<number>[]>(() => [...this.cacheCursos().values()].map((c) => ({ valor: c.id, rotulo: `${c.nome} (${c.codigo})` })));
  // prettier-ignore
  readonly disciplinasOpcoes = computed<SelectOption<number>[]>(() => [...this.cacheDisciplinas().values()].map((d) => ({ valor: d.id, rotulo: `${d.nome} (${d.codigo})` })));
  // prettier-ignore
  readonly disciplinasFiltroOpcoes = computed<SelectOption<number | null>[]>(() => [{ valor: null, rotulo: 'Todas as Disciplinas' }, ...this.disciplinasOpcoes()]);
  // prettier-ignore
  readonly professoresOpcoes = computed<SelectOption<number | null>[]>(() => [{ valor: null, rotulo: 'Não atribuído' }, ...this.adminService.usuarios().filter((u) => u.perfil === 'professor' && u.ativo).map((u) => ({ valor: u.id, rotulo: u.nome }))]);
  // prettier-ignore
  readonly alunosOpcoes = computed<SelectOption<number>[]>(() => this.adminService.usuarios().filter((u) => u.perfil === 'aluno' && u.ativo).map((u) => ({ valor: u.id, rotulo: `${u.nome} (${u.email})` })));
  // prettier-ignore
  readonly turmasOpcoes = computed<SelectOption<number>[]>(() => [...this.cacheTurmas().values()].map((t) => ({ valor: t.id, rotulo: `${this.nomeDisciplina(t.disciplina_id)} (${t.periodo_letivo} - ${t.turno_preferido})` })));

  formCursoNome = '';
  formCursoCodigo = '';
  formDiscCursoId: number | null = null;
  formDiscNome = '';
  formDiscCodigo = '';
  formDiscCarga: number | null = 60;
  formTurmaDiscId: number | null = null;
  formTurmaProfId: number | null = null;
  formTurmaPeriodo = '2026.1';
  formTurmaTurno: TurnoType = 'matutino';
  formMatTurmaId: number | null = null;
  formMatAlunoId: number | null = null;
  buscaTurmas = '';
  filtroDiscTurmaId: number | null = null;

  // prettier-ignore
  readonly totalCursos = computed(() => this.cursosPaginados().itens.length);
  // prettier-ignore
  readonly totalDisciplinas = computed(() => this.disciplinasPaginadas().itens.length);
  // prettier-ignore
  readonly totalTurmas = computed(() => this.turmasPaginadas().itens.length);
  // prettier-ignore
  readonly totalMatriculas = computed(() => this.matriculasPaginadas().itens.length);

  constructor() {
    // prettier-ignore
    effect(() => { const cs = this.secretariaService.cursos(); this.cacheCursos.update((m) => { const n = new Map(m); cs.forEach((c) => n.set(c.id, c)); return n; }); });
    // prettier-ignore
    effect(() => { const ds = this.secretariaService.disciplinas(); this.cacheDisciplinas.update((m) => { const n = new Map(m); ds.forEach((d) => n.set(d.id, d)); return n; }); });
    // prettier-ignore
    effect(() => { const ts = this.secretariaService.turmas(); this.cacheTurmas.update((m) => { const n = new Map(m); ts.forEach((t) => n.set(t.id, t)); return n; }); });
  }

  // prettier-ignore
  ngOnInit(): void {
    this.campusId = this.authService.currentUser()?.campus_id ?? 0;
    (['cursos', 'disciplinas', 'turmas', 'matriculas'] as AbaPaginada[]).forEach((aba) =>
      this.abaStreams[aba].pipe(switchMap((pag) => this.obsAba(aba, pag).pipe(catchError(() => of(null)))), takeUntilDestroyed(this.destroyRef)).subscribe(),
    );
    this.buscaTurmas$.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe(() => this.filtrarTurmas(true));
    if (this.campusId <= 0) return;
    (['cursos', 'disciplinas', 'turmas', 'matriculas'] as AbaPaginada[]).forEach((a) => this.carregarAba(a, 0));
    if (this.podeEditar()) this.adminService.listarUsuarios(this.campusId, undefined, 0, 100).subscribe({ error: () => {} });
  }

  private obsAba(aba: AbaPaginada, pag: number): Observable<unknown> {
    const skip = pag * this.pageSize;
    const lim = this.pageSize + 1;
    // prettier-ignore
    return aba === 'cursos' ? this.secretariaService.listarCursos(this.campusId, skip, lim)
      : aba === 'disciplinas' ? this.secretariaService.listarDisciplinas(undefined, this.campusId, skip, lim)
      : aba === 'turmas' ? this.secretariaService.listarTurmas(this.filtroDiscTurmaId ?? undefined, this.campusId, this.buscaTurmas, skip, lim)
      : this.secretariaService.listarMatriculas(undefined, skip, lim);
  }

  private carregarAba(aba: AbaPaginada, pag: number): void {
    this.abaStreams[aba].next(pag);
  }

  irParaPagina(aba: AbaPaginada, pagina: number): void {
    const p = Math.max(0, pagina);
    this.paginas.update((cur) => ({ ...cur, [aba]: p }));
    this.carregarAba(aba, p);
  }

  aoDigitarBuscaTurmas(termo: string): void {
    this.buscaTurmas$.next(termo);
  }

  filtrarTurmas(reset = false): void {
    if (this.campusId <= 0) return;
    if (reset) this.paginas.update((c) => ({ ...c, turmas: 0 }));
    this.carregarAba('turmas', this.paginas().turmas);
  }

  // prettier-ignore
  selecionarAba(aba: AbaSec): void { this.abaAtiva.set(aba); this.mensagemSucesso.set(null); this.secretariaService.limparErro(); }

  // prettier-ignore
  abrirModal(tipo: 'curso' | 'disciplina' | 'turma' | 'matricula'): void {
    this.secretariaService.limparErro(); this.mensagemSucesso.set(null);
    this.turmaEmEdicao.set(null); this.formAlterado.set(false);
    if (tipo === 'turma') { this.formTurmaDiscId = null; this.formTurmaProfId = null; this.formTurmaPeriodo = '2026.1'; this.formTurmaTurno = 'matutino'; }
    this.modalAberto.set(tipo);
  }

  abrirEdicaoTurma(t: Turma): void {
    this.secretariaService.limparErro();
    this.mensagemSucesso.set(null);
    this.turmaEmEdicao.set(t);
    this.formTurmaDiscId = t.disciplina_id;
    this.formTurmaPeriodo = t.periodo_letivo;
    this.formTurmaTurno = t.turno_preferido;
    this.formTurmaProfId = t.professor_id;
    this.formAlterado.set(false);
    this.modalAberto.set('turma');
  }

  // prettier-ignore
  fecharModal(): void { this.modalAberto.set(null); this.turmaEmEdicao.set(null); this.formAlterado.set(false); }

  // prettier-ignore
  nomeCurso = (id: number) => { const c = this.cacheCursos().get(id); return c ? `${c.nome} (${c.codigo})` : `Curso #${id}`; };
  // prettier-ignore
  nomeDisciplina = (id: number) => { const d = this.cacheDisciplinas().get(id); return d ? `${d.nome} (${d.codigo})` : `Disciplina #${id}`; };
  // prettier-ignore
  nomeUsuario = (id: number | null, prefixo: string) => (!id ? 'Não atribuído' : (this.adminService.usuarios().find((u) => u.id === id)?.nome ?? `${prefixo} #${id}`));
  // prettier-ignore
  rotuloTurma = (id: number) => { const t = this.cacheTurmas().get(id); return t ? `${this.nomeDisciplina(t.disciplina_id)} (${t.periodo_letivo})` : `Turma #${id}`; };

  // prettier-ignore
  private submeter<T>(obs$: Observable<T>, msg: (res: T) => string, reset?: () => void): void {
    if (this.secretariaService.isLoading()) return;
    this.secretariaService.limparErro(); this.mensagemSucesso.set(null);
    obs$.subscribe({ next: (res) => { const m = msg(res); this.mensagemSucesso.set(m); this.toast.sucesso(m); reset?.(); this.fecharModal(); }, error: () => {} });
  }

  // prettier-ignore
  cadastrarCurso(): void {
    if (!this.podeEditar() || this.campusId <= 0 || !this.formCursoNome.trim() || !this.formCursoCodigo.trim()) return;
    const payload: CursoCreate = { campus_id: this.campusId, nome: this.formCursoNome.trim(), codigo: this.formCursoCodigo.trim().toUpperCase() };
    this.submeter(this.secretariaService.criarCurso(payload), () => `Curso ${payload.nome} cadastrado com sucesso.`, () => { this.formCursoNome = ''; this.formCursoCodigo = ''; });
  }

  // prettier-ignore
  cadastrarDisciplina(): void {
    if (!this.podeEditar() || this.campusId <= 0 || !this.formDiscCursoId || !this.formDiscNome.trim() || !this.formDiscCodigo.trim()) return;
    const carga = Number(this.formDiscCarga);
    const payload: DisciplinaCreate = { curso_id: this.formDiscCursoId, nome: this.formDiscNome.trim(), codigo: this.formDiscCodigo.trim().toUpperCase(), carga_horaria: Number.isInteger(carga) && carga > 0 ? carga : 60 };
    this.submeter(this.secretariaService.criarDisciplina(payload), () => `Disciplina ${payload.nome} cadastrada com sucesso.`, () => { this.formDiscNome = ''; this.formDiscCodigo = ''; this.formDiscCarga = 60; });
  }

  // prettier-ignore
  cadastrarTurma(): void {
    if (!this.podeEditar() || this.campusId <= 0 || !this.formTurmaDiscId || !this.formTurmaPeriodo.trim()) return;
    const profId = this.validarProfId(this.formTurmaProfId);
    if (profId === false) return;
    const payload: TurmaCreate = { disciplina_id: this.formTurmaDiscId, professor_id: profId, periodo_letivo: this.formTurmaPeriodo.trim(), turno_preferido: this.formTurmaTurno };
    this.submeter(this.secretariaService.criarTurma(payload), (t) => `Turma #${t.id} criada com sucesso.`, () => { this.formTurmaDiscId = null; this.formTurmaProfId = null; });
  }

  // prettier-ignore
  atualizarTurma(): void {
    const turma = this.turmaEmEdicao();
    if (!this.podeEditar() || !turma) return;
    const profId = this.validarProfId(this.formTurmaProfId);
    if (profId === false) return;
    const payload: TurmaUpdate = { professor_id: profId, turno_preferido: this.formTurmaTurno };
    this.submeter(this.secretariaService.atualizarTurma(turma.id, payload), () => `Turma #${turma.id} atualizada com sucesso.`);
  }

  // prettier-ignore
  private validarProfId(val: number | null): number | null | false {
    if (val === null || val === undefined || String(val).trim() === '') return null;
    const p = Number(val);
    return Number.isInteger(p) && p > 0 ? p : false;
  }

  // prettier-ignore
  matricularAluno(): void {
    if (!this.podeEditar() || this.campusId <= 0 || !this.formMatTurmaId) return;
    const alunoId = Number(this.formMatAlunoId);
    if (!Number.isInteger(alunoId) || alunoId <= 0) return;
    const payload: MatriculaCreate = { aluno_id: alunoId, turma_id: this.formMatTurmaId };
    this.submeter(this.secretariaService.matricularAluno(payload), () => `Matrícula de ${this.nomeUsuario(payload.aluno_id, 'Aluno')} confirmada.`, () => { this.formMatAlunoId = null; });
  }

  // prettier-ignore
  confirmarCancelamentoMatricula(): void {
    const m = this.matriculaParaCancelar();
    if (!m || !this.podeEditar() || m.status !== 'ativa' || this.secretariaService.isLoading()) return;
    this.secretariaService.limparErro(); this.mensagemSucesso.set(null);
    this.secretariaService.cancelarMatricula(m.id).subscribe({
      next: () => { const msg = `Matrícula #${m.id} cancelada com sucesso.`; this.mensagemSucesso.set(msg); this.toast.sucesso(msg); this.matriculaParaCancelar.set(null); },
      error: () => { this.matriculaParaCancelar.set(null); },
    });
  }
}
