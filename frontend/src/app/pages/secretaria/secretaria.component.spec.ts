import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SecretariaComponent } from './secretaria.component';
import {
  SecretariaService,
  Curso,
  Disciplina,
  Turma,
  Matricula,
} from '../../services/secretaria.service';
import { AdminService, UsuarioRead } from '../../services/admin.service';
import { AuthService, UserSummary } from '../../services/auth.service';
import { of, throwError } from 'rxjs';
import { signal, computed } from '@angular/core';

describe('SecretariaComponent', () => {
  let component: SecretariaComponent;
  let fixture: ComponentFixture<SecretariaComponent>;
  let secretariaServiceSpy: jasmine.SpyObj<SecretariaService>;
  let adminServiceSpy: jasmine.SpyObj<AdminService>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  // prettier-ignore
  const mockCursos = signal<Curso[]>([{ id: 1, campus_id: 2, nome: 'Ciencia da Computacao', codigo: 'CC' }]);
  // prettier-ignore
  const mockDisciplinas = signal<Disciplina[]>([{ id: 10, curso_id: 1, nome: 'Algoritmos', codigo: 'ALG1', carga_horaria: 60 }]);
  // prettier-ignore
  const mockTurmas = signal<Turma[]>([{ id: 100, disciplina_id: 10, professor_id: 3, periodo_letivo: '2026.1', turno_preferido: 'matutino', num_matriculados: 1 }]);
  // prettier-ignore
  const mockMatriculas = signal<Matricula[]>([{ id: 50, aluno_id: 5, turma_id: 100, data_matricula: '2026-09-09', status: 'ativa' }]);
  // prettier-ignore
  const mockUsuarios = signal<UsuarioRead[]>([
    { id: 3, campus_id: 2, nome: 'Prof. Carlos Silva', email: 'carlos@sigaas.edu', perfil: 'professor', ativo: true },
    { id: 5, campus_id: 2, nome: 'Ana Souza', email: 'ana@sigaas.edu', perfil: 'aluno', ativo: true },
  ]);
  // prettier-ignore
  const mockCurrentUser = signal<UserSummary | null>({ id: 1, nome: 'Secretaria Geral', email: 'sec@sigaas.edu', perfil: 'secretaria', campus_id: 2 });
  // prettier-ignore
  const mockLoading = signal(false), mockError = signal<string | null>(null);

  // prettier-ignore
  beforeEach(async () => {
    mockLoading.set(false); mockError.set(null);
    mockCurrentUser.set({ id: 1, nome: 'Secretaria Geral', email: 'sec@sigaas.edu', perfil: 'secretaria', campus_id: 2 });
    secretariaServiceSpy = jasmine.createSpyObj('SecretariaService', [
      'listarCursos', 'criarCurso', 'listarDisciplinas', 'criarDisciplina',
      'listarTurmas', 'criarTurma', 'atualizarTurma', 'listarMatriculas',
      'matricularAluno', 'cancelarMatricula', 'limparErro',
    ], {
      cursos: mockCursos.asReadonly(), disciplinas: mockDisciplinas.asReadonly(),
      turmas: mockTurmas.asReadonly(), matriculas: mockMatriculas.asReadonly(),
      errorMessage: mockError.asReadonly(), isLoading: mockLoading.asReadonly(),
    });
    adminServiceSpy = jasmine.createSpyObj('AdminService', ['listarUsuarios'], {
      usuarios: mockUsuarios.asReadonly(),
    });
    authServiceSpy = jasmine.createSpyObj('AuthService', [], {
      currentUser: mockCurrentUser.asReadonly(),
      currentRole: computed(() => mockCurrentUser()?.perfil ?? null),
    });
    secretariaServiceSpy.listarCursos.and.returnValue(of(mockCursos()));
    secretariaServiceSpy.listarDisciplinas.and.returnValue(of(mockDisciplinas()));
    secretariaServiceSpy.listarTurmas.and.returnValue(of(mockTurmas()));
    secretariaServiceSpy.listarMatriculas.and.returnValue(of(mockMatriculas()));
    adminServiceSpy.listarUsuarios.and.returnValue(of(mockUsuarios()));

    await TestBed.configureTestingModule({
      imports: [SecretariaComponent],
      providers: [
        { provide: SecretariaService, useValue: secretariaServiceSpy },
        { provide: AdminService, useValue: adminServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SecretariaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // prettier-ignore
  it('deve inicializar com dados paginados (limit+1), usuarios do campus e nomes resolvidos', () => {
    expect(component).toBeTruthy();
    expect(component.campusId).toBe(2);
    expect(secretariaServiceSpy.listarCursos).toHaveBeenCalledWith(2, 0, 21);
    expect(secretariaServiceSpy.listarDisciplinas).toHaveBeenCalledWith(undefined, 2, 0, 21);
    expect(secretariaServiceSpy.listarTurmas).toHaveBeenCalledWith(undefined, 2, '', 0, 21);
    expect(secretariaServiceSpy.listarMatriculas).toHaveBeenCalledWith(undefined, 0, 21);
    expect(adminServiceSpy.listarUsuarios).toHaveBeenCalledWith(2, undefined, 0, 100);
    expect(component.professoresOpcoes().some((o) => o.rotulo === 'Prof. Carlos Silva')).toBeTrue();
    expect(component.alunosOpcoes().some((o) => o.rotulo.includes('Ana Souza'))).toBeTrue();
    expect(component.nomeUsuario(3, 'Prof.')).toBe('Prof. Carlos Silva');
    expect(component.nomeDisciplina(10)).toBe('Algoritmos (ALG1)');
  });

  // prettier-ignore
  it('nao deve carregar dados se usuario nao possuir campus valido', () => {
    const semCampus = jasmine.createSpyObj('AuthService', [], {
      currentUser: signal<UserSummary | null>(null).asReadonly(),
      currentRole: signal(null).asReadonly(),
    });
    const loc = TestBed.createComponent(SecretariaComponent);
    (loc.componentInstance as any).authService = semCampus;
    secretariaServiceSpy.listarCursos.calls.reset();
    loc.componentInstance.ngOnInit();
    expect(loc.componentInstance.campusId).toBe(0);
    expect(secretariaServiceSpy.listarCursos).not.toHaveBeenCalled();
  });

  // prettier-ignore
  it('deve alternar abas e limpar mensagem de sucesso e erro do servico', () => {
    component.mensagemSucesso.set('Sucesso anterior');
    component.selecionarAba('disciplinas');
    expect(component.abaAtiva()).toBe('disciplinas');
    expect(component.mensagemSucesso()).toBeNull();
    expect(secretariaServiceSpy.limparErro).toHaveBeenCalled();
  });

  // prettier-ignore
  it('deve abrir modal e submeter criacao de curso fechando o modal', () => {
    secretariaServiceSpy.criarCurso.and.returnValue(of({ id: 2, campus_id: 2, nome: 'Engenharia', codigo: 'ENG' }));
    component.abrirModal('curso');
    expect(component.modalAberto()).toBe('curso');
    component.formCursoNome = 'Engenharia'; component.formCursoCodigo = 'eng';
    component.cadastrarCurso();
    expect(secretariaServiceSpy.criarCurso).toHaveBeenCalledWith({ campus_id: 2, nome: 'Engenharia', codigo: 'ENG' });
    expect(component.formCursoNome === '' && component.formCursoCodigo === '').toBeTrue();
    expect(component.modalAberto()).toBeNull();
    expect(component.mensagemSucesso()).toContain('Curso');
  });

  // prettier-ignore
  it('deve submeter criacao de disciplina com carga horaria inteira', () => {
    secretariaServiceSpy.criarDisciplina.and.returnValue(of({ id: 11, curso_id: 1, nome: 'Calculo', codigo: 'MAT1', carga_horaria: 80 }));
    component.formDiscCursoId = 1; component.formDiscNome = 'Calculo'; component.formDiscCodigo = 'mat1'; component.formDiscCarga = 80;
    component.cadastrarDisciplina();
    expect(secretariaServiceSpy.criarDisciplina).toHaveBeenCalledWith({ curso_id: 1, nome: 'Calculo', codigo: 'MAT1', carga_horaria: 80 });
    expect(component.mensagemSucesso()).toContain('Disciplina');
  });

  // prettier-ignore
  it('deve criar e editar turma via modal com atualizarTurma (PATCH)', () => {
    secretariaServiceSpy.criarTurma.and.returnValue(of({ id: 101, disciplina_id: 10, professor_id: null, periodo_letivo: '2026.1', turno_preferido: 'noturno', num_matriculados: 0 }));
    component.formTurmaDiscId = 10; component.formTurmaPeriodo = '2026.1'; component.formTurmaTurno = 'noturno';
    component.cadastrarTurma();
    expect(secretariaServiceSpy.criarTurma).toHaveBeenCalledWith({ disciplina_id: 10, professor_id: null, periodo_letivo: '2026.1', turno_preferido: 'noturno' });
    expect(component.mensagemSucesso()).toContain('Turma #101');

    const turma = mockTurmas()[0];
    secretariaServiceSpy.atualizarTurma.and.returnValue(of({ ...turma, professor_id: 3, turno_preferido: 'vespertino' }));
    component.abrirEdicaoTurma(turma);
    expect(component.modalAberto()).toBe('turma');
    expect(component.turmaEmEdicao()?.id).toBe(100);
    component.formTurmaTurno = 'vespertino';
    component.atualizarTurma();
    expect(secretariaServiceSpy.atualizarTurma).toHaveBeenCalledWith(100, { professor_id: 3, turno_preferido: 'vespertino' });
    expect(component.modalAberto()).toBeNull();
    expect(component.mensagemSucesso()).toContain('atualizada');
  });

  // prettier-ignore
  it('deve submeter matricula de aluno com nome resolvido na confirmacao', () => {
    secretariaServiceSpy.matricularAluno.and.returnValue(of({ id: 51, aluno_id: 5, turma_id: 100, data_matricula: '2026-09-09', status: 'ativa' }));
    component.formMatAlunoId = 5; component.formMatTurmaId = 100;
    component.matricularAluno();
    expect(secretariaServiceSpy.matricularAluno).toHaveBeenCalledWith({ aluno_id: 5, turma_id: 100 });
    expect(component.mensagemSucesso()).toContain('Ana Souza');
  });

  // prettier-ignore
  it('deve ignorar submissoes quando campus invalido, dados nulos ou IDs invalidos', () => {
    secretariaServiceSpy.criarCurso.calls.reset(); secretariaServiceSpy.criarDisciplina.calls.reset();
    secretariaServiceSpy.criarTurma.calls.reset(); secretariaServiceSpy.matricularAluno.calls.reset();
    component.campusId = 0; component.formCursoNome = 'Teste'; component.formCursoCodigo = 'TST'; component.cadastrarCurso();
    expect(secretariaServiceSpy.criarCurso).not.toHaveBeenCalled();
    component.campusId = 2; component.formDiscCursoId = null; component.cadastrarDisciplina();
    expect(secretariaServiceSpy.criarDisciplina).not.toHaveBeenCalled();
    component.formTurmaDiscId = 10; component.formTurmaPeriodo = '   '; component.cadastrarTurma();
    component.formTurmaPeriodo = '2026.1'; component.formTurmaProfId = -1; component.cadastrarTurma();
    expect(secretariaServiceSpy.criarTurma).not.toHaveBeenCalled();
    component.formMatTurmaId = 100; component.formMatAlunoId = -5; component.matricularAluno();
    component.formMatAlunoId = 2.5; component.matricularAluno();
    expect(secretariaServiceSpy.matricularAluno).not.toHaveBeenCalled();
  });

  // prettier-ignore
  it('deve tratar erros de subscricao de forma resiliente', () => {
    secretariaServiceSpy.criarCurso.and.returnValue(throwError(() => new Error('Falha')));
    component.formCursoNome = 'Engenharia'; component.formCursoCodigo = 'ENG';
    component.cadastrarCurso();
    expect(component.mensagemSucesso()).toBeNull();
  });

  it('deve aplicar debounce de 300ms ao pesquisar turmas por texto', fakeAsync(() => {
    secretariaServiceSpy.listarTurmas.calls.reset();
    component.buscaTurmas = '2026';
    component.aoDigitarBuscaTurmas('2026');
    tick(200);
    expect(secretariaServiceSpy.listarTurmas).not.toHaveBeenCalled();
    tick(100);
    expect(secretariaServiceSpy.listarTurmas).toHaveBeenCalledWith(undefined, 2, '2026', 0, 21);
  }));

  it('deve abrir confirm dialog antes de cancelar matricula ativa e confirmar acao', () => {
    const matAtiva = mockMatriculas()[0];
    secretariaServiceSpy.cancelarMatricula.and.returnValue(
      of({ ...matAtiva, status: 'cancelada' }),
    );
    component.selecionarAba('matriculas');
    fixture.detectChanges();

    const btnCancelar = fixture.nativeElement.querySelector(
      '[data-testid="btn-cancelar-matricula-50"]',
    ) as HTMLButtonElement;
    expect(btnCancelar).not.toBeNull();
    btnCancelar.click();
    fixture.detectChanges();

    expect(secretariaServiceSpy.cancelarMatricula).not.toHaveBeenCalled();
    const btnConfirmar = fixture.nativeElement.querySelector(
      '[data-testid="confirm-dialog-submit"]',
    ) as HTMLButtonElement;
    expect(btnConfirmar).not.toBeNull();
    btnConfirmar.click();

    expect(secretariaServiceSpy.cancelarMatricula).toHaveBeenCalledWith(50);
    expect(component.mensagemSucesso()).toContain('Matrícula #50 cancelada com sucesso.');
  });

  it('deve paginar usando limit+1 ao avancar pagina', () => {
    secretariaServiceSpy.listarCursos.calls.reset();
    component.irParaPagina('cursos', 1);
    expect(component.paginas().cursos).toBe(1);
    expect(secretariaServiceSpy.listarCursos).toHaveBeenCalledWith(2, 20, 21);
  });

  it('deve ocultar botoes de criacao, edicao e cancelamento para perfis sem permissao de escrita', () => {
    mockCurrentUser.set({
      id: 9,
      nome: 'Prof Consulta',
      email: 'prof@sigaas.edu',
      perfil: 'professor',
      campus_id: 2,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="btn-novo-curso"]')).toBeNull();

    component.selecionarAba('turmas');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="btn-editar-turma-100"]')).toBeNull();

    component.selecionarAba('matriculas');
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[data-testid="btn-cancelar-matricula-50"]'),
    ).toBeNull();
  });
});
