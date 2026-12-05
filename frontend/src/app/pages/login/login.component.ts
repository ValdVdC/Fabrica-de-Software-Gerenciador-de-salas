import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Building2, LogIn, LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <main class="login-page">
      <section class="login-box" aria-labelledby="login-title">
        <header class="login-header">
          <span class="login-brand-icon" aria-hidden="true">
            <lucide-angular [img]="icons.building" [size]="22" [strokeWidth]="2" />
          </span>
          <div>
            <h1 id="login-title">SIGAAS — Acesso ao Sistema</h1>
            <p class="desc">Sistema Integrado de Gestão de Salas e Escalas</p>
          </div>
        </header>

        @if (errorMessage()) {
          <div id="login-error" class="alert alert-error" role="alert" aria-live="polite">
            {{ errorMessage() }}
          </div>
        }

        <form (ngSubmit)="onSubmit()" class="login-form" novalidate>
          <div class="form-group">
            <label for="email" class="sigaas-field-label">E-mail institucional</label>
            <input
              id="email"
              type="email"
              name="email"
              [(ngModel)]="email"
              required
              maxlength="255"
              autocomplete="email"
              inputmode="email"
              spellcheck="false"
              placeholder="nome@sigaas.edu"
              class="form-input"
              [disabled]="isLoading()"
              [attr.aria-invalid]="!!errorMessage()"
              [attr.aria-describedby]="errorMessage() ? 'login-error' : null"
            />
          </div>

          <div class="form-group">
            <label for="senha" class="sigaas-field-label">Senha</label>
            <input
              id="senha"
              type="password"
              name="senha"
              [(ngModel)]="senha"
              required
              maxlength="72"
              autocomplete="current-password"
              placeholder="Digite sua senha"
              class="form-input"
              [disabled]="isLoading()"
              [attr.aria-invalid]="!!errorMessage()"
              [attr.aria-describedby]="errorMessage() ? 'login-error' : null"
            />
          </div>

          <button
            type="submit"
            class="btn-primary btn-submit login-submit"
            [disabled]="isLoading() || !email.trim() || !senha"
          >
            <lucide-angular [img]="icons.login" [size]="16" [strokeWidth]="2" aria-hidden="true" />
            <span>{{ isLoading() ? 'Autenticando…' : 'Entrar' }}</span>
          </button>
        </form>
      </section>
    </main>
  `,
})
export class LoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly icons = { building: Building2, login: LogIn };
  email = '';
  senha = '';
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) this.router.navigate([this.auth.getHomeRoute()]);
  }

  onSubmit(): void {
    const emailLimpo = this.email.trim();
    if (!emailLimpo || !this.senha || this.isLoading()) return;
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.auth
      .login({ email: emailLimpo, senha: this.senha })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => (this.isLoading.set(false), this.router.navigate([this.auth.getHomeRoute()])),
        error: (err) => {
          this.isLoading.set(false);
          const d = err?.error?.detail;
          const off = err?.status === 0 || (typeof err?.status === 'number' && err.status >= 500);
          // prettier-ignore
          const msg = Array.isArray(d) ? d.map((x: { msg?: string } | null) => x?.msg || 'Erro de validação').join(', ')
            : typeof d === 'string' ? d
            : off ? 'Serviço temporariamente indisponível. Tente novamente em instantes.' : 'Falha na autenticação. Verifique suas credenciais.';
          this.errorMessage.set(msg);
        },
      });
  }
}
