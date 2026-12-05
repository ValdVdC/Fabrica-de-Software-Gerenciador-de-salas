import { Component, inject } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  Building2,
  ClipboardList,
  Calendar,
  ChartColumn,
  FileText,
  Clock,
  LogOut,
  Users,
} from 'lucide-angular';
import { AuthService, UserRole } from '../../services/auth.service';
import { ToastContainerComponent } from '../../shared/ui/toast/toast-container.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    ToastContainerComponent,
  ],
  template: `
    <div class="shell-layout">
      <header class="shell-header">
        <div class="header-brand">
          <span class="brand-title">SIGAAS</span>
          <span class="brand-sub">Gestão Acadêmica</span>
        </div>

        <nav class="header-nav" aria-label="Navegação Principal">
          @if (authService.canManageCampus()) {
            <a routerLink="/admin" routerLinkActive="active" class="nav-link">
              <lucide-angular
                [img]="icons.admin"
                [size]="16"
                [strokeWidth]="2"
                aria-hidden="true"
              />
              Administração
            </a>
          }
          @if (authService.canAccessSecretaria()) {
            <a routerLink="/secretaria" routerLinkActive="active" class="nav-link">
              <lucide-angular
                [img]="icons.secretaria"
                [size]="16"
                [strokeWidth]="2"
                aria-hidden="true"
              />
              Secretaria Acadêmica
            </a>
            <a routerLink="/usuarios" routerLinkActive="active" class="nav-link">
              <lucide-angular
                [img]="icons.users"
                [size]="16"
                [strokeWidth]="2"
                aria-hidden="true"
              />
              Usuários
            </a>
          }
          @if (authService.hasRole('professor')) {
            <a routerLink="/professor" routerLinkActive="active" class="nav-link">
              <lucide-angular
                [img]="icons.calendar"
                [size]="16"
                [strokeWidth]="2"
                aria-hidden="true"
              />
              Grade Horária
            </a>
          } @else if (authService.hasRole('aluno')) {
            <a routerLink="/aluno" routerLinkActive="active" class="nav-link">
              <lucide-angular
                [img]="icons.calendar"
                [size]="16"
                [strokeWidth]="2"
                aria-hidden="true"
              />
              Grade Horária
            </a>
          }
          @if (authService.canAccessSecretaria()) {
            <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
              <lucide-angular
                [img]="icons.dashboard"
                [size]="16"
                [strokeWidth]="2"
                aria-hidden="true"
              />
              Dashboard
            </a>
            <a routerLink="/relatorios" routerLinkActive="active" class="nav-link">
              <lucide-angular
                [img]="icons.relatorios"
                [size]="16"
                [strokeWidth]="2"
                aria-hidden="true"
              />
              Relatórios
            </a>
            <a routerLink="/historico" routerLinkActive="active" class="nav-link">
              <lucide-angular
                [img]="icons.historico"
                [size]="16"
                [strokeWidth]="2"
                aria-hidden="true"
              />
              Histórico
            </a>
          }
        </nav>

        <div class="header-user">
          <span class="user-name">{{ authService.currentUser()?.nome || 'Usuário' }}</span>
          <span class="role-badge">{{ formatarPerfil(authService.currentRole()) }}</span>
          @if (authService.currentUser()?.campus_id; as campusId) {
            <span class="campus-badge tabular-nums">Campus #{{ campusId }}</span>
          }
          <button type="button" class="btn-logout" (click)="sair()">
            <lucide-angular [img]="icons.logout" [size]="16" [strokeWidth]="2" aria-hidden="true" />
            Sair
          </button>
        </div>
      </header>
      <main class="shell-content">
        @if (authService.accessDeniedMessage(); as avisoRestrito) {
          <div
            class="alert alert-error access-denied-banner"
            role="alert"
            aria-live="polite"
            data-testid="access-denied-banner"
          >
            <span>{{ avisoRestrito }}</span>
            <button
              type="button"
              class="btn-secondary btn-banner-close"
              (click)="authService.clearAccessDenied()"
            >
              Fechar
            </button>
          </div>
        }
        <router-outlet />
      </main>
      <footer class="shell-footer">
        <span class="footer-brand">SIGAAS — Sistema Integrado de Gestão Acadêmica</span
        ><span class="version-tag tabular-nums" data-testid="app-version">{{ appVersion }}</span>
      </footer>
      <sigaas-toast />
    </div>
  `,
})
export class ShellComponent {
  readonly appVersion = 'v1.0.0-rc.1';
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  readonly icons = {
    admin: Building2,
    secretaria: ClipboardList,
    calendar: Calendar,
    dashboard: ChartColumn,
    relatorios: FileText,
    historico: Clock,
    logout: LogOut,
    users: Users,
  };

  formatarPerfil(perfil: UserRole | null): string {
    switch (perfil) {
      case 'admin':
        return 'Administrador';
      case 'coordenador':
        return 'Coordenador';
      case 'secretaria':
        return 'Secretaria';
      case 'professor':
        return 'Docente';
      case 'aluno':
        return 'Discente';
      default:
        return 'Convidado';
    }
  }

  sair(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
