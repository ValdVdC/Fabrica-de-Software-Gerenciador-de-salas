import { signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { AdminService, UsuarioRead } from '../../../services/admin.service';
import { AuthService, UserRole, UserSummary } from '../../../services/auth.service';
import { CampusRead, CampusService } from '../../../services/campus.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { UsuariosCampiTabComponent } from './usuarios-campi-tab.component';

describe('UsuariosCampiTabComponent', () => {
  let fixture: ComponentFixture<UsuariosCampiTabComponent>;
  let component: UsuariosCampiTabComponent;
  let adminServiceSpy: jasmine.SpyObj<AdminService>;
  let campusServiceSpy: jasmine.SpyObj<CampusService>;
  let toastSpy: jasmine.SpyObj<ToastService>;

  const mockUsuarios = signal<UsuarioRead[]>([]);
  const mockCampi = signal<CampusRead[]>([]);
  const mockRole = signal<UserRole | null>('admin');
  const mockUser = signal<UserSummary | null>({
    id: 1,
    nome: 'Admin Master',
    email: 'admin@sigaas.edu',
    perfil: 'admin',
    campus_id: 2,
  });

  const userAluno: UsuarioRead = {
    id: 10,
    campus_id: 2,
    nome: 'Carlos Aluno',
    email: 'carlos@sigaas.edu',
    perfil: 'aluno',
    ativo: true,
  };

  const userCoord: UsuarioRead = {
    id: 20,
    campus_id: 2,
    nome: 'Maria Coord',
    email: 'maria@sigaas.edu',
    perfil: 'coordenador',
    ativo: true,
  };

  async function setup(role: UserRole = 'admin', userId = 1) {
    mockRole.set(role);
    mockUser.set({
      id: userId,
      nome: 'Operador',
      email: 'op@sigaas.edu',
      perfil: role,
      campus_id: 2,
    });
    mockUsuarios.set([userAluno, userCoord]);
    mockCampi.set([
      {
        id: 2,
        nome: 'Campus Central',
        cidade: 'Sao Luis',
        endereco: 'Av. Principal, 100',
        ativo: true,
      },
    ]);

    adminServiceSpy = jasmine.createSpyObj(
      'AdminService',
      ['listarUsuarios', 'criarUsuario', 'atualizarUsuario'],
      {
        usuarios: mockUsuarios.asReadonly(),
        isLoading: signal(false).asReadonly(),
        errorMessage: signal<string | null>(null).asReadonly(),
      },
    );
    adminServiceSpy.listarUsuarios.and.returnValue(of(mockUsuarios()));

    campusServiceSpy = jasmine.createSpyObj('CampusService', ['listarCampi', 'criarCampus'], {
      campi: mockCampi.asReadonly(),
      campiMap: signal(new Map([[2, 'Campus Central']])).asReadonly(),
      isLoading: signal(false).asReadonly(),
      errorMessage: signal<string | null>(null).asReadonly(),
    });
    campusServiceSpy.listarCampi.and.returnValue(of(mockCampi()));

    const authStub = {
      currentRole: mockRole.asReadonly(),
      currentUser: mockUser.asReadonly(),
      isAdminOnly: () => mockRole() === 'admin',
    };

    toastSpy = jasmine.createSpyObj('ToastService', ['sucesso', 'erro']);

    await TestBed.configureTestingModule({
      imports: [UsuariosCampiTabComponent],
      providers: [
        { provide: AdminService, useValue: adminServiceSpy },
        { provide: AuthService, useValue: authStub },
        { provide: CampusService, useValue: campusServiceSpy },
        { provide: ToastService, useValue: toastSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UsuariosCampiTabComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('campusId', 2);
    fixture.detectChanges();
  }

  it('deve carregar usuarios com limit+1 (21) e resolver nome do campus sem emojis', async () => {
    await setup('admin');
    expect(adminServiceSpy.listarUsuarios).toHaveBeenCalledWith(undefined, '', 0, 21);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Carlos Aluno');
    expect(el.textContent).toContain('Campus Central');
    expect(el.querySelector('[data-testid="btn-novo-campus"]')).not.toBeNull();
    expect(el.querySelector('.campi-section')).not.toBeNull();
    expect(/[\u{1F300}-\u{1FAFF}]/u.test(el.textContent ?? '')).toBeFalse();
  });

  it('deve aplicar hierarquia BFLA no select de perfil e ocultar Campi para coordenador e secretaria', async () => {
    await setup('secretaria');
    expect(component.perfisPermitidos().map((p) => p.valor)).toEqual(['professor', 'aluno']);
    expect(fixture.nativeElement.querySelector('[data-testid="btn-novo-campus"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('.campi-section')).toBeNull();
    expect(component.podeEditarUsuario(userCoord)).toBeFalse();
    expect(component.podeEditarUsuario(userAluno)).toBeTrue();

    TestBed.resetTestingModule();
    await setup('coordenador');
    expect(component.perfisPermitidos().map((p) => p.valor)).toEqual([
      'secretaria',
      'professor',
      'aluno',
    ]);
    expect(component.podeEditarUsuario(userCoord)).toBeFalse();
    expect(component.podeEditarUsuario(userAluno)).toBeTrue();
  });

  it('deve aplicar paginacao limit+1 e debounce de 300ms na busca textual', fakeAsync(async () => {
    await setup('admin');
    const vinte = Array.from({ length: 20 }, (_, i) => ({ ...userAluno, id: i + 1 }));
    mockUsuarios.set([...vinte, { ...userAluno, id: 21 }]);
    fixture.detectChanges();
    expect(component.paginado().itens.length).toBe(20);
    expect(component.paginado().temProxima).toBeTrue();

    adminServiceSpy.listarUsuarios.calls.reset();
    component.paginaAtual.set(2);
    component.busca = 'carlos';
    component.busca$.next('carlos');
    tick(150);
    expect(adminServiceSpy.listarUsuarios).not.toHaveBeenCalled();
    tick(150);
    expect(component.paginaAtual()).toBe(0);
    expect(adminServiceSpy.listarUsuarios).toHaveBeenCalledWith(undefined, 'carlos', 0, 21);
  }));

  it('deve cadastrar e editar usuario via modal sem enviar senha/campus_id no PATCH', async () => {
    await setup('admin');
    adminServiceSpy.criarUsuario.and.returnValue(of({ ...userAluno, id: 99 }));
    component.abrirCriacaoUsuario();
    component.formUsuario = {
      nome: 'Joao Docente',
      email: 'joao@sigaas.edu',
      senha: 'password123',
      perfil: 'professor',
      campus_id: 2,
      ativo: true,
    };
    component.salvarUsuario();
    expect(adminServiceSpy.criarUsuario).toHaveBeenCalledWith({
      campus_id: 2,
      nome: 'Joao Docente',
      email: 'joao@sigaas.edu',
      perfil: 'professor',
      senha: 'password123',
    });
    expect(toastSpy.sucesso).toHaveBeenCalled();

    adminServiceSpy.atualizarUsuario.and.returnValue(of({ ...userAluno, nome: 'Carlos Editado' }));
    component.abrirEdicaoUsuario(userAluno);
    component.formUsuario.nome = 'Carlos Editado';
    component.salvarUsuario();
    expect(adminServiceSpy.atualizarUsuario).toHaveBeenCalledWith(10, {
      nome: 'Carlos Editado',
      email: 'carlos@sigaas.edu',
      perfil: 'aluno',
      ativo: true,
    });
  });

  it('deve desativar usuario via confirm-dialog e cadastrar campus apenas para admin', async () => {
    await setup('admin');
    adminServiceSpy.atualizarUsuario.and.returnValue(of({ ...userAluno, ativo: false }));
    component.usuarioParaDesativar.set(userAluno);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).not.toBeNull();

    component.confirmarDesativacao();
    expect(adminServiceSpy.atualizarUsuario).toHaveBeenCalledWith(10, { ativo: false });
    expect(toastSpy.sucesso).toHaveBeenCalled();

    campusServiceSpy.criarCampus.and.returnValue(
      of({ id: 3, nome: 'Campus Sul', cidade: 'Imperatriz', endereco: 'Rua B, 50', ativo: true }),
    );
    component.abrirModalCampus();
    component.formCampus = { nome: 'Campus Sul', cidade: 'Imperatriz', endereco: 'Rua B, 50' };
    component.salvarCampus();
    expect(campusServiceSpy.criarCampus).toHaveBeenCalledWith({
      nome: 'Campus Sul',
      cidade: 'Imperatriz',
      endereco: 'Rua B, 50',
    });
    expect(component.modalCampusAberto()).toBeFalse();

    component.abrirCriacaoUsuario();
    component.formUsuario = {
      nome: 'A',
      email: 'invalido',
      senha: '123',
      perfil: 'aluno',
      campus_id: 2,
      ativo: true,
    };
    component.salvarUsuario();
    expect(toastSpy.erro).toHaveBeenCalled();
  });
});
