import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-wishes',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatProgressSpinnerModule],
  template: `
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Souhaits et remarques</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          @if (loading()) {
            <div style="text-align: center; padding: 3rem;">
              <mat-spinner></mat-spinner>
            </div>
          } @else {
            @for (wish of wishes(); track wish.user_id) {
              <div class="wish-card">
                <div class="wish-header">
                  <strong>{{ wish.first_name }} {{ wish.last_name }}</strong>
                  <span class="email">{{ wish.email }}</span>
                </div>
                <p class="wish-content">{{ wish.wishes }}</p>
              </div>
            } @empty {
              <p style="text-align: center; color: rgba(0,0,0,0.6); padding: 2rem;">
                Aucun souhait enregistré
              </p>
            }
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { max-width: 900px; margin: 2rem auto; padding: 0 1rem; }
    .wish-card { padding: 1rem; margin-bottom: 1rem; border: 1px solid rgba(0,0,0,0.12); border-radius: 4px; }
    .wish-header { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
    .email { font-size: 0.85rem; color: rgba(0,0,0,0.6); }
    .wish-content { margin: 0; white-space: pre-wrap; }
  `]
})
export class AdminWishesComponent implements OnInit {
  private adminService = inject(AdminService);

  loading = signal(true);
  wishes = signal<any[]>([]);

  async ngOnInit() {
    try {
      const data = await this.adminService.listWishes();
      this.wishes.set(data);
    } catch (error) {
      console.error('Error loading wishes:', error);
    } finally {
      this.loading.set(false);
    }
  }
}
