import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/registration', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./features/onboarding/login.component').then(m => m.LoginComponent) },
  { path: 'auth/callback', loadComponent: () => import('./features/onboarding/auth-callback.component').then(m => m.AuthCallbackComponent) },
  { path: 'onboarding', canActivate: [authGuard], loadComponent: () => import('./features/onboarding/onboarding.component').then(m => m.OnboardingComponent) },
  { path: 'registration', canActivate: [authGuard], loadComponent: () => import('./features/registration/registration.component').then(m => m.RegistrationComponent) },
  { path: 'account', canActivate: [authGuard], loadComponent: () => import('./features/account/account.component').then(m => m.AccountComponent) },
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'import', loadComponent: () => import('./features/admin/import/admin-import.component').then(m => m.AdminImportComponent) },
      { path: 'users', loadComponent: () => import('./features/admin/users/admin-users.component').then(m => m.AdminUsersComponent) },
      { path: 'registrations', loadComponent: () => import('./features/admin/registrations/admin-registrations.component').then(m => m.AdminRegistrationsComponent) },
      { path: 'wishes', loadComponent: () => import('./features/admin/wishes/admin-wishes.component').then(m => m.AdminWishesComponent) }
    ]
  },
  { path: '**', redirectTo: '/registration' }
];
