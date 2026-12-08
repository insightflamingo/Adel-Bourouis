import { CanDeactivateFn } from '@angular/router';

export interface CanComponentDeactivate {
  hasUnsavedChanges: () => boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<CanComponentDeactivate> = (component) => {
  if (component?.hasUnsavedChanges?.()) {
    return window.confirm(
      'Vous avez des modifications non enregistrées. Voulez-vous vraiment quitter ce formulaire ?'
    );
  }
  return true;
};
