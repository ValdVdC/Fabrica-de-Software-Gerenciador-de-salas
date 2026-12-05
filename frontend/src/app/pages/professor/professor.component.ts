import { Component, OnInit, inject, signal, computed, DestroyRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GradeHorariaComponent } from '../grade-horaria/grade-horaria.component';
import { SecretariaService } from '../../services/secretaria.service';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import {
  PaginationComponent,
  paginarLimitPlusOne,
} from '../../shared/ui/pagination/pagination.component';

@Component({
  selector: 'app-professor',
  standalone: true,
  // prettier-ignore
  imports: [GradeHorariaComponent, DatePipe, StatusBadgeComponent, EmptyStateComponent, PaginationComponent],
  // prettier-ignore
  template: `
    <div class="page-stack">
      <app-grade-horaria titulo="Painel do Docente" subtitulo="Grade semanal de aulas ministradas e salas alocadas no campus" perfil="professor" />
      <section class="matriculas-section" aria-label="Matriculados nas Minhas Turmas">
        <header class="section-header"><h3>Matriculados nas Minhas Turmas</h3><p>Consulta somente leitura de discentes vinculados às suas turmas.</p></header>
        @if (secretariaService.errorMessage(); as erro) { <div class="alert alert-error" role="alert">{{ erro }}</div> }
        @if (!secretariaService.isLoading() && matriculasPaginadas().itens.length === 0) {
          <sigaas-empty-state icone="file" titulo="Nenhum discente matriculado" descricao="Nenhuma matrícula vinculada às suas turmas até o momento." />
        } @else {
          <div class="table-card"><table class="data-table"><thead><tr><th scope="col">Matrícula</th><th scope="col">Disciplina / Turma</th><th scope="col">Discente</th><th scope="col">Status</th><th scope="col">Data</th></tr></thead><tbody>
            @for (m of matriculasPaginadas().itens; track m.id) {
              <tr><td class="tabular-nums">#{{ m.id }}</td><td class="font-bold">{{ nomeTurma(m.turma_id) }}</td><td class="tabular-nums">Discente #{{ m.aluno_id }}</td><td><sigaas-status-badge [variante]="m.status === 'ativa' ? 'success' : 'danger'" [icone]="m.status === 'ativa' ? 'check' : 'alert'" [texto]="m.status" /></td><td class="tabular-nums">{{ m.data_matricula | date: 'shortDate' }}</td></tr>
            }
          </tbody></table></div>
          <sigaas-pagination [paginaAtual]="pagina()" [pageSize]="pageSize" [temProxima]="matriculasPaginadas().temProxima" [carregando]="secretariaService.isLoading()" [totalExibido]="matriculasPaginadas().itens.length" (paginaAlterada)="irParaPagina($event)" />
        }
      </section>
    </div>
  `,
})
export class ProfessorComponent implements OnInit {
  // prettier-ignore
  readonly secretariaService = inject(SecretariaService);
  private readonly destroyRef = inject(DestroyRef);
  readonly pageSize = 20;
  readonly pagina = signal(0);
  // prettier-ignore
  readonly disciplinasMap = computed(() => new Map(this.secretariaService.disciplinas().map((d) => [d.id, d])));
  // prettier-ignore
  readonly turmasMap = computed(() => new Map(this.secretariaService.turmas().map((t) => [t.id, t])));
  // prettier-ignore
  readonly matriculasPaginadas = computed(() => paginarLimitPlusOne(this.secretariaService.matriculas(), this.pageSize));

  // prettier-ignore
  ngOnInit(): void {
    this.secretariaService.listarDisciplinas(undefined, undefined, 0, 100).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
    this.secretariaService.listarTurmas(undefined, undefined, undefined, 0, 100).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} });
    this.carregarMatriculas();
  }
  // prettier-ignore
  irParaPagina(p: number): void { this.pagina.set(Math.max(0, p)); this.carregarMatriculas(); }
  // prettier-ignore
  nomeTurma(turmaId: number): string {
    const t = this.turmasMap().get(turmaId);
    if (!t) return `Turma #${turmaId}`;
    const d = this.disciplinasMap().get(t.disciplina_id);
    return d ? `${d.codigo} - ${d.nome} (${t.periodo_letivo})` : `Turma ${t.periodo_letivo}`;
  }
  // prettier-ignore
  private carregarMatriculas(): void { this.secretariaService.listarMatriculas(undefined, this.pagina() * this.pageSize, this.pageSize + 1).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} }); }
}
