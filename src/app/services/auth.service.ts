import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AdminUser {
  id: number | string;
  name: string;
  email: string;
  role: string;
}

const ADMIN_STORAGE_KEY = 'meu_primeiro_projeto_admin_session';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly loginEndpoint = `${environment.apiUrl}/auth/login`;

  private readonly _currentAdmin = signal<AdminUser | null>(this.loadSession());

  readonly currentAdmin = this._currentAdmin.asReadonly();
  readonly isAuthenticated = computed(() => this._currentAdmin() !== null);

  login(email: string, password: string): Observable<AdminUser> {
    return this.http
      .post<AdminUser>(this.loginEndpoint, {
        email: email.trim().toLowerCase(),
        password,
      })
      .pipe(
        tap((session) => {
          this.saveSession(session);
          this._currentAdmin.set(session);
        }),
        catchError((err: unknown) => {
          if (err instanceof HttpErrorResponse && err.status === 401) {
            return throwError(
              () => new Error(err.error?.message || 'E-mail ou senha de administrador inválidos.')
            );
          }
          return throwError(
            () =>
              new Error(
                'Erro ao conectar à API SQLite. Verifique se o servidor da API está em execução.'
              )
          );
        })
      );
  }

  logout(): void {
    this.clearSession();
    this._currentAdmin.set(null);
    void this.router.navigate(['/admin/login']);
  }

  private loadSession(): AdminUser | null {
    try {
      const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AdminUser) : null;
    } catch {
      return null;
    }
  }

  private saveSession(session: AdminUser): void {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  private clearSession(): void {
    try {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }
}
