
import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, tap, throwError, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthUser {
  id?: string | number;
  name: string;
  email: string;
  isActive?: boolean;
}

interface LoginResponse {
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  data: null;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
  data: null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly tokenKey = 'auth_token';
  private readonly http = inject(HttpClient);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly currentUser = signal<AuthUser | null>(null);

  currentToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return this.currentToken() !== null;
  }

  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  clearToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  logout(): void {
    this.clearToken();
    this.currentUser.set(null);
  }

  login(credentials: {
    email: string;
    password: string;
  }): Observable<LoginResponse> {
    this.isLoading.set(true);
    this.error.set(null);

    return this.http.post<LoginResponse>(
      `${environment.apiUrl}/auth/login`,
      credentials
    ).pipe(
      tap((response) => {
        const token = response.data.token;

        if (token) {
          this.setToken(token);
        }

        if (response.data.user) {
          this.currentUser.set(response.data.user);
        }
      }),
      catchError((err: unknown) => {
        const message =
          err instanceof Error ? err.message : 'Login failed';

        this.error.set(message);
        return throwError(() => err);
      }),
      finalize(() => this.isLoading.set(false))
    );
  }

  register(data: {
    name: string;
    email: string;
    password: string;
    age?: number;
  }): Observable<any> {
    this.isLoading.set(true);
    this.error.set(null);

    return this.http.post(
      `${environment.apiUrl}/auth/register`,
      data
    ).pipe(
      catchError((err: unknown) => {
        const message =
          err instanceof Error ? err.message : 'Registration failed';

        this.error.set(message);
        return throwError(() => err);
      }),
      finalize(() => this.isLoading.set(false))
    );
  }

  getCurrentUser(): Observable<AuthUser> {
    return this.http.get<{ data: AuthUser }>(
      `${environment.apiUrl}/auth/me`
    ).pipe(
      map((response) => response.data),
      tap((user) => this.currentUser.set(user))
    );
  }

  // Request password reset
  forgotPassword(email: string): Observable<ForgotPasswordResponse> {
    return this.http.post<ForgotPasswordResponse>(
      `${environment.apiUrl}/auth/forgot-password`,
      { email }
    );
  }

  resetPassword(token: string, newPassword: string): Observable<ResetPasswordResponse> {
    return this.http.post<ResetPasswordResponse>(
      `${environment.apiUrl}/auth/reset-password`,
      { token, newPassword }
    );
  }
}
