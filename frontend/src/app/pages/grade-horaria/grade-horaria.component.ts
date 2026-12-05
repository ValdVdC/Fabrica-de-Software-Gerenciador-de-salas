import { Component, OnInit, inject, input, signal, computed, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideAngularModule, RefreshCw, BookOpen, Clock, MapPin, User } from 'lucide-angular';
import { HorarioService, HorarioMeu, DIAS_SEMANA_LABELS } from '../../services/horario.service';
import { DrawerComponent } from '../../shared/ui/drawer/drawer.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

export interface GradeSlot {
  codigo: string;
  inicio: string;
  fim: string;
}
// prettier-ignore
export const GRADE_SLOTS: readonly GradeSlot[] = [
  { codigo: 'M1', inicio: '07:00', fim: '07:50' }, { codigo: 'M2', inicio: '07:50', fim: '08:40' }, { codigo: 'M3', inicio: '08:55', fim: '09:45' }, { codigo: 'M4', inicio: '09:45', fim: '10:35' }, { codigo: 'M5', inicio: '10:50', fim: '11:40' },
  { codigo: 'T1', inicio: '13:00', fim: '13:50' }, { codigo: 'T2', inicio: '13:50', fim: '14:40' }, { codigo: 'T3', inicio: '14:55', fim: '15:45' }, { codigo: 'T4', inicio: '15:45', fim: '16:35' }, { codigo: 'T5', inicio: '16:50', fim: '17:40' },
  { codigo: 'N1', inicio: '18:30', fim: '19:20' }, { codigo: 'N2', inicio: '19:20', fim: '20:10' }, { codigo: 'N3', inicio: '20:20', fim: '21:10' }, { codigo: 'N4', inicio: '21:10', fim: '22:00' },
];

