
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="forgot-page">
      <div class="forgot-card">

        <div class="brand-icon">✦</div>

        <h1>Forgot Password?</h1>
        <p>Enter your email address and we'll send you a password reset link.</p>

        <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()">

          <div class="form-group">
            <label for="email">Email Address</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="Enter your email"
            >
          </div>

          @if (success()) {
            <p class="success-message">{{ success() }}</p>
          }

          @if (error()) {
            <p class="error-message">{{ error() }}</p>
          }

          <button type="submit" [disabled]="forgotForm.invalid || isLoading()">
            {{ isLoading() ? 'Sending...' : 'Send Reset Link' }}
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
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  readonly isLoading = signal(false);
  readonly success = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  onSubmit(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.success.set(null);
    this.error.set(null);

    const email = this.forgotForm.value.email!;

    this.authService.forgotPassword(email).subscribe({
      next: (response) => {
        this.success.set(
          response.message || 'If the account exists, a password reset email has been sent.'
        );
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(
          err.error?.message || 'Unable to process your request. Please try again.'
        );
        this.isLoading.set(false);
      }
    });
  }
}
