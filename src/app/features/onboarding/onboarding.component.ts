import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProfileService } from '../../core/services/profile.service';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.scss']
})
export class OnboardingComponent implements OnInit {
  private fb = inject(FormBuilder);
  private profileService = inject(ProfileService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  loading = signal(true);
  saving = signal(false);

  profileForm = this.fb.group({
    first_name: ['', Validators.required],
    last_name: ['', Validators.required],
    mission: ['', Validators.required]
  });

  async ngOnInit() {
    try {
      // Link to people table if applicable
      await this.profileService.ensureLinkPeople();

      // Load current profile
      const profile = await this.profileService.getMyProfile();

      // Pre-fill form
      this.profileForm.patchValue({
        first_name: profile.first_name,
        last_name: profile.last_name,
        mission: profile.mission
      });
    } catch (error: any) {
      this.snackBar.open(error.message || 'Error loading profile', 'Close', {
        duration: 5000
      });
    } finally {
      this.loading.set(false);
    }
  }

  async onSubmit() {
    if (this.profileForm.invalid) return;

    this.saving.set(true);

    try {
      await this.profileService.upsertMyProfile({
        first_name: this.profileForm.value.first_name!,
        last_name: this.profileForm.value.last_name!,
        mission: this.profileForm.value.mission!
      });

      this.snackBar.open('Profil sauvegardé avec succès !', 'OK', {
        duration: 3000
      });

      // Redirect to registration
      this.router.navigate(['/registration']);
    } catch (error: any) {
      this.snackBar.open(error.message || 'Error saving profile', 'Close', {
        duration: 5000
      });
    } finally {
      this.saving.set(false);
    }
  }
}
