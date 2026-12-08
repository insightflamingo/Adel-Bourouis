import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';
import { UserService } from '../../core/services/user.service';

/**
 * Validateur asynchrone : vérifie si l'adresse email existe déjà parmi les utilisateurs.
 */
export function emailExistsValidator(userService: UserService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value = (control.value ?? '').trim().toLowerCase();
    if (!value) {
      return of(null);
    }

    return timer(350).pipe(
      switchMap(() => userService.getUsers()),
      map((users) => {
        const exists = users.some((u) => u.email.trim().toLowerCase() === value);
        return exists ? { emailExists: true } : null;
      }),
      catchError(() => of(null))
    );
  };
}
