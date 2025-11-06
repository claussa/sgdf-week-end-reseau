import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-import',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="import-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Importer des personnes (CSV)</mat-card-title>
          <mat-card-subtitle>
            Format attendu: email, first_name, last_name, mission, profile
          </mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="upload-zone">
            <input
              type="file"
              #fileInput
              accept=".csv"
              (change)="onFileSelected($event)"
              style="display: none"
            />
            <button
              mat-raised-button
              color="primary"
              (click)="fileInput.click()"
              [disabled]="uploading()"
            >
              <mat-icon>upload_file</mat-icon>
              Sélectionner un fichier CSV
            </button>

            @if (selectedFile()) {
              <div class="file-info">
                <mat-icon>description</mat-icon>
                <span>{{ selectedFile()!.name }}</span>
                <button
                  mat-icon-button
                  (click)="clearFile()"
                  [disabled]="uploading()"
                >
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            }

            @if (uploading()) {
              <div class="uploading">
                <mat-spinner diameter="40"></mat-spinner>
                <p>Import en cours...</p>
              </div>
            }

            @if (result()) {
              <div class="result">
                <h3>Résultat de l'import</h3>
                <div class="result-stats">
                  <div class="stat success">
                    <mat-icon>check_circle</mat-icon>
                    <span>{{ result()!.inserted }} insérés</span>
                  </div>
                  <div class="stat info">
                    <mat-icon>update</mat-icon>
                    <span>{{ result()!.updated }} mis à jour</span>
                  </div>
                  <div class="stat error">
                    <mat-icon>error</mat-icon>
                    <span>{{ result()!.errors }} erreurs</span>
                  </div>
                </div>
              </div>
            }
          </div>

          <div class="actions">
            <button
              mat-raised-button
              color="accent"
              (click)="upload()"
              [disabled]="!selectedFile() || uploading()"
            >
              <mat-icon>cloud_upload</mat-icon>
              Importer
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .import-container {
      max-width: 800px;
      margin: 2rem auto;
      padding: 0 1rem;
    }

    .upload-zone {
      padding: 2rem;
      border: 2px dashed rgba(0, 0, 0, 0.12);
      border-radius: 8px;
      text-align: center;
      margin-bottom: 1rem;
    }

    .file-info {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-top: 1rem;
      padding: 0.75rem;
      background-color: #f5f5f5;
      border-radius: 4px;
    }

    .uploading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      margin-top: 2rem;
    }

    .result {
      margin-top: 2rem;
      text-align: left;

      h3 {
        margin-bottom: 1rem;
      }
    }

    .result-stats {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .stat {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem;
      border-radius: 4px;

      &.success {
        background-color: #e8f5e9;
        color: #2e7d32;
      }

      &.info {
        background-color: #e3f2fd;
        color: #1565c0;
      }

      &.error {
        background-color: #ffebee;
        color: #c62828;
      }
    }

    .actions {
      display: flex;
      justify-content: flex-end;

      button {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
    }
  `]
})
export class AdminImportComponent {
  private adminService = inject(AdminService);
  private snackBar = inject(MatSnackBar);

  selectedFile = signal<File | null>(null);
  uploading = signal(false);
  result = signal<{ inserted: number; updated: number; errors: number } | null>(null);

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile.set(input.files[0]);
      this.result.set(null);
    }
  }

  clearFile() {
    this.selectedFile.set(null);
    this.result.set(null);
  }

  async upload() {
    const file = this.selectedFile();
    if (!file) return;

    this.uploading.set(true);
    this.result.set(null);

    try {
      const result = await this.adminService.importPeopleCsv(file);
      this.result.set(result);

      if (result.errors === 0) {
        this.snackBar.open('Import réussi !', 'OK', { duration: 3000 });
      } else {
        this.snackBar.open(`Import terminé avec ${result.errors} erreur(s)`, 'OK', {
          duration: 5000
        });
      }
    } catch (error: any) {
      this.snackBar.open(error.message || 'Erreur lors de l\'import', 'Fermer', {
        duration: 5000
      });
    } finally {
      this.uploading.set(false);
    }
  }
}
