import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth/auth.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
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
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  loading = signal(false);
  emailSent = signal(false);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  async onSubmit() {
    if (this.loginForm.invalid) return;

    this.loading.set(true);
    const email = this.loginForm.value.email!;

    try {
      const { error } = await this.authService.signInWithMagic(email);

      if (error) {
        this.snackBar.open(error.message || 'Error sending magic link', 'Close', {
          duration: 5000
        });
      } else {
        this.emailSent.set(true);
        this.snackBar.open('Check your email for the magic link!', 'OK', {
          duration: 10000
        });
      }
    } catch (error: any) {
      this.snackBar.open(error.message || 'An error occurred', 'Close', {
        duration: 5000
      });
    } finally {
      this.loading.set(false);
    }
  }
}
