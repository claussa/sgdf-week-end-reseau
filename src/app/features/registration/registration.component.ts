import { Component, inject, OnInit, signal } from '@angular/core';
import {FormBuilder, FormArray, ReactiveFormsModule, Validators, FormControl} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { RegistrationService } from '../../core/services/registration.service';
import { Presence, Sleeping, Diet } from '../../core/models';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatRadioModule,
    MatSelectModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule
  ],
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.scss']
})
export class RegistrationComponent implements OnInit {
  private fb = inject(FormBuilder);
  private regService = inject(RegistrationService);
  private snackBar = inject(MatSnackBar);

  loading = signal(true);
  saving = signal(false);
  isAdmin = signal(false);
  closedForUser = signal(false);

  closureBanner = 'Les inscriptions ferment le 7 janvier 2026 à 23:59:59 (Europe/Paris).';

  registrationForm = this.fb.group({
    presence: ['indecis' as Presence, Validators.required],
    sleeping: [{ value: null as Sleeping | null, disabled: true }],
    childcare_needed: [false],
    children_count: [{ value: 0, disabled: true }],
    children_ages: this.fb.array<number>([]),
    diet: ['aucun' as Diet, Validators.required],
    allergies: [''],
    wishes: ['']
  });

  get childrenAges(): FormArray<FormControl<number | null>> {
    return this.registrationForm.get('children_ages') as FormArray;
  }

  get isPresent(): boolean {
    return this.registrationForm.get('presence')?.value === 'present';
  }

  get childcareNeeded(): boolean {
    return !!this.registrationForm.get('childcare_needed')?.value;
  }

  async ngOnInit() {
    try {
      // Get context (profile and closure status)
      const context = await this.regService.getContext();
      this.isAdmin.set(!!context.profile?.is_admin);
      this.closedForUser.set(context.closedForUser);

      // Load existing registration
      const registration = await this.regService.getMyRegistration();

      if (registration) {
        // Clear children ages array first
        this.childrenAges.clear();

        // Patch values
        this.registrationForm.patchValue({
          presence: registration.presence,
          sleeping: registration.sleeping,
          childcare_needed: registration.childcare_needed,
          children_count: registration.children_count,
          diet: registration.diet,
          allergies: registration.allergies,
          wishes: registration.wishes
        });

        // Re-populate children ages
        registration.children_ages.forEach(age => {
          this.childrenAges.push(this.fb.control(age, [Validators.required, Validators.min(0), Validators.max(17)]));
        });
      }

      // Set up form logic
      this.setupFormLogic();

      // Disable form if closed and not admin
      if (this.closedForUser() && !this.isAdmin()) {
        this.registrationForm.disable();
      }
    } catch (error: any) {
      this.snackBar.open(error.message || 'Erreur lors du chargement', 'Fermer', {
        duration: 5000
      });
    } finally {
      this.loading.set(false);
    }
  }

  private setupFormLogic() {
    const presenceCtrl = this.registrationForm.get('presence')!;
    const sleepingCtrl = this.registrationForm.get('sleeping')!;
    const childcareCtrl = this.registrationForm.get('childcare_needed')!;
    const childrenCountCtrl = this.registrationForm.get('children_count')!;

    // Handle presence changes
    presenceCtrl.valueChanges.subscribe(presence => {
      if (presence === 'present') {
        sleepingCtrl.enable();
        sleepingCtrl.setValidators(Validators.required);
      } else {
        sleepingCtrl.disable();
        sleepingCtrl.clearValidators();
        sleepingCtrl.setValue(null);
      }
      sleepingCtrl.updateValueAndValidity();
    });

    // Handle childcare changes
    childcareCtrl.valueChanges.subscribe(needed => {
      if (needed) {
        childrenCountCtrl.enable();
        childrenCountCtrl.setValidators([Validators.required, Validators.min(1)]);
      } else {
        childrenCountCtrl.disable();
        childrenCountCtrl.clearValidators();
        childrenCountCtrl.setValue(0);
        this.childrenAges.clear();
      }
      childrenCountCtrl.updateValueAndValidity();
    });

    // Handle children count changes
    childrenCountCtrl.valueChanges.subscribe(count => {
      const currentCount = this.childrenAges.length;
      const newCount = count || 0;

      if (newCount > currentCount) {
        // Add controls
        for (let i = currentCount; i < newCount; i++) {
          this.childrenAges.push(
            this.fb.control(0, [Validators.required, Validators.min(0), Validators.max(17)])
          );
        }
      } else if (newCount < currentCount) {
        // Remove controls
        for (let i = currentCount - 1; i >= newCount; i--) {
          this.childrenAges.removeAt(i);
        }
      }
    });

    // Trigger initial setup
    presenceCtrl.updateValueAndValidity();
    childcareCtrl.updateValueAndValidity();
  }

  async onSubmit() {
    if (this.registrationForm.invalid) {
      this.snackBar.open('Veuillez remplir tous les champs requis', 'Fermer', {
        duration: 3000
      });
      return;
    }

    if (this.closedForUser() && !this.isAdmin()) {
      this.snackBar.open('Les inscriptions sont fermées', 'Fermer', {
        duration: 3000
      });
      return;
    }

    this.saving.set(true);

    try {
      const formValue = this.registrationForm.getRawValue();

      await this.regService.upsertMyRegistration({
        presence: formValue.presence as Presence,
        sleeping: formValue.sleeping as Sleeping | null,
        childcare_needed: formValue.childcare_needed || false,
        children_count: formValue.children_count || 0,
        children_ages: (formValue.children_ages ?? []).filter((age): age is number => age !== null),
        diet: formValue.diet as Diet,
        allergies: formValue.allergies || '',
        wishes: formValue.wishes || '',
        user_id: '' // Will be set by service
      });

      this.snackBar.open('Inscription sauvegardée avec succès !', 'OK', {
        duration: 3000
      });
    } catch (error: any) {
      this.snackBar.open(
        error.message || 'Erreur lors de la sauvegarde',
        'Fermer',
        { duration: 5000 }
      );
    } finally {
      this.saving.set(false);
    }
  }

  protected readonly FormControl = FormControl;
}
