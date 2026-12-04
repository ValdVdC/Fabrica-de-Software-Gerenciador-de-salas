import { HttpTestingController } from '@angular/common/http/testing';
import { AuthService, TokenResponse, UserRole, UserSummary } from '../services/auth.service';

export function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function createMockJwt(overrides?: {
  exp?: unknown;
  sub?: string;
  perfil?: string;
  campus_id?: number;
  alg?: string;
  nome?: string;
}): string {
  const header = toBase64Url(JSON.stringify({ alg: overrides?.alg ?? 'HS256', typ: 'JWT' }));
  const payloadObj: Record<string, unknown> = {
    sub: overrides?.sub ?? '1',
    perfil: overrides?.perfil ?? 'admin',
    campus_id: overrides?.campus_id ?? 1,
  };
  if (overrides && 'exp' in overrides) {
    payloadObj['exp'] = overrides.exp;
  } else {
    payloadObj['exp'] = Math.floor(Date.now() / 1000) + 3600;
  }
  if (overrides?.nome) {
    payloadObj['nome'] = overrides.nome;
  }
  return `${header}.${toBase64Url(JSON.stringify(payloadObj))}.test_signature`;
}

export function createMockUser(
  role: UserRole,
  options?: { campus_id?: number; nome?: string; email?: string; id?: number },
): UserSummary {
  return {
    id: options?.id ?? 1,
    nome: options?.nome ?? `Usuário ${role}`,
    email: options?.email ?? `${role}@sigaas.edu`,
    perfil: role,
    campus_id: options?.campus_id ?? 1,
  };
}

export function seedAuthStorage(
  role: UserRole,
  options?: { exp?: unknown; campus_id?: number; nome?: string; email?: string; id?: number },
): { token: string; user: UserSummary } {
  const user = createMockUser(role, options);
  const token = createMockJwt({
    ...(options && 'exp' in options ? { exp: options.exp } : {}),
    sub: String(user.id),
    perfil: role,
    campus_id: user.campus_id,
  });
  localStorage.setItem('sigaas_token', token);
  localStorage.setItem('sigaas_user', JSON.stringify(user));
  return { token, user };
}

export function seedAuthViaLogin(
  auth: AuthService,
  httpMock: HttpTestingController,
  role: UserRole,
  options?: { exp?: number; campus_id?: number; nome?: string; email?: string; id?: number },
): void {
  const user = createMockUser(role, options);
  const token = createMockJwt({
    ...(options?.exp !== undefined ? { exp: options.exp } : {}),
    sub: String(user.id),
    perfil: role,
    campus_id: user.campus_id,
  });
  const response: TokenResponse = {
    access_token: token,
    token_type: 'bearer',
    usuario: user,
  };
  auth.login({ email: user.email, senha: '123' }).subscribe();
  httpMock.expectOne('/api/v1/auth/login').flush(response);
}
