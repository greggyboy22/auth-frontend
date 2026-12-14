
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="reset-page">
      <div class="reset-card">
        <div class="brand-icon">✦</div>

        <h1>Reset Password</h1>
        <p>Enter your new password below.</p>

        <form [formGroup]="resetForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="password">New Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="Enter new password"
            >
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              formControlName="confirmPassword"
              placeholder="Confirm new password"
            >
          </div>

          @if (error()) {
            <p class="error-message">{{ error() }}</p>
          }

          @if (success()) {
            <p class="success-message">{{ success() }}</p>
          }

          <button
            type="submit"
            [disabled]="resetForm.invalid || isLoading()"
          >
            {{ isLoading() ? 'Resetting...' : 'Reset Password' }}
          </button>
        </form>

        <p class="back-login">
          Remember your password?
          <a routerLink="/auth/login">Back to Login</a>
        </p>
      </div>
    </div>
  `
})
export class ResetPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  private readonly token = this.route.snapshot.queryParamMap.get('token');

  resetForm = this.fb.group({
    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
    ]],
    confirmPassword: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    if (!this.token) {
      this.error.set('Invalid or missing reset link. Please request a new one.');
      return;
    }

    const { password, confirmPassword } = this.resetForm.getRawValue();

    if (!password || password !== confirmPassword) {
      this.error.set('Passwords do not match.');
      return;
    }

    this.error.set(null);
    this.isLoading.set(true);

    this.authService.resetPassword(this.token, password).subscribe({
      next: (response) => {
        this.success.set(response.message || 'Password reset successfully.');
        this.isLoading.set(false);
        this.resetForm.reset();
      },
      error: (err: HttpErrorResponse) => {
        const message =
          typeof err.error?.message === 'string'
            ? err.error.message
            : 'Unable to reset your password. Please try again.';
        this.error.set(message);
        this.isLoading.set(false);
      }
    });
  }
}
