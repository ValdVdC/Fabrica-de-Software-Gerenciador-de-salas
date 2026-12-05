import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { ShellComponent } from './layout/shell/shell.component';
import { AdminComponent } from './pages/admin/admin.component';
import { SecretariaComponent } from './pages/secretaria/secretaria.component';
import { ProfessorComponent } from './pages/professor/professor.component';
import { AlunoComponent } from './pages/aluno/aluno.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { RelatoriosComponent } from './pages/relatorios/relatorios.component';
import { HistoricoComponent } from './pages/historico/historico.component';
import { UsuariosCampiTabComponent } from './pages/admin/tabs/usuarios-campi-tab.component';
import { authGuard, guestGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { AuthService } from './services/auth.service';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [roleGuard],
        data: { roles: ['admin', 'coordenador', 'secretaria'] },
      },
      {
        path: 'relatorios',
        component: RelatoriosComponent,
        canActivate: [roleGuard],
        data: { roles: ['admin', 'coordenador', 'secretaria'] },
      },
      {
        path: 'historico',
        component: HistoricoComponent,
        canActivate: [roleGuard],
        data: { roles: ['admin', 'coordenador', 'secretaria'] },
      },
      {
        path: 'admin',
        component: AdminComponent,
        canActivate: [roleGuard],
        data: { roles: ['admin', 'coordenador'] },
      },
      {
        path: 'secretaria',
        component: SecretariaComponent,
        canActivate: [roleGuard],
        data: { roles: ['admin', 'coordenador', 'secretaria'] },
      },
      {
        path: 'usuarios',
        component: UsuariosCampiTabComponent,
        canActivate: [roleGuard],
        data: { roles: ['admin', 'coordenador', 'secretaria'] },
      },
      {
        path: 'professor',
        component: ProfessorComponent,
        canActivate: [roleGuard],
        data: { roles: ['professor'] },
      },
      {
        path: 'aluno',
        component: AlunoComponent,
        canActivate: [roleGuard],
        data: { roles: ['aluno'] },
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: () => inject(AuthService).getHomeRoute(),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