@Component({
  selector: 'app-grade-horaria',
  standalone: true,
  imports: [LucideAngularModule, DrawerComponent, EmptyStateComponent],
  // prettier-ignore
  template: `
    <div class="grade-container">
      <header class="grade-header">
        <div><h2>{{ titulo() }}</h2><p class="desc">{{ subtitulo() }}</p></div>
        <div class="grade-actions"><button type="button" class="btn-secondary" (click)="recarregar()" [disabled]="horarioService.isLoading()"><lucide-angular [img]="icons.refresh" [size]="15" aria-hidden="true" />{{ horarioService.isLoading() ? 'Carregando…' : 'Recarregar Grade' }}</button></div>
      </header>
      <div class="metrics-bar">
        <div class="metric-item"><span class="metric-label">Total de Aulas</span><span class="metric-value tabular-nums">{{ horarioService.totalAulas() }}</span></div>
        <div class="metric-item"><span class="metric-label">Disciplinas</span><span class="metric-value tabular-nums">{{ horarioService.disciplinasDistintas().length }}</span></div>
        <div class="metric-item"><span class="metric-label">Perfil Ativo</span><span class="metric-value">{{ perfil() === 'professor' ? 'Docente' : 'Discente' }}</span></div>
      </div>
      @if (horarioService.errorMessage(); as erro) { <div class="alert alert-error" role="alert"><span>{{ erro }}</span><button type="button" class="btn-retry" (click)="recarregar()" [disabled]="horarioService.isLoading()">{{ horarioService.isLoading() ? 'Carregando…' : 'Tentar novamente' }}</button></div> }
      @if (horarioService.isLoading() && horarioService.totalAulas() === 0) { <div class="loading-box"><p>Carregando grade horária…</p></div> }
      @else if (!horarioService.errorMessage() && horarioService.totalAulas() === 0) { <sigaas-empty-state icone="calendar" titulo="Nenhum horário alocado" descricao="Nenhum horário alocado para esta grade semanal." /> }
      @else if (horarioService.totalAulas() > 0) {
        <div class="grade-matrix-wrap"><table class="grade-matrix"><thead><tr><th scope="col" class="grade-slot-col">Horário</th>@for (col of diasAtivos(); track col.dia) { <th scope="col">{{ col.label }}</th> }</tr></thead><tbody>
          @for (slot of slots; track slot.codigo) { <tr><th scope="row" class="grade-slot-header"><span class="grade-slot-code">{{ slot.codigo }}</span><span class="grade-slot-time tabular-nums">{{ slot.inicio }}–{{ slot.fim }}</span></th>@for (col of diasAtivos(); track col.dia) { <td>@for (aula of aulasNoSlot(col.dia, slot); track aula.id) { <button type="button" class="aula-card" (click)="aulaSelecionada.set(aula)" [attr.aria-label]="aula.disciplina_codigo + ' - ' + aula.disciplina_nome"><strong class="aula-codigo">{{ aula.disciplina_codigo }}</strong><span class="disciplina-nome" [title]="aula.disciplina_nome">{{ aula.disciplina_nome }}</span><span class="badge-sala tabular-nums">{{ aula.sala_bloco }} - {{ aula.sala_numero }}</span><span class="aula-detalhe">{{ perfil() === 'aluno' ? 'Docente: ' + (aula.professor_nome || 'A definir') : 'Período: ' + aula.periodo_letivo + ' (' + aula.turno + ')' }}</span></button> } @empty { <span class="sem-aula" aria-hidden="true">—</span> }</td> }</tr> }
        </tbody></table></div>
      }
      <sigaas-drawer [aberto]="!!aulaSelecionada()" [titulo]="aulaSelecionada()?.disciplina_codigo || 'Detalhes da Aula'" [subtitulo]="aulaSelecionada()?.disciplina_nome" (fechado)="aulaSelecionada.set(null)">@if (aulaSelecionada(); as aula) {
        <dl class="drawer-dl">
          <div class="drawer-dl-row"><dt><lucide-angular [img]="icons.clock" [size]="15" aria-hidden="true" /> Horário</dt><dd class="tabular-nums">{{ labelsDias[aula.dia_semana] || 'Dia ' + aula.dia_semana }} • {{ formatarIntervalo(aula.hora_inicio, aula.hora_fim) }}</dd></div>
          <div class="drawer-dl-row"><dt><lucide-angular [img]="icons.map" [size]="15" aria-hidden="true" /> Sala</dt><dd class="tabular-nums">{{ aula.sala_bloco }} - {{ aula.sala_numero }} ({{ aula.sala_tipo }})</dd></div>
          <div class="drawer-dl-row"><dt><lucide-angular [img]="icons.book" [size]="15" aria-hidden="true" /> Período / Turno</dt><dd>{{ aula.periodo_letivo }} ({{ aula.turno }})</dd></div>
          <div class="drawer-dl-row"><dt><lucide-angular [img]="icons.user" [size]="15" aria-hidden="true" /> Docente</dt><dd>{{ aula.professor_nome || 'A definir' }}</dd></div>
        </dl>
      }</sigaas-drawer>
    </div>
  `,
})
export class GradeHorariaComponent implements OnInit {
  // prettier-ignore
  readonly horarioService = inject(HorarioService);
  private readonly destroyRef = inject(DestroyRef);
  // prettier-ignore
  readonly titulo = input<string>('Grade Semanal');
  readonly subtitulo = input<string>('Horários e salas alocadas');
  readonly perfil = input<'professor' | 'aluno'>('aluno');
  // prettier-ignore
  readonly labelsDias = DIAS_SEMANA_LABELS;
  readonly slots = GRADE_SLOTS;
  readonly aulaSelecionada = signal<HorarioMeu | null>(null);
  readonly icons = { refresh: RefreshCw, book: BookOpen, clock: Clock, map: MapPin, user: User };

  // prettier-ignore
  readonly diasAtivos = computed(() => {
    const dias = this.horarioService.horarios().some((h) => h.dia_semana === 6) ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5];
    return dias.map((dia) => ({ dia, label: this.labelsDias[dia] || `Dia ${dia}` }));
  });

  // prettier-ignore
  ngOnInit(): void { this.recarregar(); }
  // prettier-ignore
  recarregar(): void { this.horarioService.carregarMeusHorarios().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ error: () => {} }); }
  // prettier-ignore
  aulasNoSlot(dia: number, slot: GradeSlot): HorarioMeu[] {
    return this.horarioService.obterHorariosDoDia(dia).filter((a) => {
      const i = this.formatarHora(a.hora_inicio), f = this.formatarHora(a.hora_fim);
      return !!i && !!f && i < slot.fim && f > slot.inicio;
    });
  }
  // prettier-ignore
  formatarIntervalo(inicio?: string | null, fim?: string | null): string {
    const i = this.formatarHora(inicio), f = this.formatarHora(fim);
    return i && f ? `${i} - ${f}` : i ? `A partir de ${i}` : f ? `Até ${f}` : 'Horário a definir';
  }
  // prettier-ignore
  formatarHora(h?: string | null): string {
    const t = h?.trim();
    if (!t) return '';
    const p = t.split(':');
    return p.length >= 2 ? `${p[0].padStart(2, '0')}:${p[1].padStart(2, '0')}` : t.padStart(5, '0');
  }
}
