
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <aside class="sidebar">
        <h2 class="logo">AuthSystem<span>.</span></h2>

        <nav>
          <a class="nav-link active">Dashboard</a>
          <a class="nav-link">My Profile</a>
          <a class="nav-link">Settings</a>
        </nav>

        <button class="logout-btn" (click)="onLogout()">
          Logout
        </button>
      </aside>

      <main class="main-content">
        <header class="topbar">
          <div>
            <p class="eyebrow">OVERVIEW</p>
            <h1>Dashboard</h1>
          </div>
          <span class="online-badge">● Online</span>
        </header>

        @if (user(); as currentUser) {
          <section class="welcome-card">
            <div>
              <p>WELCOME BACK</p>
              <h2>Hello, {{ currentUser.name }}!</h2>
              <span>Your account is successfully connected.</span>
            </div>
            <div class="welcome-icon">✦</div>
          </section>

          <h2 class="section-title">Account Information</h2>

          <section class="info-grid">
            <div class="info-card">
              <span class="card-icon">👤</span>
              <p>Full Name</p>
              <h3>{{ currentUser.name }}</h3>
            </div>

            <div class="info-card">
              <span class="card-icon">✉</span>
              <p>Email Address</p>
              <h3>{{ currentUser.email }}</h3>
            </div>

            <div class="info-card">
              <span class="card-icon">🛡</span>
              <p>Account Status</p>
              <h3>
                <span [class.inactive]="!currentUser.isActive">
                  {{ currentUser.isActive ? 'Active' : 'Inactive' }}
                </span>
              </h3>
            </div>
          </section>
        } @else {
          <p class="loading">Loading your profile...</p>
        }
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      font-family: Arial, sans-serif;
      color: #e5e7eb;
    }

    .dashboard-container {
      display: flex;
      min-height: 100vh;
      background: #0f172a;
    }

    .sidebar {
      width: 240px;
      background: #111827;
      padding: 30px 20px;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
    }

    .logo {
      font-size: 23px;
      margin: 0 0 50px;
      color: white;
    }

    .logo span {
      color: #60a5fa;
    }

    nav {
      display: grid;
      gap: 12px;
    }

    .nav-link {
      padding: 14px;
      color: #9ca3af;
      border-radius: 9px;
      font-size: 14px;
    }

    .nav-link.active {
      background: #2563eb;
      color: white;
    }

    .logout-btn {
      margin-top: auto;
      padding: 13px;
      border: 1px solid #374151;
      background: #1f2937;
      color: white;
      border-radius: 9px;
      cursor: pointer;
    }

    .logout-btn:hover {
      background: #374151;
    }

    .main-content {
      flex: 1;
      padding: 40px;
      min-width: 0;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 35px;
    }

    .eyebrow {
      color: #60a5fa;
      font-size: 11px;
      letter-spacing: 2px;
    }

    h1 {
      margin: 5px 0;
      font-size: 32px;
    }

    .online-badge {
      color: #4ade80;
      background: #14532d;
      padding: 9px 15px;
      border-radius: 20px;
      font-size: 13px;
    }

    .welcome-card {
      background: linear-gradient(120deg, #1d4ed8, #6d28d9);
      border-radius: 18px;
      padding: 35px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
    }

    .welcome-card p {
      font-size: 12px;
      letter-spacing: 2px;
    }

    .welcome-card h2 {
      font-size: 28px;
      margin: 12px 0;
    }

    .welcome-card span {
      color: #dbeafe;
    }

    .welcome-icon {
      font-size: 65px;
      opacity: 0.8;
    }

    .section-title {
      font-size: 20px;
      margin-bottom: 20px;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
    }

    .info-card {
      background: #1e293b;
      padding: 25px;
      border: 1px solid #334155;
      border-radius: 15px;
      min-width: 0;
    }

    .card-icon {
      font-size: 25px;
    }

    .info-card p {
      color: #94a3b8;
      font-size: 13px;
    }

    .info-card h3 {
      font-size: 16px;
      overflow-wrap: anywhere;
    }

    .info-card h3 span {
      color: #4ade80;
    }

    .info-card h3 span.inactive {
      color: #f87171;
    }

    .loading {
      color: #94a3b8;
    }

    @media (max-width: 800px) {
      .sidebar {
        width: 170px;
      }

      .main-content {
        padding: 25px;
      }

      .info-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 550px) {
      .dashboard-container {
        flex-direction: column;
      }

      .sidebar {
        width: 100%;
        gap: 20px;
      }

      .logo {
        margin-bottom: 10px;
      }

      .logout-btn {
        margin-top: 0;
      }

      .main-content {
        padding: 20px;
      }

      .welcome-card h2 {
        font-size: 21px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  user = this.authService.currentUser;

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      error: (err: unknown) => {
        console.error('Failed to load user profile:', err);
      }
    });
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
