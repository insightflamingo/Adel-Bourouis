import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isAdmin = signal<boolean>(false);

  toggleAdmin(): void {
    this.isAdmin.update((v) => !v);
  }
}
