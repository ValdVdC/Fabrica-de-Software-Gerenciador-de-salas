import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AdminService, Equipamento, Sala } from '../../../services/admin.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { EquipamentosTabComponent } from './equipamentos-tab.component';

describe('EquipamentosTabComponent', () => {
  let fixture: ComponentFixture<EquipamentosTabComponent>;
  let component: EquipamentosTabComponent;
  let adminServiceSpy: jasmine.SpyObj<AdminService>;
  let toastSpy: jasmine.SpyObj<ToastService>;

  const mockSalas = signal<Sala[]>([
    {
      id: 1,
      campus_id: 2,
      bloco: 'A',
      numero: '101',
      tipo: 'regular',
      capacidade: 40,
      turnos_disponiveis: ['matutino'],
      ativo: true,
    },
  ]);
  const mockEquipamentos = signal<Equipamento[]>([
    { id: 10, nome: 'Projetor HD', descricao: 'Sala de aula', created_at: '2026-03-01T10:00:00Z' },
  ]);

  beforeEach(async () => {
    adminServiceSpy = jasmine.createSpyObj(
      'AdminService',
      ['listarEquipamentos', 'criarEquipamento', 'associarEquipamento'],
      {
        salas: mockSalas.asReadonly(),
        equipamentos: mockEquipamentos.asReadonly(),
        isLoading: signal(false).asReadonly(),
        errorMessage: signal<string | null>(null).asReadonly(),
      },
    );
    adminServiceSpy.listarEquipamentos.and.returnValue(of(mockEquipamentos()));
    toastSpy = jasmine.createSpyObj('ToastService', ['sucesso', 'erro']);

    await TestBed.configureTestingModule({
      imports: [EquipamentosTabComponent],
      providers: [
        { provide: AdminService, useValue: adminServiceSpy },
        { provide: ToastService, useValue: toastSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EquipamentosTabComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('podeGerenciar', true);
    fixture.detectChanges();
  });

  it('deve carregar equipamentos com limit+1 (21) e exibir tabela sem coluna de ID bruto', () => {
    expect(adminServiceSpy.listarEquipamentos).toHaveBeenCalledWith(0, 21);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('th[scope="col"]').length).toBe(3);
    expect(el.textContent).toContain('Projetor HD');
    expect(el.textContent).not.toContain('#10');
  });

  it('deve abrir modal de novo equipamento e cadastrar com ToastService', () => {
    const novo: Equipamento = {
      id: 15,
      nome: 'Projetor 4K',
      descricao: 'Auditório',
      created_at: '2026-03-02T12:00:00Z',
    };
    adminServiceSpy.criarEquipamento.and.returnValue(of(novo));

    const btnNovo = fixture.nativeElement.querySelector(
      '[data-testid="btn-novo-equip"]',
    ) as HTMLButtonElement;
    btnNovo.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).not.toBeNull();

    component.formEquipNome = 'Projetor 4K';
    component.formEquipDesc = 'Auditório';
    component.cadastrarEquipamento();

    expect(adminServiceSpy.criarEquipamento).toHaveBeenCalledWith({
      nome: 'Projetor 4K',
      descricao: 'Auditório',
    });
    expect(toastSpy.sucesso).toHaveBeenCalled();
    expect(component.modalEquipAberto()).toBeFalse();
  });

  it('deve abrir modal de vinculo sala-equipamento e associar com sucesso', () => {
    adminServiceSpy.associarEquipamento.and.returnValue(
      of({ sala_id: 1, equipamento_id: 10, quantidade: 3 }),
    );
    const btnVinc = fixture.nativeElement.querySelector(
      '[data-testid="btn-vincular-equip"]',
    ) as HTMLButtonElement;
    btnVinc.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).not.toBeNull();

    component.formAssocSalaId = 1;
    component.formAssocEquipId = 10;
    component.formAssocQtd = 3;
    component.vincularEquipamento();

    expect(adminServiceSpy.associarEquipamento).toHaveBeenCalledWith(1, {
      equipamento_id: 10,
      quantidade: 3,
    });
    expect(toastSpy.sucesso).toHaveBeenCalled();
    expect(component.modalVincAberto()).toBeFalse();
  });

  it('deve paginar equipamentos com limit+1', () => {
    component.irParaPagina(1);
    expect(adminServiceSpy.listarEquipamentos).toHaveBeenCalledWith(20, 21);
  });
});
