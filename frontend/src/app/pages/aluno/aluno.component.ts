import { Component, OnInit, inject, signal, computed, DestroyRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideAngularModule, X } from 'lucide-angular';
import { GradeHorariaComponent } from '../grade-horaria/grade-horaria.component';
import { SecretariaService, Matricula } from '../../services/secretaria.service';
import { HorarioService } from '../../services/horario.service';
import { ConfirmDialogComponent } from '../../shared/ui/confirm-dialog/confirm-dialog.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import {
  PaginationComponent,
  paginarLimitPlusOne,
} from '../../shared/ui/pagination/pagination.component';

@Component({
  selector: 'app-aluno',
  standalone: true,
  // prettier-ignore
  imports: [GradeHorariaComponent, DatePipe, LucideAngularModule, ConfirmDialogComponent, StatusBadgeComponent, EmptyStateComponent, PaginationComponent],
  // prettier-ignore
  template: `
    <div class="page-stack">
      <app-grade-horaria titulo="Painel do Discente" subtitulo="Grade horária semanal individual e localização de salas" perfil="aluno" />
      <section class="matriculas-section" aria-label="Minhas Matrículas">
        <header class="section-header"><h3>Minhas Matrículas</h3><p>Acompanhamento de vínculos discentes e cancelamento de matrícula ativa.</p></header>
        @if (secretariaService.errorMessage(); as erro) { <div class="alert alert-error" role="alert">{{ erro }}</div> }
        @if (mensagemSucesso(); as msg) { <div class="alert alert-success" role="status">{{ msg }}</div> }
        @if (!secretariaService.isLoading() && matriculasPaginadas().itens.length === 0) {
          <sigaas-empty-state icone="file" titulo="Nenhuma matrícula encontrada" descricao="Nenhuma matrícula vinculada ao discente." />
        } @else {
          <div class="table-card"><table class="data-table"><thead><tr><th scope="col">Matrícula</th><th scope="col">Disciplina / Turma</th><th scope="col">Status</th><th scope="col">Data</th><th scope="col">Ações</th></tr></thead><tbody>
            @for (m of matriculasPaginadas().itens; track m.id) {
              <tr><td class="tabular-nums">#{{ m.id }}</td><td class="font-bold">{{ nomeTurma(m.turma_id) }}</td><td><sigaas-status-badge [variante]="m.status === 'ativa' ? 'success' : 'danger'" [icone]="m.status === 'ativa' ? 'check' : 'alert'" [texto]="m.status" /></td><td class="tabular-nums">{{ m.data_matricula | date:'shortDate' }}</td><td>@if (m.status === 'ativa') { <button type="button" [attr.data-testid]="'btn-aluno-cancelar-matricula-' + m.id" class="btn-outline-danger btn-sm" [disabled]="secretariaService.isLoading()" (click)="solicitarCancelamento(m)"><lucide-angular [img]="closeIcon" [size]="14" aria-hidden="true" /> Cancelar Matrícula</button> } @else { <span>—</span> }</td></tr>
            }
          </tbody></table></div>
          <sigaas-pagination [paginaAtual]="pagina()" [pageSize]="pageSize" [temProxima]="matriculasPaginadas().temProxima" [carregando]="secretariaService.isLoading()" [totalExibido]="matriculasPaginadas().itens.length" (paginaAlterada)="irParaPagina($event)" />
        }
      </section>
      <sigaas-confirm-dialog [aberto]="!!matriculaParaCancelar()" titulo="Cancelar matrícula" mensagem="Deseja confirmar o cancelamento desta matrícula? A vaga será liberada imediatamente." [detalheObjeto]="matriculaParaCancelar() ? nomeTurma(matriculaParaCancelar()!.turma_id) : undefined" rotuloConfirmar="Cancelar Matrícula" variante="danger" [ocupado]="secretariaService.isLoading()" (confirmado)="confirmarCancelamento()" (cancelado)="matriculaParaCancelar.set(null)" />
    </div>
  `,
})
export class AlunoComponent implements OnInit {
  // prettier-ignore
  readonly secretariaService = inject(SecretariaService);
  private readonly horarioService = inject(HorarioService);
  private readonly destroyRef = inject(DestroyRef);
  // prettier-ignore
  readonly closeIcon = X;
  readonly pageSize = 20;
  readonly pagina = signal(0);
  readonly mensagemSucesso = signal<string | null>(null);
  readonly matriculaParaCancelar = signal<Matricula | null>(null);

  // prettier-ignore
  readonly disciplinasMap = computed(() => new Map((this.secretariaService.disciplinas?.() ?? []).map((d) => [d.id, d])));
  // prettier-ignore
  readonly turmasMap = computed(() => new Map((this.secretariaService.turmas?.() ?? []).map((t) => [t.id, t])));
  // prettier-ignore
  readonly matriculasPaginadas = computed(() => paginarLimitPlusOne(this.secretariaService.matriculas(), this.pageSize));

  // prettier-ignore
  ngOnInit(): void {
    this.secretariaService.listarDisciplinas?.(undefined, undefined, 0, 100).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
    this.secretariaService.listarTurmas?.(undefined, undefined, undefined, 0, 100).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
    this.carregarMatriculas();
  }
  // prettier-ignore
  irParaPagina(p: number): void { this.pagina.set(Math.max(0, p)); this.carregarMatriculas(); }
  // prettier-ignore
  nomeTurma(turmaId: number): string {
    const t = this.turmasMap().get(turmaId);
    if (t) { const d = this.disciplinasMap().get(t.disciplina_id); return d ? `${d.codigo} - ${d.nome} (${t.periodo_letivo})` : `Turma ${t.periodo_letivo}`; }
    const h = this.horarioService.horarios().find((item) => item.turma_id === turmaId);
    return h ? `${h.disciplina_codigo} - ${h.disciplina_nome}` : `Turma #${turmaId}`;
  }
  // prettier-ignore
  solicitarCancelamento(m: Matricula): void { if (m.status === 'ativa' && !this.secretariaService.isLoading()) this.matriculaParaCancelar.set(m); }
  // prettier-ignore
  confirmarCancelamento(): void {
    const m = this.matriculaParaCancelar();
    if (!m || m.status !== 'ativa' || this.secretariaService.isLoading()) return;
    this.secretariaService.limparErro(); this.mensagemSucesso.set(null);
    this.secretariaService.cancelarMatricula(m.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { this.matriculaParaCancelar.set(null); this.mensagemSucesso.set(`Matrícula #${m.id} cancelada com sucesso.`); this.horarioService.carregarMeusHorarios().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} }); },
      error: () => this.matriculaParaCancelar.set(null),
    });
  }
  // prettier-ignore
  private carregarMatriculas(): void { this.secretariaService.listarMatriculas(undefined, this.pagina() * this.pageSize, this.pageSize + 1).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} }); }
}
