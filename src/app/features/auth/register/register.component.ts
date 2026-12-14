
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="register-container">
      <h1>Create Account</h1>
      <p>Register your account below.</p>

      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">

        <label for="name">Full Name</label>
        <input
          id="name"
          type="text"
          formControlName="name"
          placeholder="Enter your full name"
        />

        @if (registerForm.controls.name.touched && registerForm.controls.name.invalid) {
          <small>Name must be at least 2 characters.</small>
        }

        <label for="email">Email</label>
        <input
          id="email"
          type="email"
          formControlName="email"
          placeholder="Enter your email"
        />

        @if (registerForm.controls.email.touched && registerForm.controls.email.invalid) {
          <small>Please enter a valid email.</small>
        }

        <label for="password">Password</label>
        <input
          id="password"
          type="password"
          formControlName="password"
          placeholder="At least 8 characters, with a letter and number"
        />

        @if (registerForm.controls.password.touched && registerForm.controls.password.invalid) {
          <small>Password needs 8 characters, at least one letter and one number.</small>
        }

        <label for="age">Age (optional)</label>
        <input
          id="age"
          type="number"
          formControlName="age"
          placeholder="Enter your age"
        />

        @if (errorMessage) {
          <p class="error">{{ errorMessage }}</p>
        }

        @if (successMessage) {
          <p class="success">{{ successMessage }}</p>
        }

        <button type="submit" [disabled]="registerForm.invalid || auth.isLoading()">
          {{ auth.isLoading() ? 'Registering...' : 'Create Account' }}
        </button>
      </form>

      <p class="login-link">
        Already have an account?
        <a routerLink="/auth/login">Login</a>
      </p>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      padding: 30px 16px;
      box-sizing: border-box;
      background: #f1f5f9;
      font-family: Arial, sans-serif;
    }

    .register-container {
      max-width: 420px;
      margin: 50px auto;
      padding: 30px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
    }

    h1 {
      text-align: center;
      margin-bottom: 10px;
      color: #222;
    }

    .register-container > p {
      text-align: center;
      color: #666;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 25px;
    }

    label {
      font-weight: bold;
      color: #333;
    }

    input {
      width: 100%;
      box-sizing: border-box;
      padding: 12px;
      border: 1px solid #ccc;
      border-radius: 6px;
      font-size: 14px;
    }

    input:focus {
      outline: none;
      border-color: #2563eb;
    }

    small, .error {
      color: #dc2626;
    }

    .success {
      color: #15803d;
    }

    button {
      padding: 12px;
      margin-top: 10px;
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 16px;
      cursor: pointer;
    }

    button:hover:not(:disabled) {
      background: #1d4ed8;
    }

    button:disabled {
      background: #999;
      cursor: not-allowed;
    }

    .login-link {
      margin-top: 20px;
    }

    a {
      color: #2563eb;
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);

  errorMessage = '';
  successMessage = '';

  registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(50),
      Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
    ]],
    age: [null as number | null, [Validators.min(13), Validators.max(120)]]
  });

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const formData = this.registerForm.getRawValue();

    const data = {
      name: formData.name!,
      email: formData.email!,
      password: formData.password!,
      ...(formData.age !== null ? { age: Number(formData.age) } : {})
    };

    this.errorMessage = '';
    this.successMessage = '';

    this.auth.register(data).subscribe({
      next: () => {
        this.successMessage =
          'Registration successful! Please check your email to verify your account.';
      },
      error: (err) => {
        this.errorMessage =
          err.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}
