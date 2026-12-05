import { signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { AdminService, Sala } from '../../../services/admin.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { SalasTabComponent } from './salas-tab.component';

describe('SalasTabComponent', () => {
  let fixture: ComponentFixture<SalasTabComponent>;
  let component: SalasTabComponent;
  let adminServiceSpy: jasmine.SpyObj<AdminService>;
  let toastSpy: jasmine.SpyObj<ToastService>;
  const mockSalas = signal<Sala[]>([]);

  const salaExemplo: Sala = {
    id: 10,
    campus_id: 2,
    bloco: 'B',
    numero: '204',
    tipo: 'laboratorio',
    capacidade: 45,
    turnos_disponiveis: ['matutino', 'integral'],
    ativo: true,
  };

  beforeEach(async () => {
    mockSalas.set([salaExemplo]);
    adminServiceSpy = jasmine.createSpyObj(
      'AdminService',
      ['listarSalas', 'criarSala', 'atualizarSala', 'excluirSala'],
      {
        salas: mockSalas.asReadonly(),
        isLoading: signal(false).asReadonly(),
        errorMessage: signal<string | null>(null).asReadonly(),
      },
    );
    adminServiceSpy.listarSalas.and.returnValue(of(mockSalas()));
    toastSpy = jasmine.createSpyObj('ToastService', ['sucesso', 'erro']);

    await TestBed.configureTestingModule({
      imports: [SalasTabComponent],
      providers: [
        { provide: AdminService, useValue: adminServiceSpy },
        { provide: ToastService, useValue: toastSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SalasTabComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('campusId', 2);
    fixture.componentRef.setInput('podeGerenciar', true);
    fixture.componentRef.setInput('isAdmin', true);
    fixture.detectChanges();
  });

  it('deve carregar salas com limit+1 (21) e exibir tabela acessivel sem emojis', () => {
    expect(adminServiceSpy.listarSalas).toHaveBeenCalledWith(2, '', 0, 21);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('th[scope="col"]').length).toBe(6);
    expect(el.textContent).toContain('B - Sala 204');
    expect(el.textContent).toContain('Integral');
    expect(/[\u{1F300}-\u{1FAFF}]/u.test(el.textContent ?? '')).toBeFalse();
  });

  it('deve aplicar paginacao limit+1 habilitando Proxima apenas com 21 registros', () => {
    const vinte = Array.from({ length: 20 }, (_, i) => ({ ...salaExemplo, id: i + 1 }));
    mockSalas.set(vinte);
    fixture.detectChanges();
    expect(component.paginado().itens.length).toBe(20);
    expect(component.paginado().temProxima).toBeFalse();

    mockSalas.set([...vinte, { ...salaExemplo, id: 21 }]);
    fixture.detectChanges();
    expect(component.paginado().itens.length).toBe(20);
    expect(component.paginado().temProxima).toBeTrue();

    component.irParaPagina(1);
    expect(adminServiceSpy.listarSalas).toHaveBeenCalledWith(2, '', 20, 21);
  });

  it('deve aplicar debounce de 300ms na busca textual e resetar pagina', fakeAsync(() => {
    adminServiceSpy.listarSalas.calls.reset();
    component.paginaAtual.set(2);
    component.busca = 'lab';
    component.busca$.next('lab');
    tick(150);
    expect(adminServiceSpy.listarSalas).not.toHaveBeenCalled();
    tick(150);
    expect(component.paginaAtual()).toBe(0);
    expect(adminServiceSpy.listarSalas).toHaveBeenCalledWith(2, 'lab', 0, 21);
  }));

  it('deve abrir modal de criacao e cadastrar sala com turno integral via ToastService', () => {
    adminServiceSpy.criarSala.and.returnValue(of({ ...salaExemplo, id: 99 }));
    const btnNova = fixture.nativeElement.querySelector(
      '[data-testid="btn-nova-sala"]',
    ) as HTMLButtonElement;
    btnNova.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).not.toBeNull();
    component.form = { bloco: 'C', numero: '105', tipo: 'regular', capacidade: 50, ativo: true };
    component.alternarTurno('integral', true);
    component.salvarSala();

    expect(adminServiceSpy.criarSala).toHaveBeenCalledWith({
      campus_id: 2,
      bloco: 'C',
      numero: '105',
      tipo: 'regular',
      capacidade: 50,
      turnos_disponiveis: ['matutino', 'vespertino', 'noturno', 'integral'],
    });
    expect(toastSpy.sucesso).toHaveBeenCalled();
    expect(component.modalAberto()).toBeFalse();
  });

  it('deve abrir modal de edicao com turnos e status ativo preenchidos', () => {
    adminServiceSpy.atualizarSala.and.returnValue(of({ ...salaExemplo, ativo: false }));
    component.abrirEdicao(salaExemplo);
    fixture.detectChanges();

    expect(component.modalAberto()).toBeTrue();
    expect(component.formTurnos()).toEqual(['matutino', 'integral']);
    component.form.ativo = false;
    component.salvarSala();

    expect(adminServiceSpy.atualizarSala).toHaveBeenCalledWith(10, {
      bloco: 'B',
      numero: '204',
      tipo: 'laboratorio',
      capacidade: 45,
      turnos_disponiveis: ['matutino', 'integral'],
      ativo: false,
    });
    expect(toastSpy.sucesso).toHaveBeenCalled();
  });

  it('deve ocultar Excluir para coordenador e exigir ConfirmDialog para admin', () => {
    fixture.componentRef.setInput('isAdmin', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.btn-delete')).toBeNull();

    fixture.componentRef.setInput('isAdmin', true);
    fixture.detectChanges();
    const btnDel = fixture.nativeElement.querySelector('.btn-delete') as HTMLButtonElement;
    expect(btnDel).not.toBeNull();
    btnDel.click();
    fixture.detectChanges();

    expect(adminServiceSpy.excluirSala).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).not.toBeNull();

    adminServiceSpy.excluirSala.and.returnValue(of(void 0));
    const btnConfirm = fixture.nativeElement.querySelector(
      '[data-testid="confirm-dialog-submit"]',
    ) as HTMLButtonElement;
    btnConfirm.click();

    expect(adminServiceSpy.excluirSala).toHaveBeenCalledWith(10);
    expect(toastSpy.sucesso).toHaveBeenCalled();
  });
});
