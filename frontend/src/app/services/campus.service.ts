import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, finalize, tap, throwError } from 'rxjs';

export interface CampusCreate {
  nome: string;
  cidade: string;
  endereco: string;
}
export interface CampusRead extends CampusCreate {
  id: number;
  ativo: boolean;
}

@Injectable({ providedIn: 'root' })
export class CampusService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/campi';
  private readonly _campi = signal<CampusRead[]>([]);
  private readonly _activeRequests = signal<number>(0);
  private readonly _errorMessage = signal<string | null>(null);

  readonly campi = this._campi.asReadonly();
  readonly campiMap = computed(() => new Map(this._campi().map((c) => [c.id, c.nome])));
  readonly isLoading = computed(() => this._activeRequests() > 0);
  readonly errorMessage = this._errorMessage.asReadonly();

  // prettier-ignore
  listarCampi(skip = 0, limit = 100): Observable<CampusRead[]> {
    const params = new HttpParams().set('skip', String(skip)).set('limit', String(limit));
    return this.executar(this.http.get<CampusRead[]>(this.baseUrl, { params }), (l) => this._campi.set(l), 'Erro ao carregar lista de campi.');
  }

  // prettier-ignore
  obterCampus(id: number): Observable<CampusRead> {
    return this.executar(this.http.get<CampusRead>(`${this.baseUrl}/${id}`), undefined, 'Erro ao consultar campus.');
  }

  // prettier-ignore
  criarCampus(payload: CampusCreate): Observable<CampusRead> {
    return this.executar(this.http.post<CampusRead>(this.baseUrl, payload), (n) => this._campi.update((l) => [...l, n]), 'Erro ao cadastrar campus.');
  }

  limparErro(): void {
    this._errorMessage.set(null);
  }

  // prettier-ignore
  private executar<T>(obs$: Observable<T>, onNext: ((res: T) => void) | undefined, fallback: string): Observable<T> {
    this._activeRequests.update((c) => c + 1);
    this._errorMessage.set(null);
    return obs$.pipe(
      tap((res) => onNext?.(res)),
      catchError((err) => {
        const d = err?.error?.detail;
        this._errorMessage.set(typeof d === 'string' ? d : Array.isArray(d) && d[0]?.msg ? String(d[0].msg) : fallback);
        return throwError(() => err);
      }),
      finalize(() => this._activeRequests.update((c) => Math.max(0, c - 1))),
    );
  }
}
