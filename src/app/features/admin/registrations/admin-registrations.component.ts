import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { Registration } from '../../../core/models';

@Component({
  selector: 'app-admin-registrations',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Toutes les inscriptions</mat-card-title>
          <button mat-raised-button color="accent" (click)="exportCsv()" [disabled]="loading()">
            <mat-icon>download</mat-icon>
            Exporter CSV
          </button>
        </mat-card-header>
        <mat-card-content>
          @if (loading()) {
            <div style="text-align: center; padding: 3rem;">
              <mat-spinner></mat-spinner>
            </div>
          } @else {
            <p>{{ registrations().length }} inscription(s)</p>
            <p style="color: rgba(0,0,0,0.6);">Table détaillée à implémenter</p>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { max-width: 1200px; margin: 2rem auto; padding: 0 1rem; }
    mat-card-header { display: flex; justify-content: space-between; align-items: center; }
    button { display: flex; align-items: center; gap: 0.5rem; }
  `]
})
export class AdminRegistrationsComponent implements OnInit {
  private adminService = inject(AdminService);
  private snackBar = inject(MatSnackBar);

  loading = signal(true);
  registrations = signal<Registration[]>([]);

  async ngOnInit() {
    try {
      const data = await this.adminService.listRegistrations();
      this.registrations.set(data);
    } catch (error) {
      console.error('Error loading registrations:', error);
    } finally {
      this.loading.set(false);
    }
  }

  async exportCsv() {
    try {
      const blob = await this.adminService.exportRegistrationsCsv();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `registrations-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      this.snackBar.open('Export réussi !', 'OK', { duration: 3000 });
    } catch (error: any) {
      this.snackBar.open(error.message || 'Erreur lors de l\'export', 'Fermer', {
        duration: 5000
      });
    }
  }
}
