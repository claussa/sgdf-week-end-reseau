import { Directive, inject, effect, TemplateRef, ViewContainerRef } from '@angular/core';
import { ProfileService } from '../services/profile.service';

/**
 * Structural directive that conditionally shows/hides elements based on admin status
 * Usage: <div *appIfAdmin>Admin only content</div>
 */
@Directive({
  selector: '[appIfAdmin]',
  standalone: true
})
export class IfAdminDirective {
  private profileService = inject(ProfileService);
  private templateRef = inject(TemplateRef<any>);
  private viewContainer = inject(ViewContainerRef);
  private hasView = false;

  constructor() {
    // React to profile changes and update visibility
    effect(() => {
      const profile = this.profileService.currentProfile();

      if (profile?.is_admin && !this.hasView) {
        // User is admin, show the element
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if ((!profile || !profile.is_admin) && this.hasView) {
        // User is not admin, hide the element
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }
}
