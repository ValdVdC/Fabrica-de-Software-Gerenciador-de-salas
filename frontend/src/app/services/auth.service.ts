import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export type UserRole = 'admin' | 'coordenador' | 'secretaria' | 'professor' | 'aluno';

const VALID_ROLES: ReadonlySet<UserRole> = new Set([
  'admin',
  'coordenador',
  'secretaria',
  'professor',
  'aluno',
]);

const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;

interface JwtPayload {
  exp?: unknown;
  sub?: unknown;
  perfil?: unknown;
  campus_id?: unknown;
}

export interface UserSummary {
  id: number;
  nome: string;
  email: string;
  perfil: UserRole;
  campus_id: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  usuario: UserSummary;
}

export interface LoginPayload {
  email: string;
  senha: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient, { optional: true });
  private readonly _currentRole = signal<UserRole | null>(null);
  private readonly _currentUser = signal<UserSummary | null>(null);
  private readonly _token = signal<string | null>(null);
  private readonly _accessDeniedMessage = signal<string | null>(null);

  readonly currentRole = this._currentRole.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();
  readonly token = this._token.asReadonly();
  readonly accessDeniedMessage = this._accessDeniedMessage.asReadonly();

  constructor() {
    this.restoreSession();
  }

  private restoreSession(): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }
      const storedToken = localStorage.getItem('sigaas_token');
      const storedUser = localStorage.getItem('sigaas_user');
      if (!storedToken || !storedUser) {
        if (storedToken || storedUser) {
          this.logout();
        }
        return;
      }
      const parsedUser = JSON.parse(storedUser) as unknown;
      if (
        !this.isValidUserSummary(parsedUser) ||
        !this.isTokenValidForUser(storedToken, parsedUser)
      ) {
        this.logout();
        return;
      }
      this._token.set(storedToken);
      this._currentUser.set(parsedUser);
      this._currentRole.set(parsedUser.perfil);
    } catch {
      this.logout();
    }
  }

  private isValidUserSummary(value: unknown): value is UserSummary {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }
    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate['id'] === 'number' &&
      Number.isFinite(candidate['id']) &&
      typeof candidate['campus_id'] === 'number' &&
      Number.isFinite(candidate['campus_id']) &&
      typeof candidate['perfil'] === 'string' &&
      VALID_ROLES.has(candidate['perfil'] as UserRole)
    );
  }

  private decodeBase64UrlJson(segment: string): Record<string, unknown> | null {
    if (!segment || !BASE64URL_RE.test(segment)) {
      return null;
    }
    try {
      const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }

  private decodeJwtPayload(token: string): JwtPayload | null {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
      return null;
    }
    const header = this.decodeBase64UrlJson(parts[0]);
    const alg = typeof header?.['alg'] === 'string' ? header['alg'].trim().toLowerCase() : '';
    if (!alg || alg === 'none') {
      return null;
    }
    return this.decodeBase64UrlJson(parts[1]) as JwtPayload | null;
  }

  private isTokenValidForUser(token: string | null, user: UserSummary | null): boolean {
    if (!token || !user || !this.isValidUserSummary(user)) {
      return false;
    }
    const payload = this.decodeJwtPayload(token);
    if (!payload || typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
      return false;
    }
    if (payload.exp * 1000 <= Date.now()) {
      return false;
    }
    // Valida coerência entre claims do JWT e resumo do usuário persistido
    if (typeof payload.perfil !== 'string' || payload.perfil !== user.perfil) {
      return false;
    }
    if (payload.sub !== undefined && String(payload.sub) !== String(user.id)) {
      return false;
    }
    if (payload.campus_id !== undefined && Number(payload.campus_id) !== user.campus_id) {
      return false;
    }
    return true;
  }

  login(payload: LoginPayload): Observable<TokenResponse> {
    if (!this.http) {
      throw new Error('HttpClient não disponível');
    }
    return this.http.post<TokenResponse>('/api/v1/auth/login', payload).pipe(
      tap((res) => {
        if (!this.isTokenValidForUser(res?.access_token ?? null, res?.usuario ?? null)) {
          this.logout();
          throw new Error('Sessão inválida retornada pelo servidor.');
        }
        this._token.set(res.access_token);
        this._currentUser.set(res.usuario);
        this._currentRole.set(res.usuario.perfil);
        this._accessDeniedMessage.set(null);
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('sigaas_token', res.access_token);
            localStorage.setItem('sigaas_user', JSON.stringify(res.usuario));
          }
        } catch {
          // Ignora falha de persistência em contextos com storage indisponível
        }
      }),
    );
  }

  getToken(): string | null {
    return this._token();
  }

  isAuthenticated(): boolean {
    const role = this._currentRole();
    return Boolean(
      role && VALID_ROLES.has(role) && this.isTokenValidForUser(this._token(), this._currentUser()),
    );
  }

  hasRole(role: string): boolean {
    return this._currentRole() === role;
  }

  isAdminOnly(): boolean {
    return this._currentRole() === 'admin';
  }

  canManageCampus(): boolean {
    const role = this._currentRole();
    return role === 'admin' || role === 'coordenador';
  }

  canAccessSecretaria(): boolean {
    const role = this._currentRole();
    return role === 'admin' || role === 'coordenador' || role === 'secretaria';
  }

  getHomeRoute(): string {
    if (!this.isAuthenticated()) {
      return '/login';
    }
    const role = this._currentRole();
    switch (role) {
      case 'admin':
      case 'coordenador':
        return '/admin';
      case 'secretaria':
      case 'professor':
      case 'aluno':
        return `/${role}`;
      default:
        return '/login';
    }
  }

  notifyAccessDenied(message?: string): void {
    const cleanMsg = message?.trim();
    this._accessDeniedMessage.set(
      cleanMsg || 'Acesso restrito: seu perfil não possui permissão para esta operação.',
    );
  }

  clearAccessDenied(): void {
    this._accessDeniedMessage.set(null);
  }

  logout(): void {
    this._token.set(null);
    this._currentUser.set(null);
    this._currentRole.set(null);
    this._accessDeniedMessage.set(null);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('sigaas_token');
        localStorage.removeItem('sigaas_user');
      }
    } catch {
      // Ignora falha de remoção em storage indisponível
    }
  }
}
