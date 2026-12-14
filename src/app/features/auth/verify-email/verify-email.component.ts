
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div style="max-width: 450px; margin: 100px auto; padding: 30px; text-align: center; font-family: Arial;">
      <h1>Email Verification</h1>

      <p>{{ message }}</p>

      @if (verified) {
        <a routerLink="/auth/login">Go to Login</a>
      }

      @if (failed) {
        <a routerLink="/auth/register">Back to Register</a>
      }
    </div>
  `
})
export class VerifyEmailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);

  message = 'Verifying your email...';
  verified = false;
  failed = false;

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.message = 'Verification token is missing.';
      this.failed = true;
      return;
    }

    this.http.get(
      `${environment.apiUrl}/auth/verify-email`,
      { params: { token } }
    ).subscribe({
      next: (response: any) => {
        this.message = response.message || 'Email verified successfully!';
        this.verified = true;
      },
      error: (error) => {
        this.message =
          error.error?.message || 'Email verification failed. The link may be expired or invalid.';
        this.failed = true;
      }
    });
  }
}
