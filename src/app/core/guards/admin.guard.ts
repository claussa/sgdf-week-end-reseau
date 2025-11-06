import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { ProfileService } from '../services/profile.service';
import { AuthService } from '../auth/auth.service';

export const adminGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const profileService = inject(ProfileService);
  const router = inject(Router);

  // First check if authenticated
  const session = await authService.getSession();
  if (!session) {
    router.navigate(['/login']);
    return false;
  }

  // Check if user is admin
  try {
    const profile = await profileService.getMyProfile();
    if (!profile.is_admin) {
      router.navigate(['/']);
      return false;
    }
    return true;
  } catch (error) {
    router.navigate(['/']);
    return false;
  }
};
