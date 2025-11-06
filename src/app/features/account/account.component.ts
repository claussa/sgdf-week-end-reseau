import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { Profile } from '../../core/models';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="account-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Mon compte</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          @if (loading()) {
            <div class="loading-container">
              <mat-spinner></mat-spinner>
            </div>
          } @else if (profile()) {
            <div class="profile-info">
              <div class="info-row">
                <strong>Email:</strong>
                <span>{{ profile()!.email }}</span>
              </div>
              <div class="info-row">
                <strong>Prénom:</strong>
                <span>{{ profile()!.first_name }}</span>
              </div>
              <div class="info-row">
                <strong>Nom:</strong>
                <span>{{ profile()!.last_name }}</span>
              </div>
              <div class="info-row">
                <strong>Mission:</strong>
                <span>{{ profile()!.mission }}</span>
              </div>
              @if (profile()!.is_admin) {
                <div class="info-row admin-badge">
                  <mat-icon>admin_panel_settings</mat-icon>
                  <span>Administrateur</span>
                </div>
              }
            </div>

            <div class="actions">
              <button mat-raised-button (click)="goToOnboarding()">
                <mat-icon>edit</mat-icon>
                Modifier mon profil
              </button>
              <button mat-raised-button color="warn" (click)="signOut()">
                <mat-icon>logout</mat-icon>
                Déconnexion
              </button>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .account-container {
      max-width: 600px;
      margin: 2rem auto;
      padding: 0 1rem;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      padding: 3rem 0;
    }

    .profile-info {
      margin-bottom: 2rem;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 0;
      border-bottom: 1px solid rgba(0, 0, 0, 0.12);

      &.admin-badge {
        color: #1976d2;
        font-weight: 500;
        gap: 0.5rem;
        align-items: center;
      }

      strong {
        color: rgba(0, 0, 0, 0.6);
      }
    }

    .actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;

      button {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
    }
  `]
})
export class AccountComponent implements OnInit {
  private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private router = inject(Router);

  loading = signal(true);
  profile = signal<Profile | null>(null);

  async ngOnInit() {
    try {
      const profileData = await this.profileService.getMyProfile();
      this.profile.set(profileData);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      this.loading.set(false);
    }
  }

  goToOnboarding() {
    this.router.navigate(['/onboarding']);
  }

  async signOut() {
    await this.authService.signOut();
  }
}
