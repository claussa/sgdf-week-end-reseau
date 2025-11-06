import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <div style="max-width: 1200px; margin: 2rem auto; padding: 0 1rem;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Gestion des utilisateurs</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p>Fonctionnalité de gestion des utilisateurs à implémenter</p>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class AdminUsersComponent {}
